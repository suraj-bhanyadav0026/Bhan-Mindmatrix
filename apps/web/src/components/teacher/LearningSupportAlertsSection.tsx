'use client';

import React from 'react';
import {
  AlertCircle,
  Sparkles,
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  BookOpen,
  Info,
  Loader2
} from 'lucide-react';
import type {
  NormalizedClassAlerts,
  NormalizedLearningAlert
} from '@/lib/teacherNormalizers';

export interface LearningSupportAlertsProps {
  alertsData: NormalizedClassAlerts | null;
  isLoading?: boolean;
}

function formatAlertTypeLabel(type: string): string {
  switch (type) {
    case 'DIFFICULTY_OBSERVED':
      return 'Iterative Challenge Practice';
    case 'HINT_SCAFFOLDING_ACTIVE':
      return 'Hint Scaffolding Active';
    case 'GROWTH_DEMONSTRATED':
      return 'Growth Demonstrated';
    case 'INCOMPLETE_SESSION':
      return 'Paused / Incomplete Session';
    default:
      return type.replace(/_/g, ' ');
  }
}

export const LearningSupportAlertsSection: React.FC<LearningSupportAlertsProps> = ({
  alertsData,
  isLoading
}) => {
  if (isLoading && !alertsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading learning support observations...</p>
      </div>
    );
  }

  if (!alertsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Learning support observations are currently unavailable.</span>
      </div>
    );
  }

  const { alerts, framingNotice } = alertsData;

  const getSeverityBadge = (severity: NormalizedLearningAlert['severity']) => {
    switch (severity) {
      case 'celebration':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Mastery Milestone
          </span>
        );
      case 'guidance':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
            <Lightbulb className="w-3 h-3" />
            Instructional Opportunity
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
            <HelpCircle className="w-3 h-3" />
            Observation
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-emerald-400" />
          <h1 className="text-xl font-black text-white">Pedagogical Support & Instructional Guidance</h1>
        </div>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Empirical observations designed to guide instructional differentiation and celebrate learning breakthroughs. All insights use strength-based, non-deficit educational framing with explicit evidence backing.
        </p>
      </div>

      {/* Alerts Grid */}
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
            <p className="text-xs text-slate-300 font-semibold">
              No immediate learning support observations flagged.
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Classroom learning patterns show steady exploration across curricular areas.
            </p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all space-y-3"
            >
              {/* Alert Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-emerald-400">
                    {alert.studentName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {alert.studentName}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">
                      {formatAlertTypeLabel(alert.type)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {getSeverityBadge(alert.severity)}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-slate-200">{alert.title}</h2>
              </div>

              {/* Empirical Evidence & Pedagogical Recommendation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                    Empirical Evidence Observed
                  </span>
                  <p className="text-slate-300 font-mono text-[11px]">
                    {alert.evidence || 'No additional evidence string provided.'}
                  </p>
                </div>

                <div className="bg-emerald-950/20 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                    Pedagogical Recommendation
                  </span>
                  <p className="text-xs text-slate-300">
                    {alert.pedagogicalRecommendation || 'No recommendation provided for this observation.'}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Philosophy of Support */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-3">
        <BookOpen className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-bold text-slate-300">Educator Commitment: </span>
          {framingNotice ||
            'Learning support indicators provide observational pedagogical guidance. They must never be used to label learners with deficit terminology.'}
        </p>
      </div>
    </div>
  );
};
