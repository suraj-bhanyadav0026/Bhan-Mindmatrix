'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DAILY_MISSION_TEMPLATES, WEEKLY_MISSION_TEMPLATES } from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';
import { MissionCard } from '@/components/student/MissionCard';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { Target } from 'lucide-react';

interface MissionViewItem {
  id: string;
  missionTemplateId: string;
  title: string;
  description: string;
  emoji: string;
  frequency: 'daily' | 'weekly';
  status: 'active' | 'completed' | 'expired';
  progress: number;
  target: number;
  xpReward: number;
  expiresAt?: string;
}

const TEMPLATE_BY_ID = new Map(
  [...DAILY_MISSION_TEMPLATES, ...WEEKLY_MISSION_TEMPLATES].map(t => [t.id, t])
);

export default function MissionsPage() {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly'>('daily');
  const [dailyMissions, setDailyMissions] = useState<MissionViewItem[]>([]);
  const [weeklyMissions, setWeeklyMissions] = useState<MissionViewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await api.get<{ daily: MissionViewItem[]; weekly: MissionViewItem[] }>('/student/missions');
    if (!res.success || !res.data) {
      setError(res.error?.message || 'Unable to load mission assignments.');
      setIsLoading(false);
      return;
    }
    setDailyMissions(res.data.daily || []);
    setWeeklyMissions(res.data.weekly || []);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  const list = activeTab === 'daily' ? dailyMissions : weeklyMissions;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600 text-xs font-black uppercase tracking-wider mb-2">
          <Target className="w-4 h-4" /> Mission Center
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Explorer Missions
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mt-1 leading-relaxed">
          Targeted cognitive challenges designed to encourage broad exploration, skill repetition, and consistent daily learning habits.
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          Milestone points track quest completion honors; Explorer XP is credited exclusively from verified gameplay attempts (+50/+25 XP) and session completions (+25 XP).
        </p>

        {/* Tab Toggle */}
        <div className="flex gap-2 mt-6 p-1 bg-slate-100 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'daily'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Daily Missions ({dailyMissions.length})
          </button>
          <button
            onClick={() => setActiveTab('weekly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'weekly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Weekly Campaigns ({weeklyMissions.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <StudentLoadingCard label="Loading active daily & weekly missions..." />
      ) : error ? (
        <StudentErrorCard title="Missions Unavailable" message={error} onRetry={loadMissions} />
      ) : list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-xs text-slate-500">
          No {activeTab} missions are active right now. Complete a game session to initialize fresh challenges.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((m) => {
            const tmpl = TEMPLATE_BY_ID.get(m.missionTemplateId);
            return (
              <MissionCard
                key={m.id}
                title={m.title || tmpl?.title || m.missionTemplateId}
                description={m.description || tmpl?.description || ''}
                emoji={m.emoji || tmpl?.emoji || '🎯'}
                progress={m.progress}
                target={m.target}
                xpReward={m.xpReward || tmpl?.xpReward || 20}
                status={m.status}
                frequency={m.frequency}
                expiresAt={m.expiresAt ? new Date(m.expiresAt) : undefined}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
