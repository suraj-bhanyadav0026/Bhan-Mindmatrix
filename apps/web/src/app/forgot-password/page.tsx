'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { KeyRound, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setIsLoading(true);

    const res = await api.post('/auth/forgot-password', { email });
    setIsLoading(false);

    if (!res.success) {
      setError(res.error?.message || 'Unable to process password reset request.');
      return;
    }

    const returnedDevToken = (res as any).devResetToken as string | undefined;
    if (returnedDevToken) {
      setDevResetToken(returnedDevToken);
      setToken(returnedDevToken);
    }

    setStatusMsg(
      (res as any).message ||
      'If an account matches that email address, a 15-minute reset token has been issued.'
    );
    setStep('reset');
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    const res = await api.post('/auth/reset-password', {
      token: token.trim(),
      newPassword
    });
    setIsLoading(false);

    if (!res.success) {
      setError(res.error?.message || 'Password reset failed. Verify the token and try again.');
      return;
    }

    setStep('done');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-md p-8 border border-slate-800 shadow-2xl">
        <div className="text-center mb-6">
          <Badge variant="cyan" size="sm">ACCOUNT RECOVERY</Badge>
          <h1 className="text-2xl font-black text-slate-100 mt-2">
            Reset Your Password
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Request a 15-minute recovery token and set a new credential.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-950/80 border border-rose-800 text-rose-300 rounded-xl text-xs font-medium">
            {error}
          </div>
        )}

        {statusMsg && step !== 'done' && (
          <div className="mb-4 p-3 bg-cyan-950/60 border border-cyan-800 text-cyan-200 rounded-xl text-xs leading-relaxed space-y-2">
            <div className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
            {devResetToken && (
              <div className="p-2 bg-slate-950/80 rounded-lg border border-cyan-700/50 font-mono text-[11px] break-all text-amber-300">
                Dev Reset Token: {devResetToken}
              </div>
            )}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestReset} className="flex flex-col gap-4">
            <Input
              id="reset-email"
              type="email"
              label="Account Email Address"
              placeholder="explorer@bhanmatrix.edu"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <Button type="submit" variant="synapse" size="lg" isLoading={isLoading}>
              Request Reset Token
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleCompleteReset} className="flex flex-col gap-4">
            <Input
              id="reset-token"
              type="text"
              label="15-Minute Reset Token"
              placeholder="Paste reset token"
              value={token}
              onChange={e => setToken(e.target.value)}
              required
            />
            <Input
              id="new-password"
              type="password"
              label="New Password (min 8 chars)"
              placeholder="••••••••"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="confirm-password"
              type="password"
              label="Confirm New Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="synapse" size="lg" isLoading={isLoading} className="gap-2">
              <KeyRound className="w-4 h-4" /> Update Password
            </Button>
            <button
              type="button"
              onClick={() => {
                setStep('request');
                setError(null);
              }}
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Use a different email address
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Your password has been updated and prior active refresh sessions have been revoked.
            </p>
            <Link href="/login" className="block">
              <Button type="button" variant="synapse" size="lg" className="w-full">
                Sign In with New Password
              </Button>
            </Link>
          </div>
        )}

        <div className="text-center text-xs text-slate-400 mt-6 pt-4 border-t border-slate-800">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-cyan-400 font-bold hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}
