'use client';

import React from 'react';
import { 
  Sparkles, 
  Compass, 
  RotateCw, 
  Star, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Heart
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SUBJECT_WORLDS, WorldSlug } from '@bhan-mindmatrix/shared';

interface ExplorationInterestsSectionProps {
  analyticsData: any;
  loading: boolean;
}

export const ExplorationInterestsSection: React.FC<ExplorationInterestsSectionProps> = ({
  analyticsData,
  loading
}) => {
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900/60 rounded-2xl border border-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-44 bg-slate-900/40 rounded-xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const interest = analyticsData?.interest || {};
  const engagement = analyticsData?.engagement || {};

  const worldAffinities = interest?.worldAffinities || [];
  const explorationBreadthPct = interest?.explorationBreadthPct || 0;
  const voluntaryRatioPct = engagement?.voluntaryRatioPct || 0;
  const voluntaryReplaysCount = engagement?.voluntaryReplaysCount || 0;

  return (
    <div className="space-y-8">
      {/* Strict Pedagogical Disclaimer */}
      <div className="bg-purple-950/20 border border-purple-800/40 rounded-xl p-4 text-xs text-purple-200 leading-relaxed">
        <div className="flex items-start gap-2.5">
          <Heart className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-0.5">Exploratory Interest Discovery Philosophy</span>
            Interest discovery observes self-directed learning choices and voluntary replays across the 6 Subject Worlds. 
            <strong> Time spent alone is never assumed to signify interest</strong>, as struggling with an interface or reading 
            longer challenges also takes time. These indicators are exploratory heuristic patterns, not standardized psychometric tests.
          </div>
        </div>
      </div>

      {/* High-Level Exploration Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass" className="p-4 border-l-4 border-l-cyan-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Exploration Breadth</span>
            <Compass className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-300 mt-1">
            {explorationBreadthPct}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Curiosity variety across all 6 worlds
          </div>
        </Card>

        <Card variant="glass" className="p-4 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Voluntary Play Ratio</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-300 mt-1">
            {voluntaryRatioPct}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Self-directed vs assigned learning
          </div>
        </Card>

        <Card variant="glass" className="p-4 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Voluntary Replays</span>
            <RotateCw className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300 mt-1">
            {voluntaryReplaysCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Revisiting completed challenges
          </div>
        </Card>
      </div>

      {/* Six Subject Worlds Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            Curiosity Across the Six Subject Worlds
          </h3>
          <span className="text-xs text-slate-400">Interactive Curriculum</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(SUBJECT_WORLDS).map(([slug, worldInfo]) => {
            const aff = worldAffinities.find((a: any) => a.worldSlug === slug) || {
              voluntarySessions: 0,
              voluntaryReplays: 0,
              averageEnjoymentRating: null,
              normalizedEnjoyment: null,
              ratingSkipped: true,
              interestIndex: null,
              status: 'No voluntary activity recorded'
            };

            const hasVoluntaryActivity = aff.voluntarySessions > 0;

            return (
              <Card key={slug} variant="raised" className="p-4 space-y-3 relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="text-lg">
                        {slug === 'math' ? '📐' : slug === 'science' ? '🧪' : slug === 'code' ? '💻' : slug === 'bio' ? '🧬' : slug === 'discovery' ? '🧭' : '🎨'}
                      </span>
                      {worldInfo.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug line-clamp-1">
                      {worldInfo.description}
                    </p>
                  </div>
                  <Badge variant={hasVoluntaryActivity ? 'cyan' : 'slate'} size="sm">
                    {aff.voluntarySessions} Sessions
                  </Badge>
                </div>

                {/* Affinity & Metrics */}
                <div className="bg-slate-900/60 rounded-xl p-2.5 space-y-1.5 border border-slate-800">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Voluntary Replays:</span>
                    <span className="font-bold text-white">{aff.voluntaryReplays}</span>
                  </div>

                  <div className="flex justify-between text-xs items-center">
                    <span className="text-slate-400">Child Sentiment:</span>
                    {aff.averageEnjoymentRating ? (
                      <span className="font-bold text-amber-400 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400" />
                        {aff.averageEnjoymentRating}/5
                        <span className="text-[10px] text-slate-500 font-normal">
                          (norm: {aff.normalizedEnjoyment})
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">Optional / Skipped</span>
                    )}
                  </div>

                  <div className="flex justify-between text-xs pt-1 border-t border-slate-800">
                    <span className="text-slate-400 font-semibold">Interest Index:</span>
                    <span className="font-black text-cyan-300">
                      {aff.interestIndex !== null ? aff.interestIndex : 'Preliminary'}
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${hasVoluntaryActivity ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  {aff.status}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
