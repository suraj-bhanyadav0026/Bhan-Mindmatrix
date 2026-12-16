'use client';

import React from 'react';
import { IMission, MissionStatus, MissionFrequency } from '@bhan-mindmatrix/shared';
import { CheckCircle, Clock, Zap } from 'lucide-react';

export interface MissionCardProps {
  title: string;
  description: string;
  emoji: string;
  progress: number;
  target: number;
  xpReward: number;
  status: MissionStatus;
  frequency: MissionFrequency;
  expiresAt?: Date;
}

export const MissionCard: React.FC<MissionCardProps> = ({
  title,
  description,
  emoji,
  progress,
  target,
  xpReward,
  status,
  frequency,
  expiresAt
}) => {
  const isDone = status === 'completed' || progress >= target;
  const pct = Math.min(Math.round((progress / target) * 100), 100);

  return (
    <div className={`p-4 rounded-2xl border transition-all ${
      isDone 
        ? 'bg-emerald-50/70 border-emerald-200' 
        : 'bg-white border-slate-200 hover:border-slate-300'
    } shadow-sm`}>
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl p-1.5 bg-slate-50 border border-slate-100 rounded-xl">{emoji}</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {frequency}
              </span>
              <h4 className="text-xs font-bold text-slate-900">{title}</h4>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
          </div>
        </div>

        <div
          className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded-xl text-xs font-black"
          title="Milestone point metadata (Explorer XP balance updates from gameplay attempts and session completions)"
        >
          <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
          <span>+{xpReward} Milestone Pts</span>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
          <span>{isDone ? 'Completed' : 'In Progress'}</span>
          <span>{progress} / {target}</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div 
            className={`h-2 rounded-full transition-all duration-500 ${isDone ? 'bg-emerald-500' : 'bg-blue-600'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
