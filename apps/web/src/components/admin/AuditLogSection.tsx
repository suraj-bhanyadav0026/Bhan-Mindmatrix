'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  Terminal,
  ShieldCheck
} from 'lucide-react';

export interface AuditLogEntry {
  _id: string;
  actorId?: string;
  actorRole?: string;
  action: string;
  targetResource: string;
  resourceId?: string;
  ipAddress: string;
  userAgent?: string;
  status: 'success' | 'failure' | 'blocked';
  details?: Record<string, any>;
  timestamp: string;
}

export interface AuditLogSectionProps {
  logs: AuditLogEntry[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  onPageChange: (newPage: number) => void;
  onFilterChange: (action?: string, actorRole?: string, status?: string) => void;
}

export const AuditLogSection: React.FC<AuditLogSectionProps> = ({
  logs,
  pagination,
  onPageChange,
  onFilterChange
}) => {
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [actionSearch, setActionSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleApplyFilter = (newAction: string, newRole: string, newStatus: string) => {
    setActionSearch(newAction);
    setRoleFilter(newRole);
    setStatusFilter(newStatus);
    onFilterChange(
      newAction.trim() ? newAction.trim() : undefined,
      newRole === 'all' ? undefined : newRole,
      newStatus === 'all' ? undefined : newStatus
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Success
          </span>
        );
      case 'blocked':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/20 animate-pulse">
            <XCircle className="w-3 h-3 text-rose-400" />
            Blocked
          </span>
        );
      case 'failure':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            Failure
          </span>
        );
      default:
        return <span className="text-[10px] font-mono text-slate-400">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <h2 className="text-lg font-bold text-white">Immutable Security Audit Trail</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Append-only security log recording authentication events, token alerts, administrative interventions, and blocked RBAC access attempts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Append-Only Ledger</span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter by action name..."
              value={actionSearch}
              onChange={(e) => handleApplyFilter(e.target.value, roleFilter, statusFilter)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => handleApplyFilter(actionSearch, e.target.value, statusFilter)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="all">All Actor Roles</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="researcher">Researcher</option>
              <option value="parent">Parent</option>
              <option value="student">Student</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => handleApplyFilter(actionSearch, roleFilter, e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="all">All Event Statuses</option>
              <option value="success">Success Only</option>
              <option value="blocked">Blocked Security Violations</option>
              <option value="failure">Failures</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 w-10"></th>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Action Event</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {logs.length > 0 ? (
                logs.map((log) => {
                  const isExpanded = expandedLogId === log._id;
                  const isBlocked = log.status === 'blocked';
                  return (
                    <React.Fragment key={log._id}>
                      <tr
                        onClick={() => toggleExpand(log._id)}
                        className={`cursor-pointer transition-colors ${
                          isBlocked
                            ? 'bg-rose-950/20 hover:bg-rose-950/30'
                            : 'hover:bg-slate-800/30'
                        }`}
                      >
                        <td className="py-3 px-4 text-slate-500">
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-mono text-xs font-bold ${
                              isBlocked
                                ? 'text-rose-400'
                                : log.action.startsWith('ADMIN')
                                ? 'text-cyan-400'
                                : 'text-slate-200'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-semibold text-slate-400 capitalize">
                              {log.actorRole || 'System'}
                            </span>
                            {log.actorId && (
                              <span className="text-[9px] font-mono text-slate-500">
                                {String(log.actorId).substring(0, 10)}...
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300 max-w-xs truncate">
                          {log.targetResource}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                          {log.ipAddress}
                        </td>
                        <td className="py-3 px-4 text-right">{getStatusBadge(log.status)}</td>
                      </tr>

                      {/* Expandable JSON Details Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-950/80 border-b border-slate-800">
                          <td colSpan={7} className="p-4 pl-12">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                                <span>Event Parameter Ledger (ID: {log._id})</span>
                              </div>
                              <pre className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-[11px] font-mono text-slate-300 overflow-x-auto">
                                {JSON.stringify(
                                  {
                                    eventId: log._id,
                                    actorId: log.actorId,
                                    actorRole: log.actorRole,
                                    action: log.action,
                                    targetResource: log.targetResource,
                                    ipAddress: log.ipAddress,
                                    userAgent: log.userAgent,
                                    status: log.status,
                                    details: log.details || {}
                                  },
                                  null,
                                  2
                                )}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                    No security audit logs found matching query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="bg-slate-950/60 border-t border-slate-800 px-4 py-3 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing page <span className="font-bold text-white">{pagination.page}</span> of{' '}
            <span className="font-bold text-white">{pagination.pages || 1}</span> (
            <span className="font-bold text-white">{pagination.total}</span> total events)
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
              className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
