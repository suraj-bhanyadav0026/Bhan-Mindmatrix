'use client';

import React from 'react';
import {
  FileText,
  Printer,
  ShieldCheck,
  Calendar,
  Users,
  Info,
  Loader2
} from 'lucide-react';
import type { NormalizedClassReport } from '@/lib/teacherNormalizers';

export interface ClassReportProps {
  reportData: NormalizedClassReport | null;
  isLoading?: boolean;
}

function formatFractionPct(value: number | null): string {
  return value !== null ? `${Math.round(value * 100)}%` : 'N/A';
}

export const ClassReportSection: React.FC<ClassReportProps> = ({
  reportData,
  isLoading
}) => {
  if (isLoading && !reportData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading class educational report...</p>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Class report data is currently unavailable.</span>
      </div>
    );
  }

  const {
    classroom,
    reportDate,
    metrics,
    skillSummaries,
    pedagogicalSummary,
    recommendations,
    nonDiagnosticDisclaimer
  } = reportData;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-black text-white">Class Educational Progress Report</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Print-ready formative learning and skill distribution documentation for {classroom.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Report Canvas */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-8 print:bg-white print:text-black print:border-none print:p-0">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 print:border-slate-300 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl">
              MM
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-white print:text-black block">
                BHAN MINDMATRIX
              </span>
              <span className="text-[10px] text-slate-400 print:text-slate-600 font-medium">
                Explore. Think. Discover. Grow. • Formative Classroom Progress Report
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-400 print:text-slate-600 space-y-0.5">
            <div>
              <span className="font-bold text-slate-200 print:text-black">{classroom.name}</span>
              {classroom.gradeLevel !== null ? ` (Grade ${classroom.gradeLevel})` : ''}
            </div>
            <div className="flex items-center gap-1 sm:justify-end">
              <Users className="w-3 h-3" />
              <span>{classroom.studentCount} Enrolled Students</span>
            </div>
            <div className="flex items-center gap-1 sm:justify-end">
              <Calendar className="w-3 h-3" />
              <span>
                Generated on {reportDate ? new Date(reportDate).toLocaleDateString() : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Aggregate Class Telemetry */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
            1. Empirical Participation & Mastery Summary
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-950/60 print:bg-slate-50 border border-slate-800 print:border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Distinct Challenges</span>
              <span className="text-2xl font-black text-white print:text-black font-mono">
                {metrics.distinctChallenges}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {metrics.totalSessions} sessions • {metrics.totalAttempts} attempts
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 print:bg-slate-50 border border-slate-800 print:border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">First-Attempt Acc.</span>
              <span className="text-2xl font-black text-emerald-400 print:text-emerald-700 font-mono">
                {formatFractionPct(metrics.firstAttemptAccuracy)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 print:bg-slate-50 border border-slate-800 print:border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Final Mastery</span>
              <span className="text-2xl font-black text-teal-400 print:text-teal-700 font-mono">
                {formatFractionPct(metrics.finalAccuracy)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 print:bg-slate-50 border border-slate-800 print:border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Independent Rate</span>
              <span className="text-2xl font-black text-cyan-400 print:text-cyan-700 font-mono">
                {formatFractionPct(metrics.independentSuccessRate)}
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: Cognitive Skill Profile Distribution */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
            2. Formative Cognitive Skill Distribution
          </h2>

          {skillSummaries.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
              No cognitive dimension evidence recorded for this classroom yet.
            </div>
          ) : (
            <div className="border border-slate-800 print:border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 print:bg-slate-100 text-slate-400 print:text-slate-700 uppercase text-[10px] border-b border-slate-800 print:border-slate-200">
                    <th className="py-2.5 px-4 font-bold">Cognitive Dimension</th>
                    <th className="py-2.5 px-4 font-bold">Evidence Count (M_q)</th>
                    <th className="py-2.5 px-4 font-bold">Reliability Status</th>
                    <th className="py-2.5 px-4 font-bold text-right">Class Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                  {skillSummaries.map((skill, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 font-semibold text-slate-200 print:text-black">
                        {skill.name}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-400 print:text-slate-600">
                        {skill.evidenceCount} challenge{skill.evidenceCount === 1 ? '' : 's'}
                      </td>
                      <td className="py-2.5 px-4">
                        {skill.status === 'sufficient' ? (
                          <span className="text-emerald-400 print:text-emerald-700 font-semibold text-[11px]">
                            ✓ {skill.statusLabel || 'Sufficient Evidence (M_q ≥ 5)'}
                          </span>
                        ) : (
                          <span className="text-amber-400 print:text-amber-700 font-semibold text-[11px]">
                            {skill.statusLabel || 'Accumulating Data (< 5 challenges)'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-white print:text-black">
                        {skill.status === 'sufficient' && skill.score !== null
                          ? `${Math.round(skill.score)}%`
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Pedagogical Observations & Recommendations */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
            3. Instructional Observations & Recommendations
          </h2>

          <div className="p-4 rounded-xl bg-slate-950/60 print:bg-slate-50 border border-slate-800 print:border-slate-200 space-y-2">
            {pedagogicalSummary ? (
              <p className="text-xs text-slate-300 print:text-slate-800 leading-relaxed">
                {pedagogicalSummary}
              </p>
            ) : (
              <p className="text-xs text-slate-400 print:text-slate-600 leading-relaxed">
                Automated narrative pedagogical summary is unavailable (not generated by the backend report endpoint). Interpret using the empirical challenge and M_q ≥ 5 skill metrics above.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300 print:text-black block">
              Actionable Differentiations:
            </span>
            {recommendations.length === 0 ? (
              <p className="text-xs text-slate-400 print:text-slate-600">
                No automated curriculum recommendations provided by the backend report endpoint.
              </p>
            ) : (
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-400 print:text-slate-700">
                {recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Legal & Non-Diagnostic Footer */}
        <div className="pt-6 border-t border-slate-800 print:border-slate-300 text-[11px] text-slate-500 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            {nonDiagnosticDisclaimer ||
              'This document is a formative educational summary prepared by BHAN MINDMATRIX. It is not an IQ score, clinical psychometric diagnostic report, or standardized evaluation.'}
          </p>
        </div>
      </div>
    </div>
  );
};
