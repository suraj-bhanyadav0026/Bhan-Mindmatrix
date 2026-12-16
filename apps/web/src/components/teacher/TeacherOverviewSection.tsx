'use client';

import React from 'react';
import {
  Users,
  CheckCircle2,
  Trophy,
  Activity,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Info
} from 'lucide-react';
import type { NormalizedTeacherOverview } from '@/lib/teacherNormalizers';

export interface TeacherOverviewProps {
  overviewData: NormalizedTeacherOverview | null;
  isLoading?: boolean;
  onNavigateTab: (tab: string) => void;
}

function formatFractionPct(value: number | null): string {
  return value !== null ? `${Math.round(value * 100)}%` : 'N/A';
}

export const TeacherOverviewSection: React.FC<TeacherOverviewProps> = ({
  overviewData,
  isLoading,
  onNavigateTab
}) => {
  if (isLoading && !overviewData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading classroom overview...</p>
      </div>
    );
  }

  if (!overviewData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Classroom overview telemetry is currently unavailable.</span>
      </div>
    );
  }

  const { classroom, summary, recentActivities, recentMilestones } = overviewData;

  const kpis = [
    {
      title: 'Enrolled Learners',
      value: summary.totalStudents,
      subtitle: `${summary.activeStudents7Days} active in class profile`,
      icon: Users
    },
    {
      title: 'Completed Sessions',
      value: summary.totalSessionsCompleted,
      subtitle: 'Voluntary & assigned interactive sessions',
      icon: Activity
    },
    {
      title: 'Distinct Challenges',
      value: summary.distinctChallengesCompleted,
      subtitle: 'Unique curriculum problem tasks',
      icon: Trophy
    },
    {
      title: 'Independent Mastery',
      value: formatFractionPct(summary.classIndependentSuccess),
      subtitle:
        summary.classMasteryAccuracy !== null
          ? `Final mastery accuracy: ${formatFractionPct(summary.classMasteryAccuracy)}`
          : 'Accuracy metrics unavailable',
      icon: CheckCircle2
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/50 border border-emerald-500/20 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Classroom Command Center
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {classroom.gradeLevel !== null ? `Grade ${classroom.gradeLevel} • ` : ''}
                {classroom.name}
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              Class Learning & Formative Overview
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Formative progress observations, inquiry challenge completions, and learning support insights across your active classroom roster.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => onNavigateTab('report')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <span>Generate Class Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div
              key={index}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{kpi.title}</span>
                <div className="p-2 rounded-xl bg-slate-800/80 text-emerald-400 border border-slate-700/60">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-black text-white">{kpi.value}</span>
                <p className="text-[11px] text-slate-400 mt-1">{kpi.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Classroom Activity & Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Stream (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Recent Classroom Activity</h2>
            </div>
            <button
              onClick={() => onNavigateTab('analytics')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              <span>View Analytics</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-800/60">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No classroom interactive sessions recorded yet.</p>
            ) : (
              recentActivities.slice(0, 5).map((act) => (
                <div key={act.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-400">
                      {act.studentName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{act.studentName}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase">
                          {act.world}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Played <span className="text-slate-300 font-medium">{act.gameName}</span>
                        {act.totalCorrect !== null && act.totalQuestions !== null ? (
                          <span className="text-emerald-400 font-medium">
                            {' '}• {act.totalCorrect}/{act.totalQuestions} solved
                          </span>
                        ) : null}
                        {act.hintsUsed !== null && act.hintsUsed > 0 ? (
                          <span className="text-amber-400 font-medium">
                            {' '}• {act.hintsUsed} Hint{act.hintsUsed > 1 ? 's' : ''} Assisted
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-mono text-slate-400 block">
                      {Math.floor(act.durationSeconds / 60)}m {act.durationSeconds % 60}s
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {act.completedAt
                        ? new Date(act.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '—'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Milestones & Celebrations (1 col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-white">Classroom Milestones</h2>
            </div>

            <div className="mt-4 space-y-3">
              {recentMilestones.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No milestones unlocked yet.</p>
              ) : (
                recentMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3"
                  >
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{m.milestone}</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Earned by <span className="text-emerald-400 font-medium">{m.studentName}</span>
                      </p>
                      <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                        {m.unlockedAt ? new Date(m.unlockedAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Formative Notice */}
          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              Formative progress observations are instructional tools to guide teaching strategies, not clinical or summative diagnostic evaluations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
