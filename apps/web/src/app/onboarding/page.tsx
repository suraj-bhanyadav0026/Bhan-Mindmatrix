'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { AVATAR_CATALOGUE, SUBJECT_WORLDS, WorldSlug } from '@bhan-mindmatrix/shared';

const STARTER_AVATARS = AVATAR_CATALOGUE.filter(avatar => avatar.unlockCondition === 'free');
const AVATAR_STYLES: Record<string, string> = {
  'astronaut-cyan': 'bg-cyan-500/20 border-cyan-500',
  'astro-violet': 'bg-indigo-500/20 border-indigo-500',
  'fox-amber': 'bg-amber-500/20 border-amber-500',
  'owl-purple': 'bg-purple-500/20 border-purple-500',
  'sprout-green': 'bg-emerald-500/20 border-emerald-500',
  'robot-blue': 'bg-sky-500/20 border-sky-500'
};

export default function StudentOnboardingPage() {
  const router = useRouter();
  const { user, profile, isLoading, refreshProfile } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedAvatar, setSelectedAvatar] = useState('astronaut-cyan');
  const [selectedWorlds, setSelectedWorlds] = useState<WorldSlug[]>(['math', 'code']);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.status === 'suspended') {
      router.push('/suspended');
      return;
    }
    if (user.role !== 'student') {
      const redirectMap: Record<string, string> = {
        parent: '/parent/dashboard',
        teacher: '/teacher/dashboard',
        researcher: '/researcher/workspace',
        admin: '/admin/deck'
      };
      router.push(redirectMap[user.role] || '/login');
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!profile) return;
    if (profile.avatarId && STARTER_AVATARS.some(a => a.id === profile.avatarId)) {
      setSelectedAvatar(profile.avatarId);
    }
    if (Array.isArray(profile.preferredWorlds) && profile.preferredWorlds.length > 0) {
      setSelectedWorlds(profile.preferredWorlds);
    }
  }, [profile]);

  const toggleWorld = (slug: WorldSlug) => {
    setSaveError(null);
    if (selectedWorlds.includes(slug)) {
      setSelectedWorlds(selectedWorlds.filter(s => s !== slug));
    } else {
      setSelectedWorlds([...selectedWorlds, slug]);
    }
  };

  const handleCompleteOnboarding = async () => {
    if (selectedWorlds.length === 0) {
      setSaveError('Please select at least 1 Subject World before continuing.');
      return;
    }

    setSaveError(null);
    setIsSaving(true);

    const res = await api.put('/auth/onboarding', {
      avatarId: selectedAvatar,
      preferredWorlds: selectedWorlds
    });

    if (!res.success) {
      setSaveError(res.error?.message || 'Unable to save onboarding preferences. Please try again.');
      setIsSaving(false);
      return;
    }

    await refreshProfile();
    setIsSaving(false);

    if (user?.status === 'pending_consent') {
      router.push('/pending-consent');
      return;
    }

    router.push('/student/dashboard');
  };

  if (isLoading || !user || user.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-void">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          <span className="text-xs font-semibold text-slate-400">Loading Explorer Onboarding...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-void">
      <Card variant="glass" className="w-full max-w-2xl p-8 border border-slate-800 shadow-2xl">
        {/* Progress Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
          <div>
            <Badge variant="cyan" size="sm">BHAN MINDMATRIX • EXPLORER ONBOARDING</Badge>
            <h1 className="text-2xl font-black text-slate-100 mt-1">
              {step === 1 && 'Choose Your Explorer Avatar'}
              {step === 2 && 'What Do You Love Learning?'}
              {step === 3 && 'Ready for Adventure!'}
            </h1>
          </div>
          <div className="font-mono text-xs font-bold text-cyan-400 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700">
            Step {step} of 3
          </div>
        </div>

        {saveError && (
          <div className="mb-5 p-3 rounded-xl bg-rose-950/70 border border-rose-700 text-rose-200 text-xs font-medium">
            {saveError}
          </div>
        )}

        {/* STEP 1: Avatar Customization */}
        {step === 1 && (
          <div>
            <p className="text-sm text-slate-300 mb-6">
              Pick your companion avatar for your quests across the 6 Subject Worlds. You can change this anytime!
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              {STARTER_AVATARS.map(av => (
                <button
                  type="button"
                  key={av.id}
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedAvatar === av.id
                      ? `${AVATAR_STYLES[av.id] || 'bg-cyan-500/20 border-cyan-500'} shadow-lg scale-105`
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="text-4xl mb-2">{av.emoji}</span>
                  <span className="text-xs font-bold text-slate-200">{av.name}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <Button variant="synapse" size="lg" onClick={() => setStep(2)}>
                Next: Select Interests →
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: Educational World Interest Selection */}
        {step === 2 && (
          <div>
            <p className="text-sm text-slate-300 mb-4">
              Select 1 or more worlds that sound exciting to you. Your choices are saved to your explorer profile!
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
              {Object.values(SUBJECT_WORLDS).map(world => {
                const isSelected = selectedWorlds.includes(world.slug);
                return (
                  <button
                    type="button"
                    key={world.slug}
                    onClick={() => toggleWorld(world.slug)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all text-left ${
                      isSelected
                        ? 'bg-slate-800 border-cyan-400 shadow-md text-cyan-300'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-bold mb-1">{world.name}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-2">{world.description}</div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between">
              <Button variant="secondary" size="md" onClick={() => setStep(1)}>
                ← Back
              </Button>
              <Button
                variant="synapse"
                size="lg"
                disabled={selectedWorlds.length < 1}
                onClick={() => setStep(3)}
              >
                Next: Confirm Profile →
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Welcome & Launch */}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="text-5xl mb-3">
              {STARTER_AVATARS.find(a => a.id === selectedAvatar)?.emoji || '🚀'}
            </div>
            <h3 className="text-xl font-bold text-slate-100 mb-2">You are Ready to Launch!</h3>
            <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
              Your explorer profile will save your companion avatar and {selectedWorlds.length} starter world interest{selectedWorlds.length === 1 ? '' : 's'}.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="secondary" size="md" disabled={isSaving} onClick={() => setStep(2)}>
                ← Back
              </Button>
              <Button
                variant="emerald"
                size="lg"
                isLoading={isSaving}
                onClick={handleCompleteOnboarding}
              >
                Enter the Command Deck ▶
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
