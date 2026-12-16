'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  User, 
  Lock, 
  FileText, 
  Download, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Bell, 
  Sliders,
  PauseCircle,
  HelpCircle
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';

interface GuardianControlsSectionProps {
  controlsData: any;
  loading: boolean;
  studentId: string;
}

export const GuardianControlsSection: React.FC<GuardianControlsSectionProps> = ({
  controlsData,
  loading,
  studentId
}) => {
  const [screenTimeGoal, setScreenTimeGoal] = useState<number>(45);
  const [enableFeedback, setEnableFeedback] = useState<boolean>(true);
  const [weeklyDigest, setWeeklyDigest] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-slate-900/60 rounded-2xl border border-slate-800" />
        <div className="h-64 bg-slate-900/40 rounded-2xl border border-slate-800" />
      </div>
    );
  }

  const accountInfo = controlsData?.accountInfo || {
    username: 'explorer_student',
    maskedEmail: 'ex***@domain.com',
    role: 'student',
    status: 'active',
    accountCreatedAt: new Date().toISOString()
  };

  const consent = controlsData?.consent || {
    status: 'pending',
    consentType: 'dpdp_digital',
    guardianRelationship: 'parent',
    grantedAt: null,
    verificationNotice: 'Demonstration token does not constitute statutory verification of parental consent.'
  };

  const isConsentVerified = consent.status === 'granted' || consent.status === 'verified';

  const handleSavePreferences = async () => {
    try {
      setSaveStatus('saving');
      const res = await api.post(`/parent/child/${studentId}/controls`, {
        screenTimeReminderMinutes: screenTimeGoal,
        enableVoluntaryFeedbackPrompts: enableFeedback,
        enableWeeklyProgressDigest: weeklyDigest
      });
      if (res.success) {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        setSaveStatus('error');
      }
    } catch {
      setSaveStatus('error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Statutory Parental Consent Verification Notice */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-xs text-amber-300 leading-relaxed">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-0.5">Statutory Parental Consent Notice (DPDP Act 2023 & COPPA)</span>
            {consent.verificationNotice ||
              "Demonstration tokens and development records do not constitute legally verified parental consent under the DPDP Act 2023 or US COPPA. Real-child data processing remains strictly disabled until formal third-party verification and institutional fiduciaries are certified."}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Account & Profile Transparency */}
        <Card variant="raised" className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              Linked Student Account
            </h3>
            <Badge variant={accountInfo.status === 'active' ? 'emerald' : 'slate'} size="sm">
              {accountInfo.status}
            </Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Account Username:</span>
              <span className="font-mono text-slate-200">{accountInfo.username}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Registered Email:</span>
              <span className="font-mono text-slate-200">{accountInfo.maskedEmail}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Authorized Role:</span>
              <span className="capitalize font-semibold text-cyan-400">{accountInfo.role}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Linked Guardian Relationship:</span>
              <span className="capitalize font-semibold text-purple-400">{consent.guardianRelationship}</span>
            </div>
          </div>
        </Card>

        {/* Consent Record Status */}
        <Card variant="raised" className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Privacy & Consent Status
            </h3>
            <Badge variant={isConsentVerified ? 'emerald' : 'amber'} size="sm">
              {consent.status}
            </Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Statutory Framework:</span>
              <span className="font-mono text-slate-200 uppercase">{consent.consentType}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Verification Status:</span>
              <span className="font-semibold text-white flex items-center gap-1.5">
                {isConsentVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Guardian Linked
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    Awaiting Verification Token
                  </>
                )}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Verified Timestamp:</span>
              <span className="text-slate-300">
                {consent.grantedAt ? new Date(consent.grantedAt).toLocaleDateString() : 'Demonstration Record'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Available Guardian Settings */}
      <Card variant="glass" className="p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Guardian Controls & Preferences
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Configure learning session preferences and feedback collection for your linked child.
          </p>
        </div>

        <div className="space-y-5">
          {/* Daily Screen Time Reminder Goal */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                Session Focus Reminder
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Gentle on-screen reminder to encourage taking offline breaks and resting eyes.
              </p>
            </div>
            <select
              value={screenTimeGoal}
              onChange={(e) => setScreenTimeGoal(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-cyan-500"
            >
              <option value={30}>30 Minutes</option>
              <option value={45}>45 Minutes (Recommended)</option>
              <option value={60}>60 Minutes</option>
              <option value={0}>Disabled</option>
            </select>
          </div>

          {/* Voluntary Enjoyment Prompts */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-purple-400" />
                Optional End-of-Game Enjoyment Rating
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Allows child to voluntarily tap a 1–5 star rating to express subjective enjoyment. Completely optional.
              </p>
            </div>
            <button
              onClick={() => setEnableFeedback(!enableFeedback)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                enableFeedback ? 'bg-cyan-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  enableFeedback ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Weekly Progress Digest */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                Weekly Learning Digest
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Receive a weekly summary email highlighting newly explored worlds, mastered challenges, and unlocked badges.
              </p>
            </div>
            <button
              onClick={() => setWeeklyDigest(!weeklyDigest)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                weeklyDigest ? 'bg-cyan-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  weeklyDigest ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Save Preferences Button */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div className="text-xs">
            {saveStatus === 'saved' && (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Preferences saved successfully.
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-rose-400 font-semibold">Failed to save settings.</span>
            )}
          </div>

          <button
            onClick={handleSavePreferences}
            disabled={saveStatus === 'saving'}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-cyan-950/50 transition-all disabled:opacity-50"
          >
            {saveStatus === 'saving' ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </Card>

      {/* Account Actions: Export & Pause */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card variant="raised" className="p-4 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-white">Download Learning Summary</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Export a printable JSON/PDF record of formative progress.</p>
          </div>
          <button
            onClick={() => setShowExportModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </Card>

        <Card variant="raised" className="p-4 flex items-center justify-between border-rose-950/40">
          <div>
            <h4 className="text-xs font-bold text-rose-300">Consent Withdrawal / Pause</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Immediately pause child account and suspend data feeds.</p>
          </div>
          <button
            onClick={() => alert('Consent withdrawal initiates immediate account suspension and data disconnection per DPDP Act Section 9.')}
            className="px-3.5 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <PauseCircle className="w-3.5 h-3.5" />
            Pause
          </button>
        </Card>
      </div>

      {/* Export Modal Simulation */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-cyan-400" />
              Download Formative Progress Summary
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              This report compiles formative challenge accuracy, voluntary subject exploration breadth, and unlocked milestones.
              All records are synthetic demonstration data.
            </p>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono text-cyan-300">
              Format: JSON / PDF Compatible Export
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert('Learning summary download simulated (JSON generated).');
                  setShowExportModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
              >
                Download File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
