'use client';

import React from 'react';
import { 
  Clock, 
  Calendar, 
  Sun, 
  Sunset, 
  Moon, 
  ShieldCheck, 
  Info,
  CheckCircle2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface HealthyUsageSectionProps {
  activityData: any;
  loading: boolean;
}

export const HealthyUsageSection: React.FC<HealthyUsageSectionProps> = ({
  activityData,
  loading
}) => {
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900/60 rounded-2xl border border-slate-800" />
        <div className="h-64 bg-slate-900/40 rounded-2xl border border-slate-800" />
      </div>
    );
  }

  const summary = activityData?.summary || {
    totalSessions: 0,
    completedSessions: 0,
    averageDailyMinutes: 0,
    averageSessionDurationMinutes: 0,
    activeDaysCount14d: 0
  };

  const dailyBreakdown = activityData?.dailyBreakdown || [];
  const timeOfDay = activityData?.timeOfDayDistribution || { morning: 0, afternoon: 0, evening: 0, night: 0 };
  const guidance = activityData?.healthyUsageGuidance;

  // Find max active minutes for bar scaling
  const maxMinutes = Math.max(...dailyBreakdown.map((d: any) => d.activeMinutes), 45);

  return (
    <div className="space-y-8">
      {/* Neutral Educational Framing Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-0.5">Neutral Activity & Healthy Learning Habits</span>
            {guidance || 
              "BHAN MINDMATRIX provides neutral visibility into session engagement to support balanced daily routines alongside offline reading, play, and rest. Screen time patterns must not be interpreted as clinical, behavioral, or psychological diagnoses."}
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card variant="raised" className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Average</div>
          <div className="text-2xl font-black text-cyan-300 mt-1">
            {summary.averageDailyMinutes}m
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">On active days</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Avg Session Length</div>
          <div className="text-2xl font-black text-emerald-300 mt-1">
            {summary.averageSessionDurationMinutes}m
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Focus time per game</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Days (14d)</div>
          <div className="text-2xl font-black text-purple-300 mt-1">
            {summary.activeDaysCount14d}/14
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Days explored</div>
        </Card>

        <Card variant="raised" className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Sessions Completed</div>
          <div className="text-2xl font-black text-amber-300 mt-1">
            {summary.completedSessions}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Finished challenges</div>
        </Card>
      </div>

      {/* 14-Day Activity Bar Distribution */}
      <Card variant="glass" className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              14-Day Active Learning Patterns
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Active minutes spent on educational mini-games per calendar day
            </p>
          </div>
          <Badge variant="cyan" size="sm">Past 2 Weeks</Badge>
        </div>

        {/* Bar visualizer */}
        <div className="h-40 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2 px-1 border-b border-slate-800">
          {dailyBreakdown.map((item: any) => {
            const heightPct = Math.round((item.activeMinutes / maxMinutes) * 100);
            const shortDate = item.date.split('-').slice(1).join('/');

            return (
              <div key={item.date} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                  {item.activeMinutes}m
                </div>
                <div className="w-full bg-slate-800 rounded-t-md h-28 flex items-end">
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      item.activeMinutes > 0
                        ? 'bg-gradient-to-t from-cyan-600 to-indigo-500 hover:brightness-125'
                        : 'bg-transparent'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 font-mono tracking-tighter truncate w-full text-center">
                  {shortDate}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Time of Day Distribution */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="raised" className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Morning (6am - 12pm)</div>
            <div className="text-lg font-black text-amber-300">{timeOfDay.morning} Sessions</div>
            <div className="text-[10px] text-slate-400">Pre-school exploration</div>
          </div>
        </Card>

        <Card variant="raised" className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Sunset className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Afternoon (12pm - 5pm)</div>
            <div className="text-lg font-black text-cyan-300">{timeOfDay.afternoon} Sessions</div>
            <div className="text-[10px] text-slate-400">After-school learning</div>
          </div>
        </Card>

        <Card variant="raised" className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Evening (5pm - 9pm)</div>
            <div className="text-lg font-black text-indigo-300">{timeOfDay.evening} Sessions</div>
            <div className="text-[10px] text-slate-400">Homework & wind-down</div>
          </div>
        </Card>
      </div>
    </div>
  );
};
