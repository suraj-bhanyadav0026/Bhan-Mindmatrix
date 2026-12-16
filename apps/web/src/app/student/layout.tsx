'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Clock, ShieldAlert } from 'lucide-react';
import { AVATAR_CATALOGUE } from '@bhan-mindmatrix/shared';
import { useAuth } from '@/contexts/AuthContext';
import StudentSidebar from '@/components/student/StudentSidebar';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect if not authenticated or not a student
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.push('/login');
    } else if (!isLoading && user && user.role !== 'student') {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, user, router]);

  // Loading state
  if (isLoading) {
    return (
      <div
        className="student-bg flex items-center justify-center"
        role="status"
        aria-label="Loading student dashboard"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="h-10 w-10 text-cyan-500 animate-spin" />
          <p className="text-slate-500 text-sm font-medium">
            Loading your learning space…
          </p>
        </motion.div>
      </div>
    );
  }

  // Not authenticated — render nothing while redirect fires
  if (!user || !isAuthenticated) {
    return null;
  }

  // Pending parental consent
  if (user.status === 'pending_consent') {
    return (
      <div
        className="student-bg flex items-center justify-center p-6"
        role="alert"
        aria-label="Pending parental consent"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="student-card max-w-md w-full p-8 text-center"
        >
          <div className="text-5xl mb-4" role="img" aria-label="Clock icon">
            <Clock className="h-14 w-14 mx-auto text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Almost there! 🎉
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Your account is waiting for a parent or guardian to approve it.
            Ask them to check their email and give the okay — then you&apos;ll be
            ready to start exploring!
          </p>
          <div className="mt-6 p-3 bg-amber-50 rounded-xl border border-amber-200">
            <p className="text-amber-700 text-sm font-medium">
              🕐 Waiting for parent approval
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Suspended account
  if (user.status === 'suspended') {
    return (
      <div
        className="student-bg flex items-center justify-center p-6"
        role="alert"
        aria-label="Account suspended"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="student-card max-w-md w-full p-8 text-center"
        >
          <div className="mb-4">
            <ShieldAlert className="h-14 w-14 mx-auto text-rose-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Account Paused
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Your account has been temporarily paused. Please ask your parent or
            teacher to contact support so we can get you back to exploring!
          </p>
          <div className="mt-6 p-3 bg-rose-50 rounded-xl border border-rose-200">
            <p className="text-rose-700 text-sm font-medium">
              🛑 Account suspended — contact support
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Authenticated student — full layout
  const resolvedAvatarEmoji =
    AVATAR_CATALOGUE.find(a => a.id === profile?.avatarId)?.emoji || '🧑‍🚀';

  return (
    <div className="student-bg flex flex-col md:flex-row min-h-screen">
      {/* Sidebar — left on desktop, bottom nav on mobile */}
      <StudentSidebar
        displayName={profile?.displayName}
        avatarEmoji={resolvedAvatarEmoji}
        xp={profile?.xpTotal}
        level={profile?.level}
      />

      {/* Main content area */}
      <main
        className="flex-1 pb-20 md:pb-0 md:ml-64"
        role="main"
        aria-label="Student main content"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key="student-content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
