'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function SuspendedAccountPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-lg p-8 border border-rose-900/60 shadow-2xl text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto mb-4 text-rose-400">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <Badge variant="rose" size="sm">ACCOUNT ACCESS PAUSED</Badge>
        <h1 className="text-2xl font-black text-slate-100 mt-3">
          Account Temporarily Suspended
        </h1>

        <p className="text-xs text-slate-400 mt-3 leading-relaxed">
          Access to this BHAN MINDMATRIX account is currently paused following an administrative status update or guardian consent withdrawal.
        </p>

        <div className="mt-5 p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 text-left leading-relaxed">
          Please ask your parent, guardian, educator, or platform administrator to review account permissions before signing in again.
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          {user && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="flex-1 gap-2"
              onClick={logout}
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          )}
          <Link href="/login" className="flex-1">
            <Button type="button" variant="synapse" size="md" className="w-full gap-2">
              <ArrowLeft className="w-4 h-4" /> Return to Sign In
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
