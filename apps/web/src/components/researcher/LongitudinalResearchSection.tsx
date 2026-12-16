'use client';

import React from 'react';
import {
  LineChart,
  Users,
  ShieldCheck,
  TrendingUp,
  Clock,
  Calendar,
  Lock,
  ArrowRight
} from 'lucide-react';

export interface LongitudinalObservation {
  observationWindow: string;
  accuracy: number;
  independentRate: number;
  medianPacingSeconds: number;
}

export interface LongitudinalSubject {
  studySubjectId: string;
  generalizedGradeBand: string;
  sessionsCompleted: number;
  trajectories: LongitudinalObservation[];
}

export interface LongitudinalResearchProps {
  longitudinalData: {
    studyId: string;
    totalTrackedSubjects: number;
    kAnonymityProtected: boolean;
    pseudonymAlgorithm: string;
    longitudinalSubjects: LongitudinalSubject[];
    retentionSummary: {
      baselineParticipants: number;
      midlineParticipants: number;
      endlineParticipants: number;
      retentionRatePercentage: number;
    };
  };
}

export const LongitudinalResearchSection: React.FC<LongitudinalResearchProps> = ({
  longitudinalData
}) => {
  const { studyId, totalTrackedSubjects, pseudonymAlgorithm, longitudinalSubjects, retentionSummary } = longitudinalData;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <LineChart className="w-5 h-5 text-indigo-400" />
              <h1 className="text-xl font-black text-white">Longitudinal Trajectory Tracking</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Multi-week learning curves, scaffold retention, and error correction trajectories tracked via study-scoped pseudonyms.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-xs">
            <Lock className="w-4 h-4 text-indigo-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Pseudonym Key</span>
              <span className="font-mono text-slate-300 font-bold">{pseudonymAlgorithm}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Retention Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Baseline (W1-2)</span>
          <span className="text-2xl font-black text-white font-mono mt-1 block">
            {retentionSummary.baselineParticipants} Subjects
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Initial cohort intake</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Midline (W3-4)</span>
          <span className="text-2xl font-black text-purple-400 font-mono mt-1 block">
            {retentionSummary.midlineParticipants} Subjects
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Intervention phase</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Endline (W5-6)</span>
          <span className="text-2xl font-black text-teal-400 font-mono mt-1 block">
            {retentionSummary.endlineParticipants} Subjects
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Post-test observation</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Cohort Retention Rate</span>
          <span className="text-2xl font-black text-indigo-400 font-mono mt-1 block">
            {retentionSummary.retentionRatePercentage}%
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Continuous observation</span>
        </div>
      </div>

      {/* Pseudonymous Trajectory Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Study-Specific Pseudonymous Subjects (N = {totalTrackedSubjects})
            </h2>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            Zero PII • Study-Scoped Salts Prevent Cross-Study Linkage
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <th className="py-3 px-4 font-bold">Pseudonym ID</th>
                <th className="py-3 px-4 font-bold">Demographic Band</th>
                <th className="py-3 px-4 font-bold">Sessions</th>
                <th className="py-3 px-4 font-bold">Baseline (Acc / Indep)</th>
                <th className="py-3 px-4 font-bold">Midline (Acc / Indep)</th>
                <th className="py-3 px-4 font-bold">Endline (Acc / Indep)</th>
                <th className="py-3 px-4 font-bold text-right">Pacing Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {longitudinalSubjects.map((sub) => {
                const b = sub.trajectories[0] || { accuracy: 0, independentRate: 0, medianPacingSeconds: 0 };
                const m = sub.trajectories[1] || { accuracy: 0, independentRate: 0, medianPacingSeconds: 0 };
                const e = sub.trajectories[2] || { accuracy: 0, independentRate: 0, medianPacingSeconds: 0 };
                const pacingDelta = (b.medianPacingSeconds - e.medianPacingSeconds).toFixed(1);

                return (
                  <tr key={sub.studySubjectId} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-300">
                      {sub.studySubjectId}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {sub.generalizedGradeBand}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {sub.sessionsCompleted}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {Math.round(b.accuracy * 100)}% <span className="text-slate-500">/</span> {Math.round(b.independentRate * 100)}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-purple-300">
                      {Math.round(m.accuracy * 100)}% <span className="text-slate-500">/</span> {Math.round(m.independentRate * 100)}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-teal-300 font-bold">
                      {Math.round(e.accuracy * 100)}% <span className="text-slate-500">/</span> {Math.round(e.independentRate * 100)}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-emerald-400 font-semibold">
                      -{pacingDelta}s
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
