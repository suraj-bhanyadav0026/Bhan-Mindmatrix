'use client';

import React from 'react';
import {
  Compass,
  Globe,
  Sparkles,
  CheckCircle2,
  Layers,
  Info,
  Loader2
} from 'lucide-react';
import type { NormalizedClassExploration } from '@/lib/teacherNormalizers';

export interface ClassExplorationProps {
  explorationData: NormalizedClassExploration | null;
  isLoading?: boolean;
}

function formatFractionPct(value: number | null): string {
  return value !== null ? `${Math.round(value * 100)}%` : 'N/A';
}

export const ClassExplorationSection: React.FC<ClassExplorationProps> = ({
  explorationData,
  isLoading
}) => {
  if (isLoading && !explorationData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading subject world exploration distributions...</p>
      </div>
    );
  }

  if (!explorationData) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex items-center gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Classroom exploration telemetry is currently unavailable.</span>
      </div>
    );
  }

  const {
    classroom,
    explorationBreadth,
    totalSessions,
    totalCompletedSessions,
    totalVoluntarySessions,
    worlds,
    interestDisclaimer
  } = explorationData;

  return (
    <div className="space-y-6">
      {/* Principle Disclaimer Alert */}
      <div className="bg-teal-950/40 border border-teal-500/30 rounded-2xl p-5 backdrop-blur">
        <div className="flex items-start gap-3.5">
          <Compass className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-teal-300">
              Interest Discovery & Multi-Curricular Exploration — {classroom.name}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {interestDisclaimer ||
                'Curiosity distributions reflect classroom session selections. Never assume that more time spent signifies greater student interest.'}
            </p>
          </div>
        </div>
      </div>

      {/* Exploration Header & Breadth Metric */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Exploration Breadth */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Exploration Breadth (B_explore)</span>
            <Globe className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {formatFractionPct(explorationBreadth)}
            </span>
            <span className="text-xs text-slate-500 font-medium">worlds sampled</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Proportion of the six subject worlds explored across classroom game sessions.
          </p>
        </div>

        {/* Voluntary Engagement Sessions */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Voluntary Game Selections</span>
            <Sparkles className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {totalVoluntarySessions}
            </span>
            <span className="text-xs text-slate-500 font-medium">of {totalSessions} total sessions</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Sessions initiated voluntarily by students across all six curricular domains.
          </p>
        </div>

        {/* Completed Sessions */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Completed Exploration Sessions</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {totalCompletedSessions}
            </span>
            <span className="text-xs text-slate-500 font-medium">completed sessions</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Completed class sessions across worlds. Replay counts are tracked per learner on individual progress views.
          </p>
        </div>
      </div>

      {/* Six Subject Worlds Grid */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">Subject World Exploration Breakdown</h2>
          </div>
          <span className="text-xs text-slate-500">{worlds.length} Curricular Worlds</span>
        </div>

        {worlds.length === 0 ? (
          <div className="mt-4 p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
            No subject world distribution records returned for this class.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {worlds.map((world) => (
              <div
                key={world.worldId}
                className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{world.worldName}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                    {world.worldId}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block">Total</span>
                    <span className="font-mono font-bold text-slate-200">{world.totalSessions}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block">Completed</span>
                    <span className="font-mono font-bold text-teal-400">{world.completedSessions}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block">Voluntary</span>
                    <span className="font-mono font-bold text-emerald-400">{world.voluntarySessions}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
