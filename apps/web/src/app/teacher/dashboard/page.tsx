'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, Loader2, School } from 'lucide-react';
import { api } from '@/lib/api';
import { useDashboardTab } from '@/contexts/DashboardTabContext';
import { ClassSelector, TeacherClass } from '@/components/teacher/ClassSelector';
import { TeacherOverviewSection } from '@/components/teacher/TeacherOverviewSection';
import { ClassAnalyticsSection } from '@/components/teacher/ClassAnalyticsSection';
import { ClassSkillsSection } from '@/components/teacher/ClassSkillsSection';
import { StudentRosterSection } from '@/components/teacher/StudentRosterSection';
import { LearningSupportAlertsSection } from '@/components/teacher/LearningSupportAlertsSection';
import { ClassExplorationSection } from '@/components/teacher/ClassExplorationSection';
import { ClassReportSection } from '@/components/teacher/ClassReportSection';
import {
  isValidMongoObjectId,
  normalizeTeacherClasses,
  normalizeTeacherOverview,
  normalizeClassAnalytics,
  normalizeClassSkills,
  normalizeClassStudents,
  normalizeStudentProgressDetail,
  normalizeClassAlerts,
  normalizeClassExploration,
  normalizeClassReport,
  type NormalizedTeacherOverview,
  type NormalizedClassAnalytics,
  type NormalizedClassSkills,
  type NormalizedStudentRosterItem,
  type NormalizedStudentProgressDetail,
  type NormalizedClassAlerts,
  type NormalizedClassExploration,
  type NormalizedClassReport
} from '@/lib/teacherNormalizers';

type LoadStatus = 'loading' | 'ready' | 'empty' | 'error';

export default function TeacherDashboardPage() {
  const { activeTab, setActiveTab } = useDashboardTab();

  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [classesStatus, setClassesStatus] = useState<LoadStatus>('loading');
  const [classesError, setClassesError] = useState<string | null>(null);

  const [isLoadingClassData, setIsLoadingClassData] = useState(false);
  const [classDataError, setClassDataError] = useState<string | null>(null);

  // Normalized section states (null/empty until genuine backend data resolves)
  const [overviewData, setOverviewData] = useState<NormalizedTeacherOverview | null>(null);
  const [analyticsData, setAnalyticsData] = useState<NormalizedClassAnalytics | null>(null);
  const [skillsData, setSkillsData] = useState<NormalizedClassSkills | null>(null);
  const [rosterData, setRosterData] = useState<NormalizedStudentRosterItem[]>([]);
  const [rosterLoaded, setRosterLoaded] = useState(false);
  const [alertsData, setAlertsData] = useState<NormalizedClassAlerts | null>(null);
  const [explorationData, setExplorationData] = useState<NormalizedClassExploration | null>(null);
  const [reportData, setReportData] = useState<NormalizedClassReport | null>(null);

  const classesRef = useRef<TeacherClass[]>([]);
  classesRef.current = classes;

  // Step 1: Load teacher's assigned classes once before fetching any class-scoped data
  useEffect(() => {
    let cancelled = false;

    async function loadClasses() {
      setClassesStatus('loading');
      setClassesError(null);

      try {
        const res = await api.get('/teacher/classes');
        if (cancelled) return;

        if (!res.success || !res.data) {
          setClasses([]);
          setSelectedClassId('');
          setClassesStatus('error');
          setClassesError(res.error?.message || 'Unable to load assigned classrooms.');
          return;
        }

        const { classes: normalizedClasses, invalidIds } = normalizeTeacherClasses(res.data);
        if (invalidIds.length > 0 && process.env.NODE_ENV !== 'production') {
          console.warn('[TeacherDashboard] Ignored non-ObjectId class identifiers:', invalidIds);
        }

        if (normalizedClasses.length === 0) {
          setClasses([]);
          setSelectedClassId('');
          setClassesStatus('empty');
          return;
        }

        classesRef.current = normalizedClasses;
        setClasses(normalizedClasses);
        setSelectedClassId(normalizedClasses[0].id);
        setClassesStatus('ready');
      } catch (err) {
        if (cancelled) return;
        if (process.env.NODE_ENV !== 'production') {
          console.error('[TeacherDashboard] Failed to load classes:', err);
        }
        setClasses([]);
        setSelectedClassId('');
        setClassesStatus('error');
        setClassesError('Unable to reach the classroom service.');
      }
    }

    loadClasses();
    return () => {
      cancelled = true;
    };
  }, []);

  // Step 2: Fetch class-scoped endpoints only once selectedClassId is a validated Mongo ObjectId
  useEffect(() => {
    if (!isValidMongoObjectId(selectedClassId)) {
      return;
    }

    let cancelled = false;
    const classMeta = classesRef.current.find((c) => c.id === selectedClassId) || null;

    async function loadClassData() {
      setIsLoadingClassData(true);
      setClassDataError(null);
      setRosterLoaded(false);

      try {
        const [ovRes, anRes, skRes, roRes, alRes, exRes, rpRes] = await Promise.allSettled([
          api.get(`/teacher/class/${selectedClassId}/overview`),
          api.get(`/teacher/class/${selectedClassId}/analytics`),
          api.get(`/teacher/class/${selectedClassId}/skills`),
          api.get(`/teacher/class/${selectedClassId}/students`),
          api.get(`/teacher/class/${selectedClassId}/alerts`),
          api.get(`/teacher/class/${selectedClassId}/exploration`),
          api.get(`/teacher/class/${selectedClassId}/report`)
        ]);

        if (cancelled) return;

        let successCount = 0;

        const analyticsPayload =
          anRes.status === 'fulfilled' && anRes.value.success && anRes.value.data
            ? anRes.value.data
            : null;

        if (ovRes.status === 'fulfilled' && ovRes.value.success && ovRes.value.data) {
          successCount++;
          const rawOv = ovRes.value.data;
          // Enrich mastery accuracy fields only from real backend analytics when omitted by /overview
          const enrichedOverviewRaw = analyticsPayload?.performance
            ? {
                ...rawOv,
                summary: {
                  ...rawOv.summary,
                  classMasteryAccuracy:
                    rawOv.summary?.classMasteryAccuracy ?? analyticsPayload.performance.finalMasteryAccuracy,
                  classIndependentSuccess:
                    rawOv.summary?.classIndependentSuccess ?? analyticsPayload.performance.independentSuccessRate
                }
              }
            : rawOv;
          setOverviewData(normalizeTeacherOverview(enrichedOverviewRaw, classMeta));
        } else {
          setOverviewData(null);
        }

        if (analyticsPayload) {
          successCount++;
          setAnalyticsData(normalizeClassAnalytics(analyticsPayload, classMeta));
        } else {
          setAnalyticsData(null);
        }

        if (skRes.status === 'fulfilled' && skRes.value.success && skRes.value.data) {
          successCount++;
          setSkillsData(normalizeClassSkills(skRes.value.data, classMeta));
        } else {
          setSkillsData(null);
        }

        if (roRes.status === 'fulfilled' && roRes.value.success && roRes.value.data) {
          successCount++;
          setRosterData(normalizeClassStudents(roRes.value.data));
          setRosterLoaded(true);
        } else {
          setRosterData([]);
          setRosterLoaded(false);
        }

        if (alRes.status === 'fulfilled' && alRes.value.success && alRes.value.data) {
          successCount++;
          setAlertsData(normalizeClassAlerts(alRes.value.data));
        } else {
          setAlertsData(null);
        }

        if (exRes.status === 'fulfilled' && exRes.value.success && exRes.value.data) {
          successCount++;
          setExplorationData(normalizeClassExploration(exRes.value.data, classMeta));
        } else {
          setExplorationData(null);
        }

        if (rpRes.status === 'fulfilled' && rpRes.value.success && rpRes.value.data) {
          successCount++;
          setReportData(normalizeClassReport(rpRes.value.data, classMeta));
        } else {
          setReportData(null);
        }

        if (successCount === 0) {
          setClassDataError('Unable to load classroom telemetry from the server.');
        }
      } catch (err) {
        if (cancelled) return;
        if (process.env.NODE_ENV !== 'production') {
          console.error('[TeacherDashboard] Error loading class data:', err);
        }
        setClassDataError('An unexpected error occurred while loading classroom telemetry.');
      } finally {
        if (!cancelled) {
          setIsLoadingClassData(false);
        }
      }
    }

    loadClassData();
    return () => {
      cancelled = true;
    };
  }, [selectedClassId]);

  const handleFetchStudentProgress = useCallback(
    async (studentId: string): Promise<NormalizedStudentProgressDetail | null> => {
      if (!isValidMongoObjectId(selectedClassId) || !isValidMongoObjectId(studentId)) {
        return null;
      }
      const res = await api.get(`/teacher/class/${selectedClassId}/student/${studentId}/progress`);
      if (!res.success || !res.data) {
        throw new Error(res.error?.message || 'Unable to load student progress details.');
      }
      return normalizeStudentProgressDetail(res.data);
    },
    [selectedClassId]
  );

  const handleNavigateTab = (tab: string) => {
    if (setActiveTab) {
      setActiveTab(tab);
    }
  };

  if (classesStatus === 'loading') {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
        <p className="text-xs font-semibold text-slate-300">Loading assigned classrooms...</p>
      </div>
    );
  }

  if (classesStatus === 'error') {
    return (
      <div className="bg-rose-950/30 border border-rose-500/30 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center">
        <AlertTriangle className="w-7 h-7 text-rose-400" />
        <h2 className="text-sm font-bold text-white">Classroom Directory Unavailable</h2>
        <p className="text-xs text-slate-300 max-w-md">{classesError || 'Unable to load teacher classes.'}</p>
      </div>
    );
  }

  if (classesStatus === 'empty') {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-center">
        <School className="w-8 h-8 text-slate-500" />
        <h2 className="text-sm font-bold text-white">No Classrooms Assigned</h2>
        <p className="text-xs text-slate-400 max-w-md">
          No classroom sections are currently linked to this educator account. Ask an administrator to assign or seed a class section.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ClassSelector
        classes={classes}
        selectedClassId={selectedClassId}
        onSelectClass={setSelectedClassId}
        isLoading={isLoadingClassData}
      />

      {classDataError && (
        <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-4 flex items-center gap-3 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{classDataError}</span>
        </div>
      )}

      {activeTab === 'overview' && (
        <TeacherOverviewSection
          overviewData={overviewData}
          isLoading={isLoadingClassData}
          onNavigateTab={handleNavigateTab}
        />
      )}

      {activeTab === 'analytics' && (
        <ClassAnalyticsSection
          analyticsData={analyticsData}
          isLoading={isLoadingClassData}
        />
      )}

      {activeTab === 'skills' && (
        <ClassSkillsSection
          skillsData={skillsData}
          isLoading={isLoadingClassData}
        />
      )}

      {activeTab === 'students' && (
        <StudentRosterSection
          roster={rosterData}
          isLoading={isLoadingClassData && !rosterLoaded}
          hasData={rosterLoaded}
          onFetchStudentProgress={handleFetchStudentProgress}
          classId={selectedClassId}
        />
      )}

      {activeTab === 'alerts' && (
        <LearningSupportAlertsSection
          alertsData={alertsData}
          isLoading={isLoadingClassData}
        />
      )}

      {activeTab === 'exploration' && (
        <ClassExplorationSection
          explorationData={explorationData}
          isLoading={isLoadingClassData}
        />
      )}

      {activeTab === 'report' && (
        <ClassReportSection
          reportData={reportData}
          isLoading={isLoadingClassData}
        />
      )}
    </div>
  );
}
