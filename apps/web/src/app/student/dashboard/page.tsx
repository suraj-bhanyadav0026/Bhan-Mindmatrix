'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  SUBJECT_WORLDS,
  WorldSlug,
  IActivityFeedItem,
  ILevelDefinition,
  IStudentProfile
} from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';
import { WorldCard } from '@/components/student/WorldCard';
import { XPBar } from '@/components/student/XPBar';
import { StreakBadge } from '@/components/student/StreakBadge';
import { MissionCard } from '@/components/student/MissionCard';
import { ActivityFeed } from '@/components/student/ActivityFeed';
import { StatsCard } from '@/components/student/StatsCard';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

interface DashboardWorldSummary {
  slug: WorldSlug;
  name: string;
  description: string;
  themeColor: string;
  emoji: string;
  featuredGame: string;
  totalGames: number;
  gamesCompleted: number;
}

interface DashboardMissionItem {
  id: string;
  title: string;
  description: string;
  emoji: string;
  frequency: 'daily' | 'weekly';
  status: 'active' | 'completed' | 'expired';
  progress: number;
  target: number;
  xpReward: number;
}

interface StudentDashboardPayload {
  profile: IStudentProfile;
  avatar: { id: string; name: string; emoji: string };
  levelInfo: ILevelDefinition;
  nextLevelInfo: ILevelDefinition;
  xpProgress: { current: number; next: number; progress: number };
  stats: {
    gamesCompleted: number;
    totalSessions: number;
    worldsExplored: number;
    streakDays: number;
    isActiveToday: boolean;
  };
  worlds: DashboardWorldSummary[];
  activeMissions: DashboardMissionItem[];
  recentActivity: IActivityFeedItem[];
  nonDiagnosticDisclaimer: string;
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await api.get<StudentDashboardPayload>('/student/dashboard');
    if (!res.success || !res.data) {
      setError(res.error?.message || 'Unable to load student command deck data.');
      setIsLoading(false);
      return;
    }
    setData(res.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return <StudentLoadingCard label="Synchronizing your learning command deck..." />;
  }

  if (error || !data) {
    return (
      <StudentErrorCard
        title="Command Deck Unavailable"
        message={error || 'Unable to connect to student analytics.'}
        onRetry={loadDashboard}
      />
    );
  }

  const { profile, avatar, levelInfo, nextLevelInfo, xpProgress, stats, worlds, activeMissions, recentActivity } = data;
  const dailyMissions = activeMissions.filter(m => m.frequency === 'daily').slice(0, 2);
  const worldLookup = new Map(worlds.map(w => [w.slug, w]));

  return (
    <div className="space-y-6">
      {/* Live Non-Diagnostic Notice Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-blue-950 shadow-sm">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Non-Diagnostic Formative Hub: Telemetry reflects your verified gameplay sessions. Metrics support learning reflection, not clinical diagnosis.</span>
        </div>
        <span className="text-[10px] font-black uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md shrink-0">Live</span>
      </div>

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-200 text-xs font-black uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" /> Cognitive Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            Welcome back, {profile.displayName}!
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
            Explore worlds at your own pace, earn experience across completed sessions, and track your problem-solving journey.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 self-start md:self-auto">
          <div className="text-4xl">{avatar?.emoji || '🧑‍🚀'}</div>
          <div>
            <div className="text-xs font-bold text-blue-100">Explorer Status</div>
            <div className="text-sm font-black text-white">{levelInfo.title}</div>
          </div>
        </div>
      </div>

      {/* Core Vitals Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard label="Current XP" value={profile.xpTotal} emoji="✨" colorClass="text-indigo-600" />
        <StatsCard label="Mastery Level" value={`Lvl ${profile.level}`} emoji={levelInfo.badge} colorClass="text-blue-600" />
        <StatsCard label="Sessions Completed" value={stats.gamesCompleted} emoji="🎮" colorClass="text-emerald-600" />
        <StatsCard label="Learning Streak" value={`${stats.streakDays} Days`} emoji="🔥" colorClass="text-orange-600" />
      </div>

      {/* XP Progression & Streak Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <XPBar
            currentXP={profile.xpTotal}
            level={profile.level}
            levelTitle={levelInfo.title}
            levelBadge={levelInfo.badge}
            progressPercent={xpProgress.progress}
            xpToNext={Math.max(nextLevelInfo.xpRequired - profile.xpTotal, 0)}
          />
        </div>
        <div>
          <StreakBadge streakDays={stats.streakDays} isActiveToday={stats.isActiveToday} />
        </div>
      </div>

      {/* Six Subject Worlds Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Educational Worlds</h2>
            <p className="text-xs text-slate-500">Explore multidisciplinary domains across logic, science, and creativity.</p>
          </div>
          <Link
            href="/student/worlds"
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
          >
            <span>View All Worlds</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(SUBJECT_WORLDS).map((world) => {
            const wSummary = worldLookup.get(world.slug);
            return (
              <WorldCard
                key={world.slug}
                slug={world.slug}
                name={world.name}
                description={world.description}
                themeColor={world.themeColor}
                emoji={wSummary?.emoji || '🌟'}
                gamesCompleted={wSummary?.gamesCompleted ?? 0}
                totalGames={world.totalGames}
                featuredGame={wSummary?.featuredGame}
              />
            );
          })}
        </div>
      </div>

      {/* Missions & Live Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-black text-slate-900 tracking-tight">Active Daily Missions</h3>
            <Link href="/student/missions" className="text-xs font-bold text-blue-600 hover:underline">
              Mission Center
            </Link>
          </div>
          {dailyMissions.length === 0 ? (
            <div className="p-6 text-center text-slate-400 bg-white border border-slate-200 rounded-2xl text-xs">
              No active daily missions assigned right now. Complete a challenge to track progress!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dailyMissions.map((m) => (
                <MissionCard
                  key={m.id}
                  title={m.title}
                  description={m.description}
                  emoji={m.emoji}
                  progress={m.progress}
                  target={m.target}
                  xpReward={m.xpReward}
                  status={m.status}
                  frequency={m.frequency}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <ActivityFeed activities={recentActivity} />
        </div>
      </div>
    </div>
  );
}
