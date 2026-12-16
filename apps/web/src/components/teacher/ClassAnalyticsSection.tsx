'use client';

import React from 'react';
import {
  BarChart3,
  Target,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  Layers,
  Calendar,
  Info,
  Loader2
} from 'lucide-react';
import type { NormalizedClassAnalytics } from '@/lib/teacherNormalizers';

export interface ClassAnalyticsProps {
  analyticsData: NormalizedClassAnalytics | null;
  isLoading?: boolean;
}

function formatPct(value: number | null): string {
  return value !== null ? `${Math.round(value * 100)}%` : 'N/A';
}

export const ClassAnalyticsSection: React.FC<ClassAnalyticsProps> = ({
  analyticsData,
  isLoading
}) => {
  if (isLoading && !analyticsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading classroom performance analytics...</p>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Classroom performance analytics are currently unavailable.</span>
      </div>
    );
  }

  const { classroom, counts, performance, weeklyTrend, subjectDistribution } = analyticsData;

  return (
    <div className="space-y-6">
      {/* Header & Empirical Evidence Counts Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              <h1 className="text-xl font-black text-white">Classroom Performance Analytics</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Class-level empirical metrics across all completed challenges for {classroom.name}
              {classroom.gradeLevel !== null ? ` (Grade ${classroom.gradeLevel})` : ''}.
            </p>
          </div>

          {/* Sample Size Counts (Distinct distinction) */}
          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-xs">
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Learners</span>
              <span className="font-mono font-bold text-white text-sm">{counts.totalStudents}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Sessions</span>
              <span className="font-mono font-bold text-white text-sm">{counts.totalSessions}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Attempts</span>
              <span className="font-mono font-bold text-white text-sm">{counts.totalAttempts}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Challenges</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">{counts.distinctChallenges}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accuracy & Independence Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* First-Attempt Accuracy */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>First-Attempt Accuracy</span>
            <Target className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {formatPct(performance.firstAttemptAccuracy)}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {performance.firstAttemptAccuracy !== null ? 'on initial try' : 'no attempts logged'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Proportion of challenges answered correctly without any prior incorrect attempts.
          </p>
        </div>

        {/* Final Accuracy */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Final Mastery Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {formatPct(performance.finalAccuracy)}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {performance.finalAccuracy !== null ? 'cumulative resolution' : 'no attempts logged'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Proportion of challenges successfully solved eventually, reflecting persistence and self-correction.
          </p>
        </div>

        {/* Independent Success */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Independent Success</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {formatPct(performance.independentSuccessRate)}
            </span>
            <span className="text-xs text-slate-500 font-medium">zero hints requested</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Solved autonomously without scaffolded hints or clue activations.
          </p>
        </div>

        {/* Scaffolded Hint Assistance */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Scaffolded Success</span>
            <HelpCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {formatPct(performance.hintAssistedSuccessRate)}
            </span>
            <span className="text-xs text-slate-500 font-medium">hint-assisted</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Solved successfully after utilizing 1 or more guided hints (effective scaffold adoption).
          </p>
        </div>
      </div>

      {/* Subject World Breakdown & Weekly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject-Wise Performance */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Subject World Accuracy</h2>
            </div>
            <span className="text-xs text-slate-500">Curriculum Areas</span>
          </div>

          {subjectDistribution.length === 0 ? (
            <div className="mt-4 p-6 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center text-xs text-slate-400">
              No subject-world challenge attempts recorded for this classroom yet.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {subjectDistribution.map((subj) => {
                const widthPct = subj.accuracy !== null ? Math.min(100, Math.round(subj.accuracy * 100)) : 0;
                return (
                  <div key={subj.world} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-200">{subj.worldName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          ({subj.distinctChallenges} challenges • {subj.totalAttempts} attempts
                          {subj.sessionsCount !== null ? ` • ${subj.sessionsCount} sessions` : ''})
                        </span>
                      </div>
                      <span className="font-mono font-bold text-white">
                        {formatPct(subj.accuracy)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Weekly Progress Trend */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-400" />
              <h2 className="text-sm font-bold text-white">Weekly Class Progression</h2>
            </div>
            <span className="text-xs text-slate-500">Time-Series</span>
          </div>

          {weeklyTrend.length === 0 ? (
            <div className="mt-4 p-5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Weekly Trend Unavailable
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                The classroom analytics endpoint returns cumulative challenge performance and does not provide week-by-week historical trend buckets.
                {performance.averageAttemptsPerChallenge !== null
                  ? ` Observed mean attempts per challenge: ${performance.averageAttemptsPerChallenge}.`
                  : ''}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {weeklyTrend.map((week, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-white block">{week.weekLabel}</span>
                    <span className="text-[11px] text-slate-400">
                      {week.sessionsCount} sessions completed
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-xs font-mono font-bold text-emerald-400 block">
                        {formatPct(week.averageAccuracy)}
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase">Accuracy</span>
                    </div>
                    <div className="w-px h-6 bg-slate-800" />
                    <div>
                      <span className="text-xs font-mono font-bold text-cyan-400 block">
                        {formatPct(week.independentRate)}
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase">Independent</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Explanatory Methodology Card */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-slate-300">Methodological Transparency:</span>
          <p>
            Metrics strictly distinguish between total attempts (A) and distinct curriculum challenges (M_q). Accuracy reflects verified backend challenge outcomes over distinct challenges presented, and independent success requires zero hint invocations.
          </p>
        </div>
      </div>
    </div>
  );
};
