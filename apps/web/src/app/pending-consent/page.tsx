'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, ShieldCheck, LogOut, ArrowLeft, Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function PendingConsentPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const [studentEmail, setStudentEmail] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendResult, setSendResult] = useState<{
    message: string;
    emailDispatched?: boolean;
    devVerificationPath?: string;
    devVerificationToken?: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role === 'student') {
      router.push('/student/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (user?.email) {
      setStudentEmail(user.email);
    }
  }, [user]);

  const handleRequestConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSendResult(null);
    setIsSending(true);

    const res = await api.post('/auth/consent/request', {
      studentEmail: (user?.email || studentEmail).trim(),
      ...(guardianEmail.trim() && { guardianEmail: guardianEmail.trim() })
    });

    setIsSending(false);
    if (!res.success) {
      setSendError(res.error?.message || 'Unable to process guardian consent verification request.');
      return;
    }

    const payload = res as any;
    setSendResult({
      message: payload.message || 'Consent verification request processed.',
      emailDispatched: payload.emailDispatched,
      devVerificationPath: payload.devVerificationPath,
      devVerificationToken: payload.devVerificationToken
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-lg p-8 border border-slate-800 shadow-2xl">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400">
            <Clock className="w-7 h-7" />
          </div>

          <Badge variant="amber" size="sm">BHAN MINDMATRIX • GUARDIAN VERIFICATION PENDING</Badge>
          <h1 className="text-2xl font-black text-slate-100 mt-3">
            Waiting for Parent / Guardian Approval
          </h1>

          <p className="text-xs text-slate-400 mt-3 leading-relaxed">
            Under COPPA and DPDP child privacy protections, accounts registered by learners under age 16 require guardian consent before starting gameplay sessions.
          </p>

          {user?.email && (
            <div className="mt-4 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
              Signed in account: <span className="font-bold text-slate-100">{user.email}</span>
            </div>
          )}
        </div>

        <div className="mt-5 p-4 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-left space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-bold text-cyan-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Issue or Resend Guardian Verification Link</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Generate a fresh 72-hour guardian verification token below or open the parent verification portal directly.
          </p>

          <form onSubmit={handleRequestConsent} className="space-y-3 pt-2">
            {!user?.email && (
              <Input
                id="consent-student-email"
                type="email"
                label="Student Account Email"
                placeholder="explorer@univ.edu"
                value={studentEmail}
                onChange={e => setStudentEmail(e.target.value)}
                required
              />
            )}
            <Input
              id="consent-guardian-email"
              type="email"
              label="Parent / Guardian Email (optional if already on file)"
              placeholder="parent@example.com"
              value={guardianEmail}
              onChange={e => setGuardianEmail(e.target.value)}
            />
            <Button
              type="submit"
              variant="synapse"
              size="md"
              isLoading={isSending}
              className="w-full gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Request Verification Link
            </Button>
          </form>

          {sendError && (
            <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 text-xs">
              {sendError}
            </div>
          )}

          {sendResult && (
            <div className="p-3 rounded-lg bg-slate-950/80 border border-cyan-700/40 text-xs text-cyan-200 space-y-2">
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{sendResult.message}</span>
              </div>
              {sendResult.devVerificationPath && (
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-amber-300 break-all">
                    Dev Token: {sendResult.devVerificationToken}
                  </div>
                  <Link
                    href={sendResult.devVerificationPath}
                    className="inline-block text-xs font-bold text-cyan-300 hover:underline"
                  >
                    Open Consent Verification Page →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Link href="/consent/verify" className="flex-1">
            <Button type="button" variant="secondary" size="md" className="w-full">
              Verify with Token
            </Button>
          </Link>
          {user ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="flex-1 gap-2"
              onClick={logout}
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          ) : (
            <Link href="/login" className="flex-1">
              <Button type="button" variant="synapse" size="md" className="w-full gap-2">
                <ArrowLeft className="w-4 h-4" /> Return to Sign In
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
