'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeRole, setActiveRole] = useState<'student' | 'parent' | 'teacher' | 'researcher' | 'admin'>('student');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-md p-8 border border-slate-800 shadow-2xl">
        <div className="text-center mb-6">
          <Badge variant="cyan" size="sm">BHAN MINDMATRIX SECURE GATEWAY</Badge>
          <h1 className="text-2xl font-black text-slate-100 mt-2">Sign in to your Account</h1>
          <p className="text-xs text-slate-400 mt-1">Explore. Think. Discover. Grow.</p>
        </div>

        {/* Role Tab Selector */}
        <div className="flex bg-slate-950 p-1 rounded-xl mb-6 border border-slate-800 overflow-x-auto">
          {(['student', 'parent', 'teacher', 'researcher', 'admin'] as const).map(role => (
            <button
              key={role}
              type="button"
              onClick={() => setActiveRole(role)}
              className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg capitalize transition-all ${
                activeRole === role
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-950/80 border border-rose-800 text-rose-300 rounded-xl text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <Input
            id="email"
            type="email"
            label="Email Address"
            placeholder="explorer@bhanmatrix.edu"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <div className="flex justify-between items-center text-xs text-slate-400 mt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded bg-slate-950 border-slate-800" />
              <span>Remember me</span>
            </label>
            <Link href="/forgot-password" className="text-cyan-400 hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" variant="synapse" size="lg" isLoading={isLoading} className="mt-2">
            Sign In as {activeRole.toUpperCase()}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-6 pt-4 border-t border-slate-800">
          New explorer?{' '}
          <Link href="/register" className="text-cyan-400 font-bold hover:underline">
            Register for free
          </Link>
        </div>
      </Card>
    </div>
  );
}
