'use client';

import React from 'react';
import {
  Compass,
  Globe,
  Sparkles,
  Repeat,
  Layers,
  Heart,
  Info
} from 'lucide-react';

export interface WorldDistributionItem {
  worldSlug: string;
  worldName: string;
  totalSessions: number;
  completedSessions: number;
  voluntarySessions: number;
  replayCount?: number;
  averageRating?: number;
}

export interface SubjectExplorationProps {
  explorationData: {
    studyId: string;
    explorationBreadthPct: number;
    worldDistribution: Record<string, WorldDistributionItem>;
    totalVoluntarySessions: number;
    totalVoluntaryReplays: number;
    exploratoryInterestDisclaimer: string;
  };
}

export const SubjectExplorationSection: React.FC<SubjectExplorationProps> = ({
  explorationData
}) => {
  const { explorationBreadthPct, worldDistribution, totalVoluntarySessions, totalVoluntaryReplays, exploratoryInterestDisclaimer } = explorationData;

  const worlds = Object.values(worldDistribution || {});

  return (
    <div className="space-y-6">
      {/* Principle Disclaimer Alert */}
      <div className="bg-purple-950/40 border border-purple-500/30 rounded-2xl p-5 backdrop-blur">
        <div className="flex items-start gap-3.5">
          <Compass className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-purple-300">
              Multi-Curricular Exploration & Interest Discovery Principle
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {exploratoryInterestDisclaimer ||
                'Subject exploration metrics reflect student curiosity and multi-disciplinary engagement across the six curriculum worlds. Fundamental pedagogical rule: Time spent alone is never treated as direct proof of interest, as prolonged duration often reflects challenge contemplation or difficulty. Genuine interest is inferred through repeated voluntary selection and voluntary game replays.'}
            </p>
          </div>
        </div>
      </div>

      {/* Exploration Header & Breadth Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Exploration Breadth */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Exploration Breadth (B<sub>explore</sub>)</span>
            <Globe className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-mono">
              {Math.round(explorationBreadthPct)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">multi-world index</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Measures how uniformly research subjects explore across the six distinct curriculum worlds.
          </p>
        </div>

        {/* Voluntary Game Selections */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Voluntary Game Selections</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-mono">
              {totalVoluntarySessions}
            </span>
            <span className="text-xs text-slate-500 font-medium">free-choice sessions</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Telemetry sessions initiated voluntarily without an explicit assignment or directive.
          </p>
        </div>

        {/* Voluntary Replays */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Voluntary Replay Frequency</span>
            <Repeat className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-mono">
              {totalVoluntaryReplays}
            </span>
            <span className="text-xs text-slate-500 font-medium">repeated cycles</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Sessions where students elected to replay games after already achieving resolution.
          </p>
        </div>
      </div>

      {/* Six Subject Worlds Breakdown Grid */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Curriculum World Participation Breakdown</h2>
          </div>
          <span className="text-xs text-slate-500">6 Curricular Worlds</span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {worlds.map((world) => (
            <div
              key={world.worldSlug}
              className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{world.worldName}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                  {world.worldSlug}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Total Sessions</span>
                  <span className="font-mono font-bold text-slate-200">{world.totalSessions}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Completed</span>
                  <span className="font-mono font-bold text-purple-400">{world.completedSessions}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Voluntary</span>
                  <span className="font-mono font-bold text-indigo-400">{world.voluntarySessions}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Replay Cycles</span>
                  <span className="font-mono font-bold text-teal-400">{world.replayCount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
