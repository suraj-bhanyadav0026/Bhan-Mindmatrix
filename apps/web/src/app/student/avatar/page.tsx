'use client';

import React, { useState, useEffect } from 'react';
import { AVATAR_CATALOGUE, IAvatar, IStudentProfile } from '@bhan-mindmatrix/shared';
import { AvatarSelector } from '@/components/student/AvatarSelector';
import { StudentErrorCard, StudentLoadingCard } from '@/components/student/StudentStateNotice';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { UserCircle2, CheckCircle2, Save, AlertTriangle } from 'lucide-react';

export default function StudentAvatarPage() {
  const { profile, isLoading, refreshProfile } = useAuth();
  const [selectedAvatar, setSelectedAvatar] = useState<IAvatar>(AVATAR_CATALOGUE[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.avatarId) {
      const matched = AVATAR_CATALOGUE.find(a => a.id === profile.avatarId);
      if (matched) setSelectedAvatar(matched);
    }
  }, [profile?.avatarId]);

  if (isLoading && !profile) {
    return <StudentLoadingCard label="Loading explorer companion roster..." />;
  }

  if (!profile) {
    return (
      <StudentErrorCard
        message="Unable to load your student profile for companion customization."
        onRetry={refreshProfile}
      />
    );
  }

  const studentLevel = profile.level || 1;

  const handleSave = async () => {
    setError(null);
    setSavedSuccess(false);
    setIsSaving(true);

    const res = await api.put<IStudentProfile>('/student/profile/avatar', {
      avatarId: selectedAvatar.id
    });
    setIsSaving(false);

    if (!res.success || !res.data) {
      setError(res.error?.message || 'Failed to save companion selection.');
      return;
    }

    await refreshProfile();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-2">
          <UserCircle2 className="w-4 h-4" /> Companion Customizer
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Select Your Explorer Avatar
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mt-1 leading-relaxed">
          Your companion accompanies you across every cognitive challenge. Unlock advanced avatars by leveling up through verified game attempts.
        </p>
      </div>

      {/* Preview Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="text-6xl p-4 bg-white rounded-3xl border border-blue-100 shadow-md">
            {selectedAvatar.emoji}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-100 px-2.5 py-0.5 rounded-md inline-block mb-1">
              Selected Companion
            </div>
            <h2 className="text-xl font-black text-slate-900">{selectedAvatar.name}</h2>
            <p className="text-xs text-slate-500 capitalize">Category: {selectedAvatar.category}</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-2xl font-bold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save Companion'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-100 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedSuccess && (
        <div className="p-3 bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Avatar selection saved to your verified explorer profile!</span>
        </div>
      )}

      {/* Roster Grid */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">
          Avatar Roster (Explorer Level {studentLevel})
        </h3>
        <AvatarSelector
          selectedAvatarId={selectedAvatar.id}
          studentLevel={studentLevel}
          onSelect={(avatar) => setSelectedAvatar(avatar)}
        />
      </div>
    </div>
  );
}
