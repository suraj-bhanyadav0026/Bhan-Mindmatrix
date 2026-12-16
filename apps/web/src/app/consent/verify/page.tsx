'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

function ConsentVerifyContent() {
  const searchParams = useSearchParams();
  const queryToken = searchParams.get('token') || '';

  const [tokenInput, setTokenInput] = useState(queryToken);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const runVerification = useCallback(async (rawToken: string) => {
    const cleanToken = rawToken.trim();
    if (!cleanToken) {
      setStatus('error');
      setMessage('Verification token is required.');
      return;
    }

    setStatus('verifying');
    setMessage(null);
    const res = await api.get(`/auth/consent/verify/${encodeURIComponent(cleanToken)}`);
    if (!res.success) {
      setStatus('error');
      setMessage(res.error?.message || 'Consent verification token is invalid, expired, or already used.');
      return;
    }

    setStatus('verified');
    setMessage((res as any).message || 'Guardian consent verified successfully. Student account activated.');
  }, []);

  useEffect(() => {
    if (queryToken) {
      setTokenInput(queryToken);
      runVerification(queryToken);
    }
  }, [queryToken, runVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(tokenInput);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-md p-8 border border-slate-800 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mx-auto mb-4 text-cyan-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <Badge variant="cyan" size="sm">BHAN MINDMATRIX • GUARDIAN CONSENT</Badge>
          <h1 className="text-2xl font-black text-slate-100 mt-3">
            Verify Guardian Consent
          </h1>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Confirm parental authorization under COPPA / DPDP safeguards to activate the student learning account.
          </p>
        </div>

        {status === 'verified' && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Account Activated</span>
            </div>
            <p>{message}</p>
          </div>
        )}

        {status === 'error' && message && (
          <div className="mb-5 p-4 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {status !== 'verified' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="consent-token-input"
              type="text"
              label="Guardian Verification Token"
              placeholder="Paste verification token"
              value={tokenInput}
              onChange={e => setTokenInput(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="synapse"
              size="lg"
              isLoading={status === 'verifying'}
              className="w-full"
            >
              {status === 'verifying' ? 'Verifying Consent...' : 'Approve & Activate Account'}
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Proceed to Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function ConsentVerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-void" />}>
      <ConsentVerifyContent />
    </Suspense>
  );
}
