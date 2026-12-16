'use client';

import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Ban,
  RotateCcw,
  Clock,
  UserCheck
} from 'lucide-react';
import { api } from '@/lib/api';

export interface AdminUserRecord {
  _id: string;
  email: string;
  role: 'student' | 'parent' | 'teacher' | 'researcher' | 'admin';
  status: 'active' | 'pending_consent' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

export interface UserManagementSectionProps {
  users: AdminUserRecord[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
  onPageChange: (newPage: number) => void;
  onFilterChange: (role?: string, status?: string) => void;
  onUserStatusUpdated: () => void;
  currentAdminId?: string;
}

export const UserManagementSection: React.FC<UserManagementSectionProps> = ({
  users,
  pagination,
  onPageChange,
  onFilterChange,
  onUserStatusUpdated,
  currentAdminId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Action state
  const [targetUser, setTargetUser] = useState<AdminUserRecord | null>(null);
  const [actionType, setActionType] = useState<'suspend' | 'activate' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleApplyFilters = (newRole: string, newStatus: string) => {
    setRoleFilter(newRole);
    setStatusFilter(newStatus);
    onFilterChange(newRole === 'all' ? undefined : newRole, newStatus === 'all' ? undefined : newStatus);
  };

  const filteredUsers = users.filter(u => {
    if (!searchTerm) return true;
    return u.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const openActionModal = (user: AdminUserRecord, type: 'suspend' | 'activate') => {
    setTargetUser(user);
    setActionType(type);
    setActionReason(type === 'suspend' ? 'Administrative security policy compliance' : 'Administrative reactivation upon verification');
    setActionError(null);
    setActionSuccess(null);
  };

  const closeActionModal = () => {
    setTargetUser(null);
    setActionType(null);
    setActionReason('');
    setActionError(null);
  };

  const handleConfirmStatusChange = async () => {
    if (!targetUser || !actionType) return;
    setIsSubmitting(true);
    setActionError(null);

    const newStatus = actionType === 'suspend' ? 'suspended' : 'active';

    const res = await api.put(`/admin/users/${targetUser._id}/status`, {
      status: newStatus,
      reason: actionReason
    });

    setIsSubmitting(false);

    if (res.success) {
      setActionSuccess(`User status for ${targetUser.email} successfully updated to '${newStatus}'.`);
      setTimeout(() => {
        closeActionModal();
        onUserStatusUpdated();
      }, 1200);
    } else {
      setActionError(res.error?.message || 'Failed to update user status.');
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'student':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">Student</span>;
      case 'parent':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/20">Parent</span>;
      case 'teacher':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Educator</span>;
      case 'researcher':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/20">Researcher</span>;
      case 'admin':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/20">Admin</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">{role}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Active
          </span>
        );
      case 'pending_consent':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3 text-amber-400" />
            Pending Consent
          </span>
        );
      case 'suspended':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/20">
            <Ban className="w-3 h-3 text-rose-400" />
            Suspended
          </span>
        );
      default:
        return <span className="text-[10px] text-slate-400 font-mono">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Notifications */}
      {actionSuccess && (
        <div className="bg-emerald-950/60 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Directory Header & Filters Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-rose-400" />
              <h2 className="text-lg font-bold text-white">Platform User Directory</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Role-based account governance, authentication status inspection, and policy enforcement across all 5 user tiers.
            </p>
          </div>

          <div className="text-xs font-mono font-semibold text-slate-400">
            Total Records: <span className="text-white font-bold">{pagination.total}</span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          {/* Email Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search user email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
            />
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => handleApplyFilters(e.target.value, statusFilter)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="all">All Roles (5 Tiers)</option>
              <option value="student">Students</option>
              <option value="parent">Parents / Guardians</option>
              <option value="teacher">Educators</option>
              <option value="researcher">Researchers</option>
              <option value="admin">Administrators</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => handleApplyFilters(roleFilter, e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="pending_consent">Pending Consent Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User Account</th>
                <th className="py-3 px-4">Role Tier</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4">Registered Date</th>
                <th className="py-3 px-4 text-right">Governance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const isCurrentAdmin = currentAdminId && currentAdminId === u._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-white font-mono text-xs">{u.email}</span>
                          <span className="text-[10px] text-slate-500 font-mono">ID: {u._id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">{getRoleBadge(u.role)}</td>
                      <td className="py-3 px-4">{getStatusBadge(u.status)}</td>
                      <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {isCurrentAdmin ? (
                          <span className="text-[10px] text-slate-500 italic">Self (Protected)</span>
                        ) : u.status === 'active' ? (
                          <button
                            onClick={() => openActionModal(u, 'suspend')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
                          >
                            <Ban className="w-3 h-3" />
                            Suspend
                          </button>
                        ) : u.status === 'suspended' ? (
                          <button
                            onClick={() => openActionModal(u, 'activate')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reactivate
                          </button>
                        ) : (
                          <span className="text-[10px] text-amber-400 font-medium italic">
                            Consent Gated
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                    No users found matching current filter query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="bg-slate-950/60 border-t border-slate-800 px-4 py-3 flex items-center justify-between text-xs text-slate-400">
          <div>
            Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
            <span className="font-bold text-white">{pagination.pages || 1}</span>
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

      {/* Confirmation & Status Action Modal */}
      {targetUser && actionType && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              {actionType === 'suspend' ? (
                <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <Ban className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <UserCheck className="w-5 h-5" />
                </div>
              )}
              <div>
                <h3 className="text-base font-bold text-white">
                  {actionType === 'suspend' ? 'Confirm Account Suspension' : 'Confirm Account Reactivation'}
                </h3>
                <p className="text-xs text-slate-400">Target: {targetUser.email}</p>
              </div>
            </div>

            {/* Statutory Compliance Note */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-rose-400 text-[11px] uppercase tracking-wider">
                {actionType === 'suspend' ? 'Security & Revocation Impact:' : 'Statutory Consent Rule:'}
              </p>
              <p className="text-[11px] leading-relaxed text-slate-400">
                {actionType === 'suspend'
                  ? 'Suspending an account immediately terminates all active JWT access and refresh token sessions and writes an immutable entry to the AuditLog.'
                  : 'Reactivating a student account strictly requires an existing verified guardian consent record under DPDP Act 2023 Section 9 / US COPPA.'}
              </p>
            </div>

            {/* Reason Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Administrative Justification:
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                placeholder="Enter justification recorded in the immutable audit log..."
              />
            </div>

            {actionError && (
              <div className="bg-rose-950/60 border border-rose-800/80 p-3 rounded-xl flex items-start gap-2 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={closeActionModal}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/60 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusChange}
                disabled={isSubmitting}
                className={`px-4 py-2 text-xs font-bold rounded-xl text-white transition-all ${
                  actionType === 'suspend'
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/20'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20'
                } disabled:opacity-50`}
              >
                {isSubmitting ? 'Processing...' : actionType === 'suspend' ? 'Suspend Account' : 'Reactivate Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
