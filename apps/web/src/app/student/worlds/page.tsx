'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SUBJECT_WORLDS, WorldSlug } from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';
import { WorldCard } from '@/components/student/WorldCard';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { Compass } from 'lucide-react';

interface WorldSummaryItem {
  slug: WorldSlug;
  name: string;
  description: string;
  themeColor: string;
  emoji: string;
  featuredGame: string;
  totalGames: number;
  gamesCompleted: number;
}

export default function WorldsOverviewPage() {
  const [worlds, setWorlds] = useState<WorldSummaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWorlds = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await api.get<{ worlds: WorldSummaryItem[] }>('/student/worlds');
    if (!res.success || !res.data?.worlds) {
      setError(res.error?.message || 'Unable to load educational world progress.');
      setIsLoading(false);
      return;
    }
    setWorlds(res.data.worlds);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadWorlds();
  }, [loadWorlds]);

  const worldLookup = new Map(worlds.map(w => [w.slug, w]));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-2">
          <Compass className="w-4 h-4" /> Multidisciplinary Matrix
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Explore Educational Worlds
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mt-1 leading-relaxed">
          Each world develops distinct cognitive dimensions — from spatial orientation and algorithmic reasoning to inductive patterns and hypothesis formulation.
        </p>
      </div>

      {isLoading ? (
        <StudentLoadingCard label="Loading your exploration across 6 worlds..." />
      ) : error ? (
        <StudentErrorCard title="Worlds Unavailable" message={error} onRetry={loadWorlds} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(SUBJECT_WORLDS).map((world) => {
            const live = worldLookup.get(world.slug);
            return (
              <WorldCard
                key={world.slug}
                slug={world.slug}
                name={world.name}
                description={world.description}
                themeColor={world.themeColor}
                emoji={live?.emoji || '🌟'}
                gamesCompleted={live?.gamesCompleted ?? 0}
                totalGames={world.totalGames}
                featuredGame={live?.featuredGame}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
