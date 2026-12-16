'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Gamepad2, 
  Flame, 
  Compass, 
  Clock, 
  Sparkles, 
  Star, 
  CheckCircle2, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface ParentOverviewSectionProps {
  overviewData: any;
  loading: boolean;
}

export const ParentOverviewSection: React.FC<ParentOverviewSectionProps> = ({
  overviewData,
  loading
}) => {
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-slate-900/60 rounded-2xl border border-slate-800" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-slate-900/40 rounded-xl border border-slate-800/60" />
          ))}
        </div>
      </div>
    );
  }

  const profile = overviewData?.profile || {
    displayName: 'Learner Explorer',
    gradeLevel: 7,
    level: 1,
    xpTotal: 0,
    streakDays: 1
  };

  const summary = overviewData?.summary || {
    totalSessionsCompleted: 0,
    distinctChallengesCompleted: 0,
    totalAttempts: 0,
    currentStreakDays: 1,
    currentLevel: 1
  };

  const recentActivities = overviewData?.recentActivities || [];
  const recentAchievements = overviewData?.recentAchievements || [];

  return (
    <div className="space-y-8">
      {/* Synthetic Demonstration Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between text-xs text-amber-300">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Demonstration Mode:</strong> Displaying calibrated educational telemetry and formative observation metrics.
          </span>
        </div>
        <span className="font-mono text-[10px] bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
          Synthetic Telemetry
        </span>
      </div>

      {/* Child Profile Header Card */}
      <Card variant="glass" className="p-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-3xl shadow-xl shadow-cyan-950/60 border border-cyan-400/40">
              🧑‍🚀
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  {profile.displayName}
                </h2>
                <Badge variant="cyan" size="sm">
                  Grade {profile.gradeLevel || 7}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Level {profile.level} Explorer • Total Experience: {profile.xpTotal} XP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-2 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-xs font-bold text-white">{profile.streakDays} Days</div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Learning Streak</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Metric Stat Boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card variant="raised" className="p-4">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider">Games Mastered</span>
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white">{summary.totalSessionsCompleted}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Voluntary & Assigned</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider">Distinct Challenges</span>
            <Compass className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{summary.distinctChallengesCompleted}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Unique Prompts Solved</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider">Total Attempts</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">{summary.totalAttempts}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Iterative Trials Logged</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider">Milestones</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{recentAchievements.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Badges Unlocked</div>
        </Card>
      </div>

      {/* Grid: Recent Activities & Recent Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Learning Activities (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Recent Learning Activities
            </h3>
            <span className="text-xs text-slate-400">Past 10 Sessions</span>
          </div>

          {recentActivities.length === 0 ? (
            <Card variant="outlined" className="p-8 text-center">
              <p className="text-slate-400 text-sm">No recent gameplay activities recorded yet.</p>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {recentActivities.map((act: any) => {
                const dateStr = act.completedAt ? new Date(act.completedAt).toLocaleDateString() : 'Recent';
                const isVoluntary = act.sessionType === 'voluntary';

                return (
                  <Card key={act.id} variant="raised" className="p-3.5 hover:border-slate-700 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-lg">
                          {act.world === 'math' ? '📐' : act.world === 'science' ? '🧪' : act.world === 'code' ? '💻' : '🌍'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{act.gameName}</span>
                            <Badge variant={isVoluntary ? 'emerald' : 'slate'} size="sm">
                              {isVoluntary ? 'Voluntary' : 'Assigned'}
                            </Badge>
                            {act.enjoymentRating && (
                              <span className="text-xs text-amber-400 font-bold flex items-center gap-0.5">
                                <Star className="w-3 h-3 fill-amber-400" />
                                {act.enjoymentRating}/5
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="capitalize">{act.world} Universe</span>
                            <span>•</span>
                            <span>Tier {act.endingTier || act.startingTier}</span>
                            <span>•</span>
                            <span>{Math.round((act.durationSeconds || 60) / 60)}m active</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-semibold text-slate-300 block">{dateStr}</span>
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                          {act.status}
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Milestones & Badges (1 col) */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Recent Milestones
          </h3>

          {recentAchievements.length === 0 ? (
            <Card variant="outlined" className="p-6 text-center">
              <p className="text-slate-400 text-xs">Milestones unlock as challenges are mastered.</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentAchievements.map((ach: any) => (
                <Card key={ach.id} variant="raised" className="p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl shrink-0">
                    {ach.icon || '🏆'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{ach.name}</h4>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      {ach.description}
                    </p>
                    <span className="text-[10px] text-amber-400 font-semibold mt-1 inline-block">
                      +{ach.xpAwarded} XP Awarded
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
