'use client';

import React from 'react';
import {
  Lock,
  ShieldCheck,
  AlertTriangle,
  Clock,
  UserX,
  FileCheck2,
  FileText,
  Scale
} from 'lucide-react';

export interface ComplianceOverviewData {
  consentSummary: {
    total: number;
    granted: number;
    pending: number;
    revoked: number;
  };
  frameworkDistribution: Array<{ _id: string; count: number }>;
  verificationMethodDistribution: Array<{ _id: string; count: number }>;
  studentConsentAudit: {
    totalStudents: number;
    active: number;
    pendingConsent: number;
    suspended: number;
  };
  recentRevocations: Array<{
    _id?: string;
    studentId: string;
    guardianEmail: string;
    revokedAt: string;
    termsVersion: string;
    consentType?: string;
  }>;
  statutoryFrameworks?: string[];
}

export interface ComplianceOversightSectionProps {
  complianceData: ComplianceOverviewData;
}

export const ComplianceOversightSection: React.FC<ComplianceOversightSectionProps> = ({
  complianceData
}) => {
  const {
    consentSummary,
    frameworkDistribution,
    verificationMethodDistribution,
    studentConsentAudit,
    recentRevocations
  } = complianceData;

  const getFrameworkName = (id: string) => {
    switch (id) {
      case 'dpdp_digital':
        return 'DPDP Act 2023 Digital';
      case 'coppa_digital':
        return 'US COPPA Digital';
      case 'gdpr_k':
        return 'GDPR-K European Union';
      case 'school_proxy':
        return 'FERPA / School Official Proxy';
      default:
        return id;
    }
  };

  return (
    <div className="space-y-6">
      {/* Statutory Governance Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Child Protection & Legal Governance
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Scale className="w-3 h-3" />
                Statutory Compliance
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">
              DPDP Act 2023 & COPPA Compliance Oversight
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Real-time auditing of verifiable parental consent, underage student barriers, digital consent tokens, and statutory withdrawal execution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300">
              DPDP Section 9 (India)
            </span>
            <span className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300">
              16 CFR Part 312 (COPPA)
            </span>
          </div>
        </div>
      </div>

      {/* Consent Summary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Records */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Total Consent Records</span>
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white font-mono">
            {consentSummary.total}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            All guardian consent records tracked in MongoDB.
          </p>
        </div>

        {/* Granted Consents */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Verified & Granted</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-emerald-400 font-mono">
            {consentSummary.granted}
          </div>
          <p className="mt-2 text-[11px] text-emerald-400/80 font-medium">
            Active verified digital tokens under statutory rules.
          </p>
        </div>

        {/* Pending Consents */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Pending Guardian Signature</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-amber-400 font-mono">
            {consentSummary.pending}
          </div>
          <p className="mt-2 text-[11px] text-amber-400/80 font-medium">
            Awaiting email link verification from guardian.
          </p>
        </div>

        {/* Revoked Consents */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Revoked & Suspended</span>
            <UserX className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-rose-400 font-mono">
            {consentSummary.revoked}
          </div>
          <p className="mt-2 text-[11px] text-rose-400/80 font-medium">
            Immediate account processing halt upon withdrawal.
          </p>
        </div>
      </div>

      {/* Distribution Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Statutory Framework Distribution */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Consents by Statutory Framework</h3>
          </div>

          <div className="space-y-3">
            {(frameworkDistribution || []).map((f) => (
              <div key={f._id} className="bg-slate-950/60 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-200 block">
                    {getFrameworkName(f._id)}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">ID: {f._id}</span>
                </div>
                <span className="text-lg font-black font-mono text-cyan-400">{f.count}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/60">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Verification Methods
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(verificationMethodDistribution || []).map((m) => (
                <div key={m._id} className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
                  <span className="text-[11px] text-slate-300 capitalize">{m._id.replace(/_/g, ' ')}</span>
                  <span className="font-mono font-bold text-white">{m.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Student Accounts Consent Audit */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Student Account Audit Gating</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Under DPDP Act 2023 Section 9 and US COPPA, underage learners can never access games or emit telemetry without an active, verified guardian consent record.
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-300">Total Registered Learners</span>
                <span className="text-sm font-bold font-mono text-white">
                  {studentConsentAudit.totalStudents}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                <span className="text-xs text-emerald-300">Active & Verified (Full Access)</span>
                <span className="text-sm font-bold font-mono text-emerald-400">
                  {studentConsentAudit.active}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-950/20 rounded-xl border border-amber-500/20">
                <span className="text-xs text-amber-300">Pending Consent (Blocked from Play)</span>
                <span className="text-sm font-bold font-mono text-amber-400">
                  {studentConsentAudit.pendingConsent}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-rose-950/20 rounded-xl border border-rose-500/20">
                <span className="text-xs text-rose-300">Suspended / Revoked (Zero Processing)</span>
                <span className="text-sm font-bold font-mono text-rose-400">
                  {studentConsentAudit.suspended}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/60 text-[11px] text-slate-500 italic">
            Automated guard: Guardian consent withdrawal triggers immediate account suspension and token family revocation.
          </div>
        </div>
      </div>

      {/* Recent Revocations Audit Table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Recent Consent Revocations (Immutable Audit Trail)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical record of guardian-initiated data processing withdrawals.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20">
            {recentRevocations.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Student Profile ID</th>
                <th className="py-2.5 px-3">Guardian Email</th>
                <th className="py-2.5 px-3">Framework</th>
                <th className="py-2.5 px-3">Revocation Timestamp</th>
                <th className="py-2.5 px-3 text-right">Terms Version</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {recentRevocations.length > 0 ? (
                recentRevocations.map((rec, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 font-mono text-[11px]">
                    <td className="py-2.5 px-3 text-slate-400">{String(rec.studentId)}</td>
                    <td className="py-2.5 px-3 text-white font-sans">{rec.guardianEmail}</td>
                    <td className="py-2.5 px-3 text-cyan-400">{rec.consentType || 'dpdp_digital'}</td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {new Date(rec.revokedAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-400">{rec.termsVersion || '1.0.0'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500 text-xs font-sans">
                    No consent revocations recorded on the platform.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
