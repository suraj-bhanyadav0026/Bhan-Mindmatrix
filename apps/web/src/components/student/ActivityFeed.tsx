'use client';

import React from 'react';
import { IActivityFeedItem } from '@bhan-mindmatrix/shared';
import { Clock } from 'lucide-react';

export interface ActivityFeedProps {
  activities: IActivityFeedItem[];
  maxItems?: number;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  maxItems = 5
}) => {
  const displayItems = activities.slice(0, maxItems);

  if (displayItems.length === 0) {
    return (
      <div className="p-6 text-center text-slate-400 bg-white border border-slate-200 rounded-2xl">
        <p className="text-xs">No learning events recorded yet today. Jump into a challenge to begin!</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">Recent Telemetry</h4>
        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Live Feed
        </span>
      </div>

      <div className="space-y-3">
        {displayItems.map((act) => (
          <div key={act.id} className="flex items-center gap-3">
            <span className="text-xl p-1 bg-slate-50 border border-slate-100 rounded-lg">{act.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">{act.title}</div>
              <div className="text-[11px] text-slate-500 truncate">{act.description}</div>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
              {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
