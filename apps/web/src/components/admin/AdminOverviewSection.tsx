'use client';

import React from 'react';
import {
  Users,
  Server,
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  Cpu,
  BarChart3,
  ShieldCheck,
  TrendingUp,
  Sliders
} from 'lucide-react';

export interface AdminOverviewData {
  users: {
    total: number;
    byRole: Record<string, number>;
    byStatus: Record<string, number>;
  };
  classrooms: {
    total: number;
  };
  sessions: {
    total: number;
    active: number;
    completed: number;
    abandoned: number;
  };
  telemetry: {
    totalAttempts: number;
  };
  systemHealth: {
    status: string;
    databaseConnected: boolean;
    uptimeSeconds: number;
    memoryFootprintBytes: {
      rss: number;
      heapUsed: number;
      heapTotal: number;
    };
  };
  unsupportedMetricsNotice?: string[];
}

export interface TelemetryStatsData {
  attempts: {
    totalLifetime: number;
    last24Hours: number;
    hourlyVelocity: Array<{ _id: string; count: number }>;
    distributionByWorld: Array<{ _id: string; count: number }>;
  };
  microInteractions: {
    totalLifetime: number;
    last24Hours: number;
  };
  adaptiveEngine: {
    totalDecisions: number;
    last24Hours: number;
    actionsDistribution: Array<{ _id: string; count: number }>;
  };
  unsupportedMetricsNotice?: string[];
}

export interface AdminOverviewSectionProps {
  overviewData: AdminOverviewData;
  telemetryData: TelemetryStatsData;
  isDemonstrationData?: boolean;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  overviewData,
  telemetryData,
  isDemonstrationData = false
}) => {
  const { users, classrooms, sessions, telemetry, systemHealth } = overviewData;
  const { attempts, microInteractions, adaptiveEngine } = telemetryData;

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d > 0 ? `${d}d ` : ''}${h}h ${m}m`;
  };

  const formatMB = (bytes: number) => {
    return (bytes / (1024 * 1024)).toFixed(1);
  };

  const maxHourlyAttempts = Math.max(
    1,
    ...(attempts.hourlyVelocity || []).map(b => b.count)
  );

  return (
    <div className="space-y-6">
      {/* Demonstration Banner if applicable */}
      {isDemonstrationData && (
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-amber-200">
              <span className="font-bold uppercase tracking-wider">[Demonstration Fallback Telemetry]</span>{' '}
              Live backend connection is operating with synthetic calibration data. Real empirical telemetry is rendered when connected.
            </p>
          </div>
          <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-2 py-0.5 rounded border border-amber-500/30">
            MOCK_MODE
          </span>
        </div>
      )}

      {/* System Health & Architecture Status Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                System Command Center
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {systemHealth.status === 'healthy' ? 'Operational' : 'Degraded Mode'}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">Platform Ingestion & Governance Vitals</h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Real-time monitoring across all 5 user roles, attempt telemetry streaming velocity, adaptive difficulty balancing, and DPDP/COPPA compliance gates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Database Status */}
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-3">
              <Database className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Database</span>
                <span className="text-xs font-bold text-slate-200">
                  {systemHealth.databaseConnected ? 'MongoDB Connected' : 'Mock/Offline'}
                </span>
              </div>
            </div>

            {/* Server Uptime */}
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-3">
              <Clock className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Uptime</span>
                <span className="text-xs font-bold text-slate-200 font-mono">
                  {formatUptime(systemHealth.uptimeSeconds)}
                </span>
              </div>
            </div>

            {/* Memory Footprint */}
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-3">
              <Cpu className="w-4 h-4 text-purple-400" />
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Heap Memory</span>
                <span className="text-xs font-bold text-slate-200 font-mono">
                  {formatMB(systemHealth.memoryFootprintBytes.heapUsed)} MB
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Registered Accounts</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white font-mono">
            {users.total}
          </div>
          <div className="mt-3 flex flex-wrap gap-1 text-[10px] font-semibold">
            <span className="bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded">
              {users.byRole.student || 0} students
            </span>
            <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
              {users.byRole.parent || 0} parents
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
              {users.byRole.teacher || 0} teachers
            </span>
            <span className="bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded">
              {users.byRole.researcher || 0} research
            </span>
          </div>
        </div>

        {/* Account Status Distribution */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Account Status</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white font-mono">
            {users.byStatus.active || 0}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold">
            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
              {users.byStatus.active || 0} active
            </span>
            <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
              {users.byStatus.pending_consent || 0} pending
            </span>
            <span className="bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded">
              {users.byStatus.suspended || 0} suspended
            </span>
          </div>
        </div>

        {/* Active & Lifetime Sessions */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Game Sessions</span>
            <Activity className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white font-mono">
            {sessions.total}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold">
            <span className="bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              {sessions.active} active
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
              {sessions.completed} completed
            </span>
            <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
              {sessions.abandoned} abandoned
            </span>
          </div>
        </div>

        {/* Attempt Ingestion Lifetime */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Total Attempts Ingested</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white font-mono">
            {telemetry.totalAttempts}
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1">
            <span className="text-emerald-400 font-bold font-mono">
              +{attempts.last24Hours}
            </span>
            <span>attempts in last 24 hours</span>
          </div>
        </div>
      </div>

      {/* Telemetry Ingestion Velocity & Adaptive Intelligence Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 24-Hour Velocity Chart Card */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-bold text-white">24-Hour Attempt Ingestion Velocity</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Hourly throughput of immutable cognitive challenge attempts streaming into the platform.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20">
              {attempts.last24Hours} attempts / 24h
            </span>
          </div>

          {/* Hourly Ingestion Bars */}
          <div className="mt-6 pt-4 border-t border-slate-800/60">
            {attempts.hourlyVelocity && attempts.hourlyVelocity.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-end gap-1.5 h-36 px-2">
                  {attempts.hourlyVelocity.map((bucket, idx) => {
                    const heightPct = Math.round((bucket.count / maxHourlyAttempts) * 100);
                    const hourLabel = bucket._id ? new Date(bucket._id).getHours() : idx;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                        <div
                          style={{ height: `${Math.max(6, heightPct)}%` }}
                          className="w-full bg-gradient-to-t from-rose-500 to-amber-400 rounded-t-sm group-hover:from-rose-400 group-hover:to-amber-300 transition-all cursor-pointer"
                        />
                        <span className="text-[9px] text-slate-500 font-mono">
                          {hourLabel}h
                        </span>
                        {/* Tooltip */}
                        <div className="absolute -top-8 bg-slate-950 text-white text-[10px] font-mono px-2 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                          {bucket.count} attempts
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-mono px-2 pt-2">
                  <span>24 hours ago</span>
                  <span>Present (Hourly Buckets)</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-xs text-slate-500">
                No attempt streams recorded in the last 24 hours.
              </div>
            )}
          </div>

          {/* Subject World Distribution */}
          <div className="mt-6 pt-6 border-t border-slate-800/60">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Ingestion by Subject World
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {(attempts.distributionByWorld || []).map((w) => (
                <div key={w._id} className="bg-slate-950/60 border border-slate-800 px-3 py-2 rounded-xl flex items-center justify-between">
                  <span className="capitalize text-slate-300 font-medium">{w._id}</span>
                  <span className="font-mono text-cyan-400 font-bold">{w.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Adaptive Intelligence Engine Activity */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Adaptive Difficulty Engine</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Autonomous tier adjustments triggered by verified 5-question performance windows (ADAPT-01 / ADAPT-02).
            </p>

            <div className="mt-6 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
              <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                Total Decisions Executed
              </span>
              <div className="text-3xl font-black text-purple-300 font-mono mt-1">
                {adaptiveEngine.totalDecisions}
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                +{adaptiveEngine.last24Hours} in past 24 hours
              </span>
            </div>

            <div className="mt-6 space-y-2.5">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Decision Action Breakdown
              </span>
              {(adaptiveEngine.actionsDistribution || []).map((action) => (
                <div key={action._id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800/60">
                  <span className="capitalize text-slate-400 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      action._id === 'increase' ? 'bg-emerald-400' :
                      action._id === 'decrease' ? 'bg-amber-400' :
                      action._id === 'maintain' ? 'bg-cyan-400' : 'bg-purple-400'
                    }`} />
                    {action._id.replace('_', ' ')}
                  </span>
                  <span className="font-mono font-bold text-white">{action.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Micro-interaction Counter */}
          <div className="mt-6 pt-4 border-t border-slate-800/60 text-xs flex items-center justify-between text-slate-400">
            <span>Micro-Interaction Events:</span>
            <span className="font-mono font-bold text-emerald-400">
              {microInteractions.totalLifetime.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Transparency: Unsupported Metrics Notice */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <Server className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Telemetry Scope & Hardware Transparency
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              In strict accordance with empirical research standards, this console avoids synthetic hardware representations:
            </p>
            <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-0.5 pt-1">
              <li>Host-level multi-node CPU utilization is not reported without third-party APM or OS agent integration.</li>
              <li>Network gateway packet byte-bandwidth is unmetered at the application layer.</li>
              <li>Question-level drop-off funnel steps are not tracked in session models.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
