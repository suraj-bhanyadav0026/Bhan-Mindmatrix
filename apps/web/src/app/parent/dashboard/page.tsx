'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useDashboardTab } from '@/contexts/DashboardTabContext';
import { ChildSelector, LinkedChild } from '@/components/parent/ChildSelector';
import { ParentOverviewSection } from '@/components/parent/ParentOverviewSection';
import { LearningProgressSection } from '@/components/parent/LearningProgressSection';
import { ExplorationInterestsSection } from '@/components/parent/ExplorationInterestsSection';
import { HealthyUsageSection } from '@/components/parent/HealthyUsageSection';
import { GuardianControlsSection } from '@/components/parent/GuardianControlsSection';

// Calibrated Demonstration Fallbacks (Synthetic Telemetry)
const DEMO_CHILDREN: LinkedChild[] = [
  {
    id: 'child_demo_01',
    displayName: 'Aarav Bhan',
    avatarId: 'astronaut-cyan',
    gradeLevel: 7,
    level: 4,
    xpTotal: 1420,
    streakDays: 6,
    consentStatus: 'granted'
  },
  {
    id: 'child_demo_02',
    displayName: 'Ananya Bhan',
    avatarId: 'star-cadet',
    gradeLevel: 5,
    level: 2,
    xpTotal: 650,
    streakDays: 3,
    consentStatus: 'granted'
  }
];

const DEMO_OVERVIEW = {
  profile: {
    displayName: 'Aarav Bhan',
    gradeLevel: 7,
    level: 4,
    xpTotal: 1420,
    streakDays: 6
  },
  summary: {
    totalSessionsCompleted: 16,
    distinctChallengesCompleted: 24,
    totalAttempts: 38,
    currentStreakDays: 6,
    currentLevel: 4
  },
  recentActivities: [
    {
      id: 's_01',
      gameSlug: 'pattern-detective',
      gameName: 'Pattern Detective',
      world: 'math',
      sessionType: 'voluntary',
      status: 'completed',
      durationSeconds: 320,
      startingTier: 1,
      endingTier: 2,
      totalQuestions: 5,
      totalCorrect: 4,
      enjoymentRating: 5,
      completedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    },
    {
      id: 's_02',
      gameSlug: 'robot-maze',
      gameName: 'Robot Maze',
      world: 'code',
      sessionType: 'voluntary',
      status: 'completed',
      durationSeconds: 410,
      startingTier: 1,
      endingTier: 2,
      totalQuestions: 4,
      totalCorrect: 4,
      enjoymentRating: 4,
      completedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: 's_03',
      gameSlug: 'experiment-predictor',
      gameName: 'Experiment Predictor',
      world: 'science',
      sessionType: 'assigned_mission',
      status: 'completed',
      durationSeconds: 280,
      startingTier: 1,
      endingTier: 1,
      totalQuestions: 3,
      totalCorrect: 3,
      completedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
    }
  ],
  recentAchievements: [
    {
      id: 'ach_first_world',
      name: 'World Explorer',
      description: 'Completed challenges across 3 distinct subject worlds.',
      icon: '🌍',
      xpAwarded: 100
    },
    {
      id: 'ach_streak_5',
      name: 'Consistent Thinker',
      description: 'Maintained a 5-day active learning streak.',
      icon: '🔥',
      xpAwarded: 50
    }
  ]
};

const DEMO_ANALYTICS = {
  performance: {
    distinctQuestions: 24,
    totalAttempts: 38,
    firstAttemptAccuracy: 79.2,
    finalMasteryAccuracy: 91.7,
    independentSuccessRate: 66.7,
    hintAssistedSuccessRate: 87.5,
    averageAttemptsPerChallenge: 1.58
  },
  cognitiveProfile: {
    reportingCategory: 'Developing Pattern',
    dimensions: {
      'Pattern Recognition': {
        score: 84.5,
        distinctQuestions: 8,
        accuracyComponent: 87.5,
        independenceComponent: 75.0,
        status: 'Developing Pattern'
      },
      'Hypothesis Testing': {
        score: 78.0,
        distinctQuestions: 6,
        accuracyComponent: 83.3,
        independenceComponent: 66.7,
        status: 'Developing Pattern'
      },
      'Algorithmic Thinking': {
        score: 88.0,
        distinctQuestions: 7,
        accuracyComponent: 100.0,
        independenceComponent: 60.0,
        status: 'Developing Pattern'
      },
      'Spatial Reasoning': {
        score: null,
        distinctQuestions: 3,
        status: 'Insufficient Evidence (3/5 distinct challenges)'
      }
    }
  },
  interest: {
    explorationBreadthPct: 66.7,
    worldAffinities: [
      {
        worldSlug: 'math',
        voluntarySessions: 6,
        voluntaryReplays: 3,
        averageEnjoymentRating: 4.8,
        normalizedEnjoyment: 0.95,
        interestIndex: 0.82,
        status: 'Established Interest Pattern'
      },
      {
        worldSlug: 'code',
        voluntarySessions: 5,
        voluntaryReplays: 2,
        averageEnjoymentRating: 4.5,
        normalizedEnjoyment: 0.875,
        interestIndex: 0.74,
        status: 'Established Interest Pattern'
      },
      {
        worldSlug: 'science',
        voluntarySessions: 3,
        voluntaryReplays: 1,
        averageEnjoymentRating: null,
        normalizedEnjoyment: null,
        interestIndex: 0.45,
        status: 'Preliminary Exploration'
      }
    ]
  },
  timingSummary: {
    totalObservations: 38,
    validObservations: 37,
    flaggedOutliersCount: 1,
    excludedObservationsCount: 1,
    medianActiveTimeMs: 4200,
    medianTotalDurationMs: 6500,
    iqrMs: 1800
  }
};

const DEMO_ACTIVITY = {
  summary: {
    totalSessions: 16,
    completedSessions: 15,
    averageDailyMinutes: 28,
    averageSessionDurationMinutes: 6,
    activeDaysCount14d: 8
  },
  dailyBreakdown: [
    { date: '2026-11-07', activeMinutes: 24, sessionCount: 3 },
    { date: '2026-11-08', activeMinutes: 0, sessionCount: 0 },
    { date: '2026-11-09', activeMinutes: 35, sessionCount: 4 },
    { date: '2026-11-10', activeMinutes: 18, sessionCount: 2 },
    { date: '2026-11-11', activeMinutes: 42, sessionCount: 5 },
    { date: '2026-11-12', activeMinutes: 20, sessionCount: 2 },
    { date: '2026-11-13', activeMinutes: 0, sessionCount: 0 },
    { date: '2026-11-14', activeMinutes: 30, sessionCount: 3 },
    { date: '2026-11-15', activeMinutes: 25, sessionCount: 3 },
    { date: '2026-11-16', activeMinutes: 15, sessionCount: 2 },
    { date: '2026-11-17', activeMinutes: 38, sessionCount: 4 },
    { date: '2026-11-18', activeMinutes: 20, sessionCount: 2 },
    { date: '2026-11-19', activeMinutes: 0, sessionCount: 0 },
    { date: '2026-11-20', activeMinutes: 28, sessionCount: 3 }
  ],
  timeOfDayDistribution: {
    morning: 4,
    afternoon: 8,
    evening: 4,
    night: 0
  }
};

const DEMO_CONTROLS = {
  accountInfo: {
    username: 'aarav_explorer',
    maskedEmail: 'aa***@mindmatrix.edu',
    role: 'student',
    status: 'active',
    accountCreatedAt: '2026-10-15T10:00:00Z'
  },
  consent: {
    status: 'verified',
    consentType: 'dpdp_digital',
    guardianRelationship: 'parent',
    grantedAt: '2026-10-15T10:15:00Z',
    verificationNotice: 'Demonstration token does not constitute statutory verification of parental consent.'
  }
};

export default function ParentDashboardPage() {
  const { activeTab } = useDashboardTab();
  const [childrenList, setChildrenList] = useState<LinkedChild[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const [overviewData, setOverviewData] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [activityData, setActivityData] = useState<any>(null);
  const [controlsData, setControlsData] = useState<any>(null);

  // 1. Fetch Children on Mount
  useEffect(() => {
    async function fetchChildren() {
      try {
        setLoading(true);
        const res = await api.get('/parent/children');
        if (res.success && res.data?.children && res.data.children.length > 0) {
          setChildrenList(res.data.children);
          setSelectedChildId(res.data.children[0].id);
        } else {
          // Use calibrated demonstration fallbacks
          setChildrenList(DEMO_CHILDREN);
          setSelectedChildId(DEMO_CHILDREN[0].id);
        }
      } catch {
        setChildrenList(DEMO_CHILDREN);
        setSelectedChildId(DEMO_CHILDREN[0].id);
      } finally {
        setLoading(false);
      }
    }

    fetchChildren();
  }, []);

  // 2. Fetch Selected Child's Data
  useEffect(() => {
    if (!selectedChildId) return;

    async function fetchChildDetails() {
      try {
        setLoading(true);

        // Fetch Overview
        const ovRes = await api.get(`/parent/child/${selectedChildId}/overview`);
        if (ovRes.success && ovRes.data) {
          setOverviewData(ovRes.data);
        } else {
          setOverviewData(DEMO_OVERVIEW);
        }

        // Fetch Analytics
        const anRes = await api.get(`/parent/child/${selectedChildId}/analytics`);
        if (anRes.success && anRes.data) {
          setAnalyticsData(anRes.data);
        } else {
          setAnalyticsData(DEMO_ANALYTICS);
        }

        // Fetch Activity
        const actRes = await api.get(`/parent/child/${selectedChildId}/activity`);
        if (actRes.success && actRes.data) {
          setActivityData(actRes.data);
        } else {
          setActivityData(DEMO_ACTIVITY);
        }

        // Fetch Controls
        const ctrlRes = await api.get(`/parent/child/${selectedChildId}/controls`);
        if (ctrlRes.success && ctrlRes.data) {
          setControlsData(ctrlRes.data);
        } else {
          setControlsData(DEMO_CONTROLS);
        }
      } catch {
        setOverviewData(DEMO_OVERVIEW);
        setAnalyticsData(DEMO_ANALYTICS);
        setActivityData(DEMO_ACTIVITY);
        setControlsData(DEMO_CONTROLS);
      } finally {
        setLoading(false);
      }
    }

    fetchChildDetails();
  }, [selectedChildId]);

  return (
    <div className="space-y-8">
      {/* Top Header & Child Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Parent Progress Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Formative learning observations, exploration curiosity, and guardian privacy controls
          </p>
        </div>

        <ChildSelector
          childrenList={childrenList}
          selectedChildId={selectedChildId}
          onSelectChild={(id) => setSelectedChildId(id)}
        />
      </div>

      {/* Render Active Section */}
      {activeTab === 'overview' && (
        <ParentOverviewSection overviewData={overviewData} loading={loading} />
      )}

      {activeTab === 'progress' && (
        <LearningProgressSection analyticsData={analyticsData} loading={loading} />
      )}

      {activeTab === 'interests' && (
        <ExplorationInterestsSection analyticsData={analyticsData} loading={loading} />
      )}

      {activeTab === 'activity' && (
        <HealthyUsageSection activityData={activityData} loading={loading} />
      )}

      {activeTab === 'controls' && (
        <GuardianControlsSection
          controlsData={controlsData}
          loading={loading}
          studentId={selectedChildId}
        />
      )}
    </div>
  );
}
