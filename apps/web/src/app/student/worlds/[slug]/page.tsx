'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import { SUBJECT_WORLDS, GAME_CATALOGUE, WorldSlug } from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { ArrowLeft, Play, Lock, Brain } from 'lucide-react';

interface WorldGameProgress {
  slug: string;
  name: string;
  world: WorldSlug;
  skill: string;
  isPlayable: boolean;
  sessionsTotal: number;
  sessionsCompleted: number;
  distinctQuestionsSolved: number;
  bestTier: number | null;
}

interface WorldDetailPayload {
  world: {
    slug: WorldSlug;
    gamesCompleted: number;
    sessionsCompleted: number;
    sessionsTotal: number;
  };
  games: WorldGameProgress[];
}

// Preserved representative initial game mapping
const REPRESENTATIVE_GAMES: Record<WorldSlug, string> = {
  math: 'pattern-detective',
  science: 'experiment-predictor',
  code: 'robot-maze',
  bio: 'body-mapper',
  discovery: 'map-navigator',
  creative: 'tangram-quest'
};

export default function WorldHubPage() {
  const params = useParams();
  const slug = params?.slug as WorldSlug;
  const world = SUBJECT_WORLDS[slug];

  const [detail, setDetail] = useState<WorldDetailPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWorldDetail = useCallback(async () => {
    if (!world) return;
    setIsLoading(true);
    setError(null);
    const res = await api.get<WorldDetailPayload>(`/student/worlds/${slug}`);
    if (!res.success || !res.data) {
      setError(res.error?.message || 'Unable to load world challenge status.');
      setIsLoading(false);
      return;
    }
    setDetail(res.data);
    setIsLoading(false);
  }, [slug, world]);

  useEffect(() => {
    loadWorldDetail();
  }, [loadWorldDetail]);

  if (!world) {
    return notFound();
  }

  const activePlayableSlug = REPRESENTATIVE_GAMES[slug];
  const fallbackGames = GAME_CATALOGUE.filter(g => g.world === slug).map(g => ({
    ...g,
    isPlayable: g.slug === activePlayableSlug,
    sessionsTotal: 0,
    sessionsCompleted: 0,
    distinctQuestionsSolved: 0,
    bestTier: null
  }));
  const games = detail?.games?.length ? detail.games : fallbackGames;

  return (
    <div className="space-y-6">
      <Link
        href="/student/worlds"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Worlds Overview
      </Link>

      {/* World Hero Header */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
        style={{ backgroundColor: world.themeColor }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-white/80 text-xs font-black uppercase tracking-wider">
              Multidisciplinary Hub
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-1 mb-2">
              {world.name}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
              {world.description}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center gap-6 self-start md:self-auto">
            <div>
              <div className="text-[10px] uppercase font-bold text-white/80">Catalogue</div>
              <div className="text-xl font-black">{world.totalGames} Challenges</div>
            </div>
            <div className="border-l border-white/20 pl-6">
              <div className="text-[10px] uppercase font-bold text-white/80">Completed</div>
              <div className="text-xl font-black">
                {detail ? `${detail.world.gamesCompleted} / ${world.totalGames}` : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <StudentLoadingCard label={`Loading ${world.name} modules...`} />
      ) : error ? (
        <StudentErrorCard title={`${world.name} Progress Error`} message={error} onRetry={loadWorldDetail} />
      ) : (
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight mb-4">
            World Challenges & Interactive Modules
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {games.map((game, idx) => (
              <div
                key={game.slug}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  game.isPlayable
                    ? 'bg-white border-blue-200 shadow-md hover:border-blue-300'
                    : 'bg-slate-50 border-slate-200/80 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">
                      Module 0{idx + 1}
                    </span>
                    {game.isPlayable ? (
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        ● Available {game.sessionsCompleted > 0 ? `(${game.sessionsCompleted}x)` : ''}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Upcoming Module
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-black text-slate-900 mb-1">{game.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold mb-2">
                    <Brain className="w-3.5 h-3.5" />
                    <span>{game.skill}</span>
                  </div>
                  {game.isPlayable && (
                    <p className="text-[11px] text-slate-500 mb-3">
                      {game.sessionsCompleted > 0
                        ? `Highest Tier: ${game.bestTier || 1} • ${game.distinctQuestionsSolved} solved`
                        : 'Not attempted yet — start a verified session.'}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100">
                  {game.isPlayable ? (
                    <Link
                      href={`/student/play/${game.slug}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-blue-500/20 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>{game.sessionsCompleted > 0 ? 'Play Again' : 'Launch Challenge'}</span>
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-200 text-slate-400 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <Lock className="w-3 h-3" /> Expanding Soon
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
