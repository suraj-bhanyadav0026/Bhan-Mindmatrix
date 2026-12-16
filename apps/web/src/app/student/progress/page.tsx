'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ICognitiveProfileRadar } from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';
import { RadarChart } from '@/components/ui/RadarChart';
import { AchievementCard } from '@/components/student/AchievementCard';
import { StatsCard } from '@/components/student/StatsCard';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { BarChart3, AlertTriangle, ShieldCheck, Brain, Clock } from 'lucide-react';

interface ProgressPayload {
  summary: {
    worldsExplored: number;
    totalWorlds: number;
    totalSessions: number;
    completedSessions: number;
    distinctQuestions: number;
    totalAttempts: number;
    hintsPerAttempt: number | null;
  };
  performance: {
    firstAttemptAccuracy: number | null;
    finalMasteryAccuracy: number | null;
    independentSuccessRate: number | null;
  };
  timingSummary: {
    medianActiveTimeMs: number | null;
    validObservations: number;
  };
  cognitiveProfile: {
    reportingCategory: string;
    distinctQuestionsTotal: number;
    dimensions: Record<string, {
      score: number | null;
      distinctQuestions: number;
      accuracyComponent: number | null;
      independenceComponent: number | null;
      status: string;
    }>;
  };
  radar: ICognitiveProfileRadar;
  hasSufficientData: boolean;
  sufficientDimensionsCount: number;
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    emoji: string;
    xpReward: number;
    category: string;
    isUnlocked: boolean;
  }>;
  nonDiagnosticDisclaimer: string;
}

export default function StudentProgressPage() {
  const [data, setData] = useState<ProgressPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await api.get<ProgressPayload>('/student/progress');
    if (!res.success || !res.data) {
      setError(res.error?.message || 'Unable to load formative learning progress.');
      setIsLoading(false);
      return;
    }
    setData(res.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  if (isLoading) {
    return <StudentLoadingCard label="Computing formative learning indicators..." />;
  }

  if (error || !data) {
    return (
      <StudentErrorCard
        title="Progress Analytics Unavailable"
        message={error || 'Unable to fetch cognitive interaction telemetry.'}
        onRetry={loadProgress}
      />
    );
  }

  const { summary, performance, timingSummary, cognitiveProfile, radar, hasSufficientData, achievements } = data;
  const medianPaceSeconds = timingSummary.medianActiveTimeMs !== null
    ? `${(timingSummary.medianActiveTimeMs / 1000).toFixed(1)}s`
    : 'N/A';

  return (
    <div className="space-y-6">
      {/* Mandatory Non-Diagnostic Disclosure Banner */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 text-amber-950 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-black tracking-tight">Non-Diagnostic Research & Cognitive Telemetry Notice</h3>
            <p className="text-xs text-amber-900/90 mt-1 leading-relaxed">
              BHAN MINDMATRIX records behavioral problem-solving interactions across gamified tasks.
              <strong> The skill indicators below are not psychological, clinical, or diagnostic evaluations.</strong>{' '}
              Metrics require at least 5 distinct challenges (M_q &gt;= 5) per dimension and never blend response speed into skill scores.
            </p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-2">
          <BarChart3 className="w-4 h-4" /> Formative Feedback Hub • {cognitiveProfile.reportingCategory}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Learning Profile & Skill Development
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mt-1 leading-relaxed">
          Separate tracking of exploration breadth, accuracy without hints, persistence, and decoupled problem-solving pace.
        </p>
      </div>

      {/* Disaggregated Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          label="Worlds Explored"
          value={`${summary.worldsExplored} of ${summary.totalWorlds}`}
          emoji="🌍"
          colorClass="text-blue-600"
        />
        <StatsCard
          label="First-Attempt Accuracy"
          value={performance.firstAttemptAccuracy !== null ? `${performance.firstAttemptAccuracy}%` : 'Insufficient Data'}
          emoji="🎯"
          colorClass="text-emerald-600"
          trendValue={`${summary.distinctQuestions} distinct challenges`}
        />
        <StatsCard
          label="Hint Utilization"
          value={summary.hintsPerAttempt !== null ? `${summary.hintsPerAttempt} / try` : 'N/A'}
          emoji="💡"
          colorClass="text-amber-600"
          trendValue={`${summary.totalAttempts} recorded attempts`}
        />
        <StatsCard
          label="Median Active Pace"
          value={medianPaceSeconds}
          emoji="⏱️"
          colorClass="text-indigo-600"
          trendValue="Decoupled from skill"
        />
      </div>

      {/* Cognitive Radar Visualization + M_q >= 5 Sample Size Gating */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Brain className="w-4 h-4 text-blue-600" />
              Cognitive Interaction Dimensions (M_q &gt;= 5 Gated)
            </h3>
            <p className="text-xs text-slate-500">
              {hasSufficientData
                ? 'Dimensions meeting 5+ distinct challenges show normalized formative values (0.0 – 1.0); others show Insufficient Data.'
                : 'Complete at least 5 distinct challenges in any dimension to unlock calibrated indicators.'}
            </p>
          </div>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start">
            <Clock className="w-3 h-3 inline mr-1" /> Speed Excluded from Score
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="py-2 flex flex-col items-center">
            <RadarChart data={radar} size={360} />
            {!hasSufficientData && (
              <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3 text-center">
                Insufficient Data (M_q &lt; 5): Play more distinct challenges before interpreting dimension shape.
              </p>
            )}
          </div>

          <div className="space-y-3">
            {Object.entries(cognitiveProfile.dimensions).map(([dimName, dim]) => {
              const sufficient = dim.score !== null;
              return (
                <div key={dimName} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900">{dimName}</span>
                    {sufficient ? (
                      <span className="text-xs font-black text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">
                        {dim.score}%
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                        Insufficient Data ({dim.distinctQuestions}/5)
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {sufficient
                      ? `Accuracy ${dim.accuracyComponent}% • Independent ${dim.independenceComponent}% (${dim.distinctQuestions} challenges)`
                      : dim.status}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievement Collection */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
          <div>
            <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Milestone Badges
            </h3>
            <p className="text-[11px] text-slate-500">
              Badge points represent milestone metadata; your Explorer XP balance is earned exclusively through gameplay sessions.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {achievements.filter(a => a.isUnlocked).length} / {achievements.length} Unlocked
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {achievements.map((ach) => (
            <AchievementCard
              key={ach.id}
              name={ach.name}
              description={ach.description}
              emoji={ach.emoji}
              xpReward={ach.xpReward}
              isUnlocked={ach.isUnlocked}
              category={ach.category}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
