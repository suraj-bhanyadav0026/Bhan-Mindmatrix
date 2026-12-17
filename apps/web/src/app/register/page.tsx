'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { applyAuthSession } = useAuth();
  const [role, setRole] = useState<'student' | 'parent' | 'teacher' | 'researcher'>('student');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageGroup, setAgeGroup] = useState<'7-9' | '10-12' | '13-15' | '16+'>('10-12');
  const [gradeLevel, setGradeLevel] = useState(7);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isUnderage = ['7-9', '10-12', '13-15'].includes(ageGroup) && role === 'student';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const payload = {
      email,
      password,
      role,
      displayName,
      ageGroup,
      gradeLevel,
      ...(isUnderage && { guardianEmail })
    };

    const res = await api.post('/auth/register', payload);
    setIsLoading(false);

    if (res.success) {
      if (res.data?.consentRequired || res.data?.user?.status === 'pending_consent') {
        if (res.data?.user) {
          applyAuthSession({
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken,
            user: res.data.user,
            profile: res.data.profile ?? null
          });
        }
        router.push('/pending-consent');
      } else if (role === 'student') {
        if (res.data?.user) {
          applyAuthSession({
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken,
            user: res.data.user,
            profile: res.data.profile ?? null
          });
        }
        router.push('/onboarding');
      } else {
        router.push('/login');
      }
    } else {
      setError(res.error?.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-lg p-8 border border-slate-800 shadow-2xl">
        <div className="text-center mb-6">
          <Badge variant="cyan" size="sm">START YOUR LEARNING JOURNEY</Badge>
          <h1 className="text-2xl font-black text-slate-100 mt-2">Join BHAN MINDMATRIX</h1>
          <p className="text-xs text-slate-400 mt-1">Explore. Think. Discover. Grow.</p>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-slate-950 p-1 rounded-xl mb-6 border border-slate-800">
          {(['student', 'parent', 'teacher', 'researcher'] as const).map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg capitalize transition-all ${
                role === r
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-950/80 border border-rose-800 text-rose-300 rounded-xl text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <Input
            id="displayName"
            type="text"
            label="Explorer Screen Name"
            placeholder="Explorer Bhan"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            required
          />

          <Input
            id="email"
            type="email"
            label="Account Email"
            placeholder="explorer@univ.edu"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <Input
            id="password"
            type="password"
            label="Password (min 8 characters)"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {role === 'student' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Age Bracket
                </label>
                <select
                  value={ageGroup}
                  onChange={e => setAgeGroup(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:border-cyan-500 focus:outline-none"
                >
                  <option value="7-9">Ages 7–9 (Primary)</option>
                  <option value="10-12">Ages 10–12 (Middle)</option>
                  <option value="13-15">Ages 13–15 (Junior)</option>
                  <option value="16+">Ages 16+ (Senior)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Grade Level
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={gradeLevel}
                  onChange={e => setGradeLevel(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {isUnderage && (
            <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl">
              <div className="text-xs font-bold text-amber-300 mb-1">
                🛡️ Child Privacy Protection (COPPA &amp; DPDP)
              </div>
              <p className="text-[11px] text-amber-200/80 mb-2">
                For explorers under 16, a verified guardian email is required to activate the account.
              </p>
              <Input
                id="guardianEmail"
                type="email"
                label="Parent / Guardian Email"
                placeholder="parent@home.com"
                value={guardianEmail}
                onChange={e => setGuardianEmail(e.target.value)}
                required={isUnderage}
              />
            </div>
          )}

          <Button type="submit" variant="synapse" size="lg" isLoading={isLoading} className="mt-2">
            Create {role.toUpperCase()} Account
          </Button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-6 pt-4 border-t border-slate-800">
          Already registered?{' '}
          <Link href="/login" className="text-cyan-400 font-bold hover:underline">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
