'use client';

import React from 'react';
import {
  Brain,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Info,
  Loader2
} from 'lucide-react';
import type { NormalizedClassSkills } from '@/lib/teacherNormalizers';

export interface ClassSkillsProps {
  skillsData: NormalizedClassSkills | null;
  isLoading?: boolean;
}

export const ClassSkillsSection: React.FC<ClassSkillsProps> = ({
  skillsData,
  isLoading
}) => {
  if (isLoading && !skillsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading formative classroom skill distribution...</p>
      </div>
    );
  }

  if (!skillsData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Classroom skill distribution telemetry is currently unavailable.</span>
      </div>
    );
  }

  const { classroom, reportingCategory, skills, pacingTelemetry, diagnosticDisclosure } = skillsData;

  return (
    <div className="space-y-6">
      {/* Non-Diagnostic Clinical Disclosure Banner */}
      <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 backdrop-blur">
        <div className="flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-emerald-300">
              Formative Educational Guidance & Non-Diagnostic Disclosure
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {diagnosticDisclosure ||
                'Cognitive skill profiles represent formative classroom observations derived from interactive digital game mechanics. They are strictly NOT clinical diagnostic instruments, psychometric IQ tests, or medical evaluations.'}
            </p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-black text-white">Classroom Skill Distribution</h1>
            {reportingCategory && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                {reportingCategory}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Formative competency indicators across evaluated cognitive dimensions for {classroom.name}
            {classroom.gradeLevel !== null ? ` (Grade ${classroom.gradeLevel})` : ''}. Requires a minimum of 5 distinct challenges per dimension for score reporting.
          </p>
        </div>
      </div>

      {/* Cognitive Dimensions Grid */}
      {skills.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No cognitive dimension observations recorded for this classroom yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map((skill) => {
            const isSufficient =
              skill.status === 'sufficient' &&
              skill.evidenceCount >= skill.minEvidenceRequired &&
              skill.score !== null;

            return (
              <div
                key={skill.id}
                className={`rounded-2xl p-5 border transition-all ${
                  isSufficient
                    ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700/80'
                    : 'bg-slate-900/50 border-slate-800/60 opacity-90'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white">{skill.name}</span>
                      {isSufficient ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {skill.evidenceCount} Challenges
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {skill.backendStatusLabel || 'Insufficient Evidence'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Evidence sources: {skill.primaryGames.length > 0 ? skill.primaryGames.join(', ') : 'Assigned curriculum tasks'}
                    </p>
                  </div>

                  {isSufficient ? (
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-emerald-400 font-mono">
                        {Math.round(skill.score!)}%
                      </span>
                      <span className="text-[10px] text-slate-500 block uppercase font-bold">
                        Class Level
                      </span>
                    </div>
                  ) : (
                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-slate-500 block">
                        {skill.evidenceCount} / {skill.minEvidenceRequired}
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Req. Challenges
                      </span>
                    </div>
                  )}
                </div>

                {/* Progress Bar or Insufficient Data State */}
                <div className="mt-4">
                  {isSufficient ? (
                    <div className="space-y-1.5">
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round(skill.score!))}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                        <span>{skill.backendStatusLabel || 'Empirical Evidence Met'}</span>
                        <span>M_q ≥ 5 Empirical Threshold Met</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>
                        Needs {Math.max(0, skill.minEvidenceRequired - skill.evidenceCount)} more distinct challenge
                        {skill.minEvidenceRequired - skill.evidenceCount === 1 ? '' : 's'} to reach the M_q ≥ 5 reliability threshold.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Separated Problem-Solving Pacing (Speed Exclusion Principle) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-400" />
            <h2 className="text-sm font-bold text-white">Separated Problem-Solving Pacing Telemetry</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20">
            Speed Exclusion Applied
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Median Active Pacing</span>
            <span className="text-xl font-black text-white font-mono mt-1 block">
              {pacingTelemetry.medianResponseSeconds !== null
                ? `${pacingTelemetry.medianResponseSeconds}s`
                : 'N/A'}
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Typical active interaction latency</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Spread (IQR)</span>
            <span className="text-xl font-black text-teal-400 font-mono mt-1 block">
              {pacingTelemetry.iqrResponseSeconds !== null
                ? `±${pacingTelemetry.iqrResponseSeconds}s`
                : 'N/A'}
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Interquartile variability</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">IQR Flagged Outliers</span>
            <span className="text-xl font-black text-amber-400 font-mono mt-1 block">
              {pacingTelemetry.outlierPercentage !== null
                ? `${pacingTelemetry.outlierPercentage}%`
                : 'N/A'}
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              {pacingTelemetry.outlierCount} outlier{pacingTelemetry.outlierCount === 1 ? '' : 's'} flagged (preserved)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Timed Observations</span>
            <span className="text-xl font-black text-slate-200 font-mono mt-1 block">
              {pacingTelemetry.totalTimedObservations}
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              {pacingTelemetry.validObservations} valid latency records
            </span>
          </div>
        </div>

        <div className="mt-4 p-3 rounded-xl bg-teal-950/30 border border-teal-500/20 text-xs text-teal-200/90 leading-relaxed">
          <span className="font-bold">Pedagogical Principle: </span>
          {pacingTelemetry.disclosure ||
            'Response speed is tracked purely as descriptive pacing telemetry and is strictly excluded from cognitive skill scores.'}
        </div>
      </div>
    </div>
  );
};
