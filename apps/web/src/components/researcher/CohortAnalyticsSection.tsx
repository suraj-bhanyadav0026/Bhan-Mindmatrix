'use client';

import React from 'react';
import {
  BarChart3,
  Target,
  CheckCircle2,
  TrendingUp,
  Clock,
  HelpCircle,
  Layers,
  Info,
  ShieldCheck
} from 'lucide-react';

export interface CohortAnalyticsProps {
  analyticsData: {
    studyId: string;
    sampleSize: {
      totalParticipants: number;
      totalSessions: number;
      totalAttempts: number;
      distinctChallenges: number;
    };
    performanceMetrics: {
      firstAttemptAccuracy: number;
      finalMasteryAccuracy: number;
      independentSuccessRate: number;
      hintAssistedSuccessRate: number;
      averageAttemptsPerChallenge: number;
    };
    engagementMetrics: {
      totalSessions: number;
      voluntaryPlayRatio: number;
      averageSessionDurationMinutes: number;
      completionRate: number;
    };
    timingObservations: {
      medianResponseSeconds: number;
      iqrSpreadSeconds: number;
      flaggedFastGuessesPercentage: number;
    };
    limitations: string;
  };
}

export const CohortAnalyticsSection: React.FC<CohortAnalyticsProps> = ({ analyticsData }) => {
  const { sampleSize, performanceMetrics, engagementMetrics, timingObservations, limitations } = analyticsData;

  return (
    <div className="space-y-6">
      {/* Header & Empirical Sample Size Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <h1 className="text-xl font-black text-white">Aggregated Cohort Telemetry</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Statistical summary of inquiry task performance across the research cohort.
            </p>
          </div>

          {/* Sample Size Box */}
          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-xs">
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Subjects (N)</span>
              <span className="font-mono font-bold text-white text-sm">{sampleSize.totalParticipants}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Sessions (S)</span>
              <span className="font-mono font-bold text-white text-sm">{sampleSize.totalSessions}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Trials (A)</span>
              <span className="font-mono font-bold text-white text-sm">{sampleSize.totalAttempts}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Challenges (M<sub>q</sub>)</span>
              <span className="font-mono font-bold text-indigo-400 text-sm">{sampleSize.distinctChallenges}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Accuracy & Independence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* First-Attempt Accuracy */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>First-Attempt Accuracy</span>
            <Target className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {Math.round(performanceMetrics.firstAttemptAccuracy * 100)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">initial trial</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Proportion of challenges correctly solved on first attempt without any prior errors.
          </p>
        </div>

        {/* Final Mastery Accuracy */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Final Mastery Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {Math.round(performanceMetrics.finalMasteryAccuracy * 100)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">eventual resolution</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Cumulative problem resolution rate reflecting iterative error correction and persistence.
          </p>
        </div>

        {/* Independent Success */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Independent Success</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {Math.round(performanceMetrics.independentSuccessRate * 100)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">zero hints requested</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Autonomous challenge completion without activating scaffolded clues.
          </p>
        </div>

        {/* Scaffolded Success */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Scaffolded Success</span>
            <HelpCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {Math.round(performanceMetrics.hintAssistedSuccessRate * 100)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">hint assisted</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Successful resolution following one or more scaffolded hint activations.
          </p>
        </div>
      </div>

      {/* Engagement & Pacing Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Trajectories */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-white">Cohort Engagement Trajectory</h2>
            </div>
            <span className="text-xs text-slate-500">Session Aggregates</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Voluntary Play Ratio</span>
              <span className="text-2xl font-black text-indigo-400 font-mono mt-1 block">
                {Math.round(engagementMetrics.voluntaryPlayRatio * 100)}%
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Self-initiated sessions</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Session Completion Rate</span>
              <span className="text-2xl font-black text-purple-400 font-mono mt-1 block">
                {Math.round(engagementMetrics.completionRate * 100)}%
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Finished without abandonment</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Average Duration</span>
              <span className="text-2xl font-black text-teal-400 font-mono mt-1 block">
                {engagementMetrics.averageSessionDurationMinutes}m
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Mean session length</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Trials per Challenge</span>
              <span className="text-2xl font-black text-white font-mono mt-1 block">
                {performanceMetrics.averageAttemptsPerChallenge}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Iterative trial mean</span>
            </div>
          </div>
        </div>

        {/* Separated Pacing Telemetry */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              <h2 className="text-sm font-bold text-white">Separated Problem-Solving Pacing</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Speed Excluded from Ability
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Median Response Latency</span>
              <span className="text-2xl font-black text-white font-mono mt-1 block">
                {timingObservations.medianResponseSeconds}s
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Central tendency</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Interquartile Spread (IQR)</span>
              <span className="text-2xl font-black text-purple-400 font-mono mt-1 block">
                ±{timingObservations.iqrSpreadSeconds}s
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Middle 50% response spread</span>
            </div>

            <div className="col-span-2 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Flagged Fast Guesses (&lt; Q1 - 1.5 IQR)</span>
                <span className="text-xs text-slate-400 mt-0.5 block">Rapid selections without deliberation</span>
              </div>
              <span className="text-xl font-black text-amber-400 font-mono">
                {timingObservations.flaggedFastGuessesPercentage}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Limitations Disclaimer */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-3">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-bold text-slate-300">Observation Limitations: </span>
          {limitations}
        </p>
      </div>
    </div>
  );
};
