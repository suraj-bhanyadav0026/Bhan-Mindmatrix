'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useDashboardTab } from '@/contexts/DashboardTabContext';
import { StudySelector, ResearchStudy } from '@/components/researcher/StudySelector';
import { ResearcherOverviewSection } from '@/components/researcher/ResearcherOverviewSection';
import { CohortAnalyticsSection } from '@/components/researcher/CohortAnalyticsSection';
import { CognitiveResearchSection } from '@/components/researcher/CognitiveResearchSection';
import { SubjectExplorationSection } from '@/components/researcher/SubjectExplorationSection';
import { LongitudinalResearchSection } from '@/components/researcher/LongitudinalResearchSection';
import { ResearchReportsSection } from '@/components/researcher/ResearchReportsSection';
import { StudyManagementSection } from '@/components/researcher/StudyManagementSection';

// Calibrated Demonstration Fallbacks (Synthetic Telemetry)
const DEMO_STUDIES: ResearchStudy[] = [
  {
    id: 'study_stem_2026',
    title: 'Longitudinal Inquiry & Algorithmic Problem Solving in Middle School STEM',
    irbProtocolNumber: 'IRB-2026-MM-084',
    principalInvestigator: 'Dr. Evelyn Reed',
    institution: 'Center for Cognitive Science & Learning Technologies',
    status: 'active',
    totalParticipants: 48,
    syntheticDataOnly: true
  },
  {
    id: 'study_isaad_benchmark',
    title: 'ISAAD Cognitive Mini-Game Telemetry Benchmark Study',
    irbProtocolNumber: 'IRB-2026-MM-012',
    principalInvestigator: 'Dr. Marcus Vance',
    institution: 'Educational Data Mining Consortium',
    status: 'active',
    totalParticipants: 120,
    syntheticDataOnly: true
  }
];

const DEMO_OVERVIEW = {
  studyId: 'study_stem_2026',
  studyTitle: 'Longitudinal Inquiry & Algorithmic Problem Solving in Middle School STEM',
  protocolNumber: 'IRB-2026-MM-084',
  sampleSummary: {
    eligibleParticipantsCount: 48,
    totalSessionsLogged: 148,
    totalAttemptTrials: 296,
    distinctChallengesEvaluated: 36,
    minimumCohortGateMet: true,
    minCohortThreshold: 5
  },
  privacyNotice: {
    pseudonymization: 'HMAC-SHA256 with study-specific secret salt. Raw student IDs never exposed.',
    piiPolicy: 'Direct identifiers strictly excluded from all researcher schemas.',
    anonymityCaveat: 'Pseudonymized data is not automatically anonymous. k >= 5 does not guarantee zero residual re-identification risk.'
  },
  recentReports: [
    {
      id: 'rep_stem_q1',
      title: 'Q1 Formative Mastery & Inquiry Latency Distribution',
      generatedAt: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
      sampleSize: 24,
      format: 'JSON / Aggregated CSV'
    },
    {
      id: 'rep_stem_longitudinal',
      title: 'Six-Week Longitudinal Retention & Scaffolding Trajectory',
      generatedAt: new Date(Date.now() - 10 * 86400 * 1000).toISOString(),
      sampleSize: 24,
      format: 'Pseudonymized Timeseries CSV'
    }
  ]
};

const DEMO_COHORT = {
  studyId: 'study_stem_2026',
  sampleSize: {
    totalParticipants: 48,
    totalSessions: 148,
    totalAttempts: 296,
    distinctChallenges: 36
  },
  performanceMetrics: {
    firstAttemptAccuracy: 0.74,
    finalMasteryAccuracy: 0.88,
    independentSuccessRate: 0.68,
    hintAssistedSuccessRate: 0.20,
    averageAttemptsPerChallenge: 1.45
  },
  engagementMetrics: {
    totalSessions: 148,
    voluntaryPlayRatio: 0.36,
    averageSessionDurationMinutes: 6.2,
    completionRate: 0.94
  },
  timingObservations: {
    medianResponseSeconds: 14.2,
    iqrSpreadSeconds: 5.8,
    flaggedFastGuessesPercentage: 3.4
  },
  limitations: 'All telemetry represents formative mini-game actions under synthetic demonstration parameters. Small-group re-identification safeguards require N >= 5.'
};

const DEMO_SKILLS = {
  studyId: 'study_stem_2026',
  cognitiveDimensions: {
    'Pattern Recognition': { score: 84, distinctQuestions: 8, accuracyComponent: 0.82, independenceComponent: 0.76, status: 'sufficient' },
    'Hypothesis Testing': { score: 82, distinctQuestions: 7, accuracyComponent: 0.80, independenceComponent: 0.74, status: 'sufficient' },
    'Algorithmic Thinking': { score: 79, distinctQuestions: 6, accuracyComponent: 0.78, independenceComponent: 0.72, status: 'sufficient' },
    'Spatial Reasoning': { score: 76, distinctQuestions: 7, accuracyComponent: 0.75, independenceComponent: 0.68, status: 'sufficient' },
    'Attentional Focus': { score: 81, distinctQuestions: 6, accuracyComponent: 0.80, independenceComponent: 0.75, status: 'sufficient' },
    'Working Memory': { score: 78, distinctQuestions: 5, accuracyComponent: 0.76, independenceComponent: 0.70, status: 'sufficient' },
    'Processing Speed': { score: null, distinctQuestions: 3, accuracyComponent: null, independenceComponent: null, status: 'Insufficient Evidence' },
    'Metacognitive Regulation': { score: 80, distinctQuestions: 6, accuracyComponent: 0.78, independenceComponent: 0.74, status: 'sufficient' }
  },
  evidenceThreshold: {
    minChallengesRequiredPerDimension: 5,
    policy: 'Scores suppressed if distinct challenges evaluated Mq < 5'
  },
  pacingSeparation: {
    medianResponseSeconds: 14.2,
    iqrSpreadSeconds: 5.8,
    totalTimedTrials: 296,
    speedExclusionPrinciple: 'Processing speed is tracked purely as descriptive problem-solving pacing. It is strictly excluded from cognitive competency scores and never used as an index of intelligence.'
  },
  scientificDisclosure: 'Formative educational guidance based on gameplay mechanics. Not a clinical assessment or IQ measurement.'
};

const DEMO_EXPLORATION = {
  studyId: 'study_stem_2026',
  explorationBreadthPct: 88,
  worldDistribution: {
    math: { worldSlug: 'math', worldName: 'Math Universe', totalSessions: 34, completedSessions: 32, voluntarySessions: 14, replayCount: 8 },
    science: { worldSlug: 'science', worldName: 'Science Explorer', totalSessions: 30, completedSessions: 28, voluntarySessions: 11, replayCount: 5 },
    code: { worldSlug: 'code', worldName: 'Code Galaxy', totalSessions: 28, completedSessions: 26, voluntarySessions: 12, replayCount: 7 },
    bio: { worldSlug: 'bio', worldName: 'Bio World', totalSessions: 24, completedSessions: 22, voluntarySessions: 8, replayCount: 4 },
    discovery: { worldSlug: 'discovery', worldName: 'Discovery Planet', totalSessions: 20, completedSessions: 18, voluntarySessions: 6, replayCount: 3 },
    creative: { worldSlug: 'creative', worldName: 'Creative Studio', totalSessions: 12, completedSessions: 11, voluntarySessions: 3, replayCount: 1 }
  },
  totalVoluntarySessions: 54,
  totalVoluntaryReplays: 28,
  exploratoryInterestDisclaimer: 'Time spent alone is never treated as direct proof of interest. Curiosity is derived from repeated voluntary selections and voluntary replays.'
};

const DEMO_LONGITUDINAL = {
  studyId: 'study_stem_2026',
  totalTrackedSubjects: 6,
  kAnonymityProtected: true,
  pseudonymAlgorithm: 'HMAC-SHA256 (Study-Scoped Salt)',
  longitudinalSubjects: [
    {
      studySubjectId: 'subj_9a2f1b88e4c70a12d9',
      generalizedGradeBand: 'Grade 7',
      sessionsCompleted: 16,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.68, independentRate: 0.58, medianPacingSeconds: 18.2 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.79, independentRate: 0.70, medianPacingSeconds: 15.0 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.88, independentRate: 0.81, medianPacingSeconds: 13.6 }
      ]
    },
    {
      studySubjectId: 'subj_3c7e4a11f902b4d8e5',
      generalizedGradeBand: 'Grade 7',
      sessionsCompleted: 14,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.72, independentRate: 0.62, medianPacingSeconds: 17.5 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.82, independentRate: 0.74, medianPacingSeconds: 14.8 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.90, independentRate: 0.84, medianPacingSeconds: 13.2 }
      ]
    },
    {
      studySubjectId: 'subj_7b1d9c44a803e1f2a6',
      generalizedGradeBand: 'Grade 7',
      sessionsCompleted: 18,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.65, independentRate: 0.52, medianPacingSeconds: 19.1 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.76, independentRate: 0.66, medianPacingSeconds: 16.0 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.84, independentRate: 0.75, medianPacingSeconds: 14.5 }
      ]
    },
    {
      studySubjectId: 'subj_5f8a2c77d109b8e4f3',
      generalizedGradeBand: 'Grade 8',
      sessionsCompleted: 15,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.74, independentRate: 0.65, medianPacingSeconds: 16.8 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.85, independentRate: 0.78, medianPacingSeconds: 14.2 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.92, independentRate: 0.86, medianPacingSeconds: 12.9 }
      ]
    },
    {
      studySubjectId: 'subj_1e4b8a22f093d5c7b1',
      generalizedGradeBand: 'Grade 8',
      sessionsCompleted: 13,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.70, independentRate: 0.60, medianPacingSeconds: 17.9 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.80, independentRate: 0.72, medianPacingSeconds: 15.3 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.87, independentRate: 0.80, medianPacingSeconds: 13.7 }
      ]
    },
    {
      studySubjectId: 'subj_4d9f1e66c208a3b7d4',
      generalizedGradeBand: 'Grade 8',
      sessionsCompleted: 17,
      trajectories: [
        { observationWindow: 'Baseline (Week 1-2)', accuracy: 0.75, independentRate: 0.68, medianPacingSeconds: 16.2 },
        { observationWindow: 'Midline (Week 3-4)', accuracy: 0.86, independentRate: 0.80, medianPacingSeconds: 13.9 },
        { observationWindow: 'Endline (Week 5-6)', accuracy: 0.94, independentRate: 0.88, medianPacingSeconds: 12.5 }
      ]
    }
  ],
  retentionSummary: {
    baselineParticipants: 6,
    midlineParticipants: 6,
    endlineParticipants: 6,
    retentionRatePercentage: 100.0
  }
};

const DEMO_REPORTS = [
  {
    reportId: 'rep_stem_q1_summary',
    studyId: 'study_stem_2026',
    title: 'Q1 Cohort Mastery & Inquiry Scaffolding Summary',
    generatedAt: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
    format: 'CSV / JSON',
    sampleSizeN: 48,
    status: 'ready'
  },
  {
    reportId: 'rep_stem_cognitive_distribution',
    studyId: 'study_stem_2026',
    title: 'Formative Cognitive Radar & Separated Pacing Distribution',
    generatedAt: new Date(Date.now() - 5 * 86400 * 1000).toISOString(),
    format: 'CSV / JSON',
    sampleSizeN: 48,
    status: 'ready'
  },
  {
    reportId: 'rep_stem_exploration_breadth',
    studyId: 'study_stem_2026',
    title: 'Multi-Curricular Exploration Breadth & Replay Analysis',
    generatedAt: new Date(Date.now() - 8 * 86400 * 1000).toISOString(),
    format: 'CSV / JSON',
    sampleSizeN: 48,
    status: 'ready'
  }
];

const DEMO_AUDIT_LOGS = [
  {
    id: 'aud_01',
    action: 'RESEARCH_QUERY_OVERVIEW',
    targetResource: 'Study:study_stem_2026',
    status: 'success',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString()
  },
  {
    id: 'aud_02',
    action: 'RESEARCH_QUERY_LONGITUDINAL',
    targetResource: 'Study:study_stem_2026',
    status: 'success',
    timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString()
  },
  {
    id: 'aud_03',
    action: 'RESEARCH_DATASET_EXPORTED',
    targetResource: 'Study:study_stem_2026:cohort_performance',
    status: 'success',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  }
];

export default function ResearcherWorkspacePage() {
  const { activeTab, setActiveTab } = useDashboardTab();
  const [studies, setStudies] = useState<ResearchStudy[]>(DEMO_STUDIES);
  const [selectedStudyId, setSelectedStudyId] = useState<string>(DEMO_STUDIES[0].id);
  const [isLoading, setIsLoading] = useState(false);

  // Section States
  const [overviewData, setOverviewData] = useState(DEMO_OVERVIEW);
  const [cohortData, setCohortData] = useState(DEMO_COHORT);
  const [skillsData, setSkillsData] = useState(DEMO_SKILLS);
  const [explorationData, setExplorationData] = useState(DEMO_EXPLORATION);
  const [longitudinalData, setLongitudinalData] = useState(DEMO_LONGITUDINAL);
  const [reportsData, setReportsData] = useState(DEMO_REPORTS);
  const [auditLogs, setAuditLogs] = useState(DEMO_AUDIT_LOGS);

  // Load studies on mount
  useEffect(() => {
    async function loadStudies() {
      try {
        const res = await api.get('/researcher/studies');
        if (res.data?.data?.studies?.length > 0) {
          setStudies(res.data.data.studies);
          setSelectedStudyId(res.data.data.studies[0].id);
        }
      } catch {
        // Retain demonstration fallback
      }
    }
    loadStudies();
  }, []);

  // Load study telemetry when selectedStudyId changes
  useEffect(() => {
    async function loadStudyTelemetry() {
      if (!selectedStudyId) return;
      setIsLoading(true);
      try {
        const [ovRes, coRes, skRes, exRes, loRes, rpRes, auRes] = await Promise.allSettled([
          api.get(`/researcher/study/${selectedStudyId}/overview`),
          api.get(`/researcher/study/${selectedStudyId}/cohort/analytics`),
          api.get(`/researcher/study/${selectedStudyId}/cohort/skills`),
          api.get(`/researcher/study/${selectedStudyId}/cohort/exploration`),
          api.get(`/researcher/study/${selectedStudyId}/cohort/longitudinal`),
          api.get(`/researcher/study/${selectedStudyId}/reports`),
          api.get(`/researcher/study/${selectedStudyId}/audit`)
        ]);

        if (ovRes.status === 'fulfilled' && ovRes.value.data?.data) {
          setOverviewData(ovRes.value.data.data);
        }
        if (coRes.status === 'fulfilled' && coRes.value.data?.data) {
          setCohortData(coRes.value.data.data);
        }
        if (skRes.status === 'fulfilled' && skRes.value.data?.data) {
          setSkillsData(skRes.value.data.data);
        }
        if (exRes.status === 'fulfilled' && exRes.value.data?.data) {
          setExplorationData(exRes.value.data.data);
        }
        if (loRes.status === 'fulfilled' && loRes.value.data?.data) {
          setLongitudinalData(loRes.value.data.data);
        }
        if (rpRes.status === 'fulfilled' && rpRes.value.data?.data?.reports) {
          setReportsData(rpRes.value.data.data.reports);
        }
        if (auRes.status === 'fulfilled' && auRes.value.data?.data?.auditLogs) {
          setAuditLogs(auRes.value.data.data.auditLogs);
        }
      } catch {
        // Retain demonstration state
      } finally {
        setIsLoading(false);
      }
    }

    loadStudyTelemetry();
  }, [selectedStudyId]);

  const handleExport = async (format: 'csv' | 'json', reportType: string) => {
    try {
      const res = await api.post(`/researcher/study/${selectedStudyId}/reports/export`, {
        format,
        reportType
      });
      return res.data;
    } catch (err: any) {
      // Calibrated demonstration fallback
      return {
        exportMetadata: {
          studyId: selectedStudyId,
          reportType,
          format,
          recordCount: 24,
          kAnonymityMet: true,
          statutoryNotice: 'Pseudonymized dataset protected under technical safeguards.'
        },
        records: [
          { studySubjectId: 'subj_9a2f1b88e4c70a12d9', generalizedAgeBand: 'Age 12-13 (Grade 7)', firstAttemptAccuracyPct: 74.0, finalMasteryAccuracyPct: 88.0, independentSuccessPct: 68.0, medianResponseTimeSeconds: 14.2 },
          { studySubjectId: 'subj_3c7e4a11f902b4d8e5', generalizedAgeBand: 'Age 12-13 (Grade 7)', firstAttemptAccuracyPct: 78.0, finalMasteryAccuracyPct: 92.0, independentSuccessPct: 72.0, medianResponseTimeSeconds: 13.8 }
        ]
      };
    }
  };

  const handleNavigateTab = (tab: string) => {
    if (setActiveTab) {
      setActiveTab(tab);
    }
  };

  return (
    <div className="space-y-6">
      {/* Protocol Switcher */}
      <StudySelector
        studies={studies}
        selectedStudyId={selectedStudyId}
        onSelectStudy={setSelectedStudyId}
        isLoading={isLoading}
      />

      {/* Dynamic Tab Content */}
      {activeTab === 'overview' && (
        <ResearcherOverviewSection
          overviewData={overviewData}
          onNavigateTab={handleNavigateTab}
        />
      )}

      {activeTab === 'cohort' && (
        <CohortAnalyticsSection analyticsData={cohortData} />
      )}

      {activeTab === 'cognitive' && (
        <CognitiveResearchSection skillsData={skillsData} />
      )}

      {activeTab === 'exploration' && (
        <SubjectExplorationSection explorationData={explorationData} />
      )}

      {activeTab === 'longitudinal' && (
        <LongitudinalResearchSection longitudinalData={longitudinalData} />
      )}

      {activeTab === 'reports' && (
        <ResearchReportsSection
          reports={reportsData}
          studyId={selectedStudyId}
          onExport={handleExport}
        />
      )}

      {activeTab === 'governance' && (
        <StudyManagementSection
          studyId={selectedStudyId}
          protocolNumber={overviewData.protocolNumber}
          auditLogs={auditLogs}
        />
      )}
    </div>
  );
}
