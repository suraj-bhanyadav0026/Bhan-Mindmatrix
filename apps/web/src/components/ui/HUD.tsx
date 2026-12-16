import React from 'react';
import { Badge } from './Badge';

export interface HUDProps {
  worldName: string;
  gameTitle: string;
  difficultyTier: number;
  timerString: string;
  streakCount: number;
  hintsAvailable: number;
  onRequestHint: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  worldName,
  gameTitle,
  difficultyTier,
  timerString,
  streakCount,
  hintsAvailable,
  onRequestHint
}) => {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-slate-900 border-b border-slate-800 text-slate-100">
      <div className="flex items-center gap-3">
        <Badge variant="cyan">{worldName}</Badge>
        <span className="font-extrabold text-base tracking-wide">{gameTitle}</span>
        <Badge variant="amber" size="sm">Tier {difficultyTier}</Badge>
      </div>

      <div className="flex items-center gap-4">
        <div className="font-mono text-base font-bold text-cyan-400">
          ⏱️ {timerString}
        </div>
        <div className="text-xs font-bold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800">
          🔥 Streak: {streakCount}
        </div>
        <button
          onClick={onRequestHint}
          disabled={hintsAvailable <= 0}
          className="px-3 py-1 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-all disabled:opacity-40"
        >
          💡 Hint ({hintsAvailable})
        </button>
      </div>
    </header>
  );
};
