'use client';

import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Key,
  Clock,
  History,
  FileCheck,
  AlertTriangle
} from 'lucide-react';

export interface AuditLogItem {
  id: string;
  action: string;
  targetResource: string;
  status: string;
  timestamp: string;
}

export interface StudyManagementProps {
  studyId: string;
  protocolNumber: string;
  auditLogs: AuditLogItem[];
}

export const StudyManagementSection: React.FC<StudyManagementProps> = ({
  studyId,
  protocolNumber,
  auditLogs
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-indigo-400" />
          <h1 className="text-xl font-black text-white">Study Governance & Access Audit Trail</h1>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographic key scoping, IRB protocol compliance parameters, and immutable access logging.
        </p>
      </div>

      {/* Protocol & Key Scoping Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <FileCheck className="w-4 h-4 text-indigo-400" />
            <span>IRB Protocol Status</span>
          </div>
          <span className="text-lg font-bold text-white block">{protocolNumber}</span>
          <span className="text-[11px] text-emerald-400 font-semibold block">
            Approved & Active for 2026-2027 Academic Year
          </span>
          <p className="text-[10px] text-slate-500 pt-1">
            Ethics committee oversight for educational data mining on synthetic baseline cohorts.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Key className="w-4 h-4 text-purple-400" />
            <span>Study Pseudonym Key Salt</span>
          </div>
          <span className="text-lg font-mono font-bold text-purple-300 block">HMAC-SHA256 (Scoped)</span>
          <span className="text-[11px] text-slate-300 block">
            Salted with unique study identifier: <span className="font-mono text-indigo-400">{studyId}</span>
          </span>
          <p className="text-[10px] text-slate-500 pt-1">
            Prevents cross-study subject correlation or linkage attacks across external datasets.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Lock className="w-4 h-4 text-teal-400" />
            <span>K-Anonymity Guard Threshold</span>
          </div>
          <span className="text-lg font-mono font-bold text-teal-300 block">Threshold: k &ge; 5</span>
          <span className="text-[11px] text-slate-300 block">
            Automatic query suppression for cohorts below 5 subjects.
          </span>
          <p className="text-[10px] text-slate-500 pt-1">
            Mitigates small-group re-identification and query differencing attacks.
          </p>
        </div>
      </div>

      {/* Access Audit Trail Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Recent Researcher Query & Export Audit Logs
            </h2>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Immutable Audit Trail</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <th className="py-2.5 px-4 font-bold">Action Event</th>
                <th className="py-2.5 px-4 font-bold">Target Resource</th>
                <th className="py-2.5 px-4 font-bold">Execution Status</th>
                <th className="py-2.5 px-4 font-bold text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500">
                    No researcher query audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-200">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-400">
                      {log.targetResource}
                    </td>
                    <td className="py-2.5 px-4">
                      {log.status === 'success' ? (
                        <span className="text-emerald-400 font-semibold text-[11px]">✓ Authorized (Success)</span>
                      ) : (
                        <span className="text-rose-400 font-semibold text-[11px]">✕ Blocked (Security Guard)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-500 text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statutory Disclaimer Notice */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs text-slate-400 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-bold text-slate-300">Compliance & Regulatory Note: </span>
          Technical safeguards (pseudonymization, k-anonymity, query diffing limits) provide robust engineering protections but do not constitute formal legal certification under DPDP Act 2023 or US COPPA. Real-child data ingestion remains strictly locked pending institutional ethics review.
        </p>
      </div>
    </div>
  );
};
