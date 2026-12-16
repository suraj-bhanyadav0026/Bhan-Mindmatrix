'use client';

import React from 'react';
import {
  Brain,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sparkles,
  Info
} from 'lucide-react';

export interface FormativeDimensionData {
  score: number | null;
  distinctQuestions: number;
  accuracyComponent: number | null;
  independenceComponent: number | null;
  status: string;
  gameEvidence?: string[];
}

export interface CognitiveResearchProps {
  skillsData: {
    studyId: string;
    cognitiveDimensions: Record<string, FormativeDimensionData>;
    evidenceThreshold: {
      minChallengesRequiredPerDimension: number;
      policy: string;
    };
    pacingSeparation: {
      medianResponseSeconds: number;
      iqrSpreadSeconds: number;
      totalTimedTrials: number;
      speedExclusionPrinciple: string;
    };
    scientificDisclosure: string;
  };
}

export const CognitiveResearchSection: React.FC<CognitiveResearchProps> = ({ skillsData }) => {
  const { cognitiveDimensions, evidenceThreshold, pacingSeparation, scientificDisclosure } = skillsData;

  const dimensionList = [
    { key: 'Pattern Recognition', name: 'Pattern Recognition', desc: 'Inductive series continuation, structural matrix deduction, and invariant identification.' },
    { key: 'Hypothesis Testing', name: 'Hypothesis Testing', desc: 'Formulating empirical conjectures, testing single-variable interventions, and evaluating outcomes.' },
    { key: 'Algorithmic Thinking', name: 'Algorithmic Thinking', desc: 'Procedural sequencing, deterministic control flow, loop execution, and decomposition.' },
    { key: 'Spatial Reasoning', name: 'Spatial Reasoning', desc: 'Mental 2D/3D polygon rotation, coordinate transformation, and geometric assembly.' },
    { key: 'Attentional Focus', name: 'Attentional Focus', desc: 'Sustained cognitive orientation across multi-phase challenge requirements without premature dismissal.' },
    { key: 'Working Memory', name: 'Working Memory', desc: 'Active maintenance and manipulation of intermediate states and constraint parameters in working memory.' },
    { key: 'Processing Speed', name: 'Processing Speed', desc: 'Descriptive pacing telemetry (separate problem-solving response latency observation).' },
    { key: 'Metacognitive Regulation', name: 'Metacognitive Regulation', desc: 'Post-error adaptation, strategic scaffold utilization, and deliberate answer verification.' }
  ];

  return (
    <div className="space-y-6">
      {/* Non-Diagnostic Clinical Disclosure Banner */}
      <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-5 backdrop-blur">
        <div className="flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-indigo-300">
              Scientific Non-Diagnostic & Psychometric Disclosure
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {scientificDisclosure ||
                'Cognitive skill profiles represent formative, exploratory observations derived from interactive digital game mechanics. These indicators are designed exclusively for educational data mining and instructional research. They are strictly NOT clinical diagnostic instruments, standardized psychometric assessments, or evaluations of general intellectual capacity (IQ, ADHD, dyscalculia, or dyslexia).'}
            </p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-400" />
          <h1 className="text-xl font-black text-white">Formative Cognitive Research Dimensions</h1>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Cohort-level formative observations across eight research domains. Requires a statistical reliability threshold of M<sub>q</sub> ≥ 5 distinct challenges per dimension.
        </p>
      </div>

      {/* 8 Formative Cognitive Dimensions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dimensionList.map((dim) => {
          const data = cognitiveDimensions[dim.key] || {
            score: null,
            distinctQuestions: 0,
            status: 'Insufficient Evidence'
          };
          const isSufficient = data.distinctQuestions >= evidenceThreshold.minChallengesRequiredPerDimension && data.score !== null;

          return (
            <div
              key={dim.key}
              className={`rounded-2xl p-5 border transition-all ${
                isSufficient
                  ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700/80'
                  : 'bg-slate-900/50 border-slate-800/60 opacity-90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{dim.name}</span>
                    {isSufficient ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {data.distinctQuestions} Challenges (M<sub>q</sub>)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Insufficient Evidence (&lt; 5)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{dim.desc}</p>
                </div>

                {isSufficient ? (
                  <div className="text-right shrink-0">
                    <span className="text-2xl font-black text-indigo-400 font-mono">
                      {Math.round(data.score!)}%
                    </span>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">
                      Cohort Mean
                    </span>
                  </div>
                ) : (
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-slate-500 block">
                      {data.distinctQuestions} / {evidenceThreshold.minChallengesRequiredPerDimension}
                    </span>
                    <span className="text-[10px] text-slate-500 block">Req. Challenges</span>
                  </div>
                )}
              </div>

              {/* Progress Bar or Insufficient State */}
              <div className="mt-4">
                {isSufficient ? (
                  <div className="space-y-1.5">
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-400 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.round(data.score!))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Accuracy: {Math.round((data.accuracyComponent || 0) * 100)}% • Indep: {Math.round((data.independenceComponent || 0) * 100)}%</span>
                      <span>M<sub>q</sub> ≥ 5 Threshold Met</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      Evidence count ({data.distinctQuestions}) is below the required M<sub>q</sub> ≥ 5 threshold. Score estimation withheld to prevent misinterpretation.
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Separated Problem-Solving Pacing Telemetry Box */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-bold text-white">Separated Problem-Solving Pacing Telemetry</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Speed Exclusion Applied
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Cohort Median Response</span>
            <span className="text-xl font-black text-white font-mono mt-1 block">
              {pacingSeparation.medianResponseSeconds}s
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Central response latency</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Spread (IQR)</span>
            <span className="text-xl font-black text-purple-400 font-mono mt-1 block">
              ±{pacingSeparation.iqrSpreadSeconds}s
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Interquartile variability</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Timed Observations</span>
            <span className="text-xl font-black text-slate-200 font-mono mt-1 block">
              {pacingSeparation.totalTimedTrials}
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Total logged attempts</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20 text-xs text-purple-200/90 leading-relaxed">
          <span className="font-bold">Pedagogical Principle: </span>
          {pacingSeparation.speedExclusionPrinciple}
        </div>
      </div>
    </div>
  );
};
