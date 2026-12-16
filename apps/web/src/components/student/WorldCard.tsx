'use client';

import React from 'react';
import Link from 'next/link';
import { WorldSlug } from '@bhan-mindmatrix/shared';
import { ArrowRight, Lock, CheckCircle2 } from 'lucide-react';

export interface WorldCardProps {
  slug: WorldSlug;
  name: string;
  description: string;
  themeColor: string;
  emoji: string;
  gamesCompleted: number;
  totalGames: number;
  isLocked?: boolean;
  featuredGame?: string;
}

export const WorldCard: React.FC<WorldCardProps> = ({
  slug,
  name,
  description,
  themeColor,
  emoji,
  gamesCompleted,
  totalGames,
  isLocked = false,
  featuredGame
}) => {
  const progressPct = totalGames > 0 ? Math.round((gamesCompleted / totalGames) * 100) : 0;
  const isMastered = gamesCompleted >= totalGames && totalGames > 0;

  // Custom styling cues per world
  const worldThemes: Record<WorldSlug, { border: string; bg: string; badge: string }> = {
    math: { border: 'hover:border-cyan-400', bg: 'bg-cyan-50/50', badge: 'bg-cyan-100 text-cyan-800' },
    science: { border: 'hover:border-emerald-400', bg: 'bg-emerald-50/50', badge: 'bg-emerald-100 text-emerald-800' },
    code: { border: 'hover:border-violet-400', bg: 'bg-violet-50/50', badge: 'bg-violet-100 text-violet-800' },
    bio: { border: 'hover:border-lime-400', bg: 'bg-lime-50/50', badge: 'bg-lime-100 text-lime-800' },
    discovery: { border: 'hover:border-amber-400', bg: 'bg-amber-50/50', badge: 'bg-amber-100 text-amber-800' },
    creative: { border: 'hover:border-pink-400', bg: 'bg-pink-50/50', badge: 'bg-pink-100 text-pink-800' },
  };

  const theme = worldThemes[slug] || { border: 'hover:border-blue-400', bg: 'bg-slate-50', badge: 'bg-slate-100 text-slate-800' };

  return (
    <div className={`student-card p-6 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${theme.bg} ${theme.border} ${isLocked ? 'opacity-75 grayscale' : ''}`}>
      {/* Top Banner & Emoji */}
      <div>
        <div className="flex items-start justify-between mb-4">
          <div className="text-4xl p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
            {emoji}
          </div>
          {isLocked ? (
            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-200/80 px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Locked
            </span>
          ) : isMastered ? (
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3 h-3" /> Mastered
            </span>
          ) : (
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${theme.badge}`}>
              {gamesCompleted}/{totalGames} Challenges
            </span>
          )}
        </div>

        {/* Title & Info */}
        <h3 className="text-lg font-black text-slate-900 tracking-tight mb-1.5">{name}</h3>
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">{description}</p>
        
        {featuredGame && (
          <div className="text-[11px] font-semibold text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="text-slate-400">Featured:</span>
            <span className="text-slate-700 font-bold">{featuredGame}</span>
          </div>
        )}
      </div>

      {/* Progress & Action */}
      <div className="pt-4 border-t border-slate-200/60">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1.5">
          <span>World Mastery</span>
          <span>{progressPct}%</span>
        </div>
        <div className="w-full bg-slate-200/80 rounded-full h-2 mb-4 overflow-hidden">
          <div 
            className="h-2 rounded-full transition-all duration-500" 
            style={{ width: `${progressPct}%`, backgroundColor: themeColor }}
          />
        </div>

        {isLocked ? (
          <button disabled className="w-full py-2.5 px-4 rounded-xl bg-slate-200 text-slate-400 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed">
            <Lock className="w-3.5 h-3.5" /> Unlock via Progress
          </button>
        ) : (
          <Link
            href={`/student/worlds/${slug}`}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-900 hover:text-white text-slate-800 font-bold text-xs flex items-center justify-center gap-2 shadow-sm border border-slate-200 transition-all group"
          >
            <span>Enter Hub</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
          </Link>
        )}
      </div>
    </div>
  );
};
