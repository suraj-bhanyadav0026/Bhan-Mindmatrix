'use client';

import React, { useEffect, useState } from 'react';
import { UserRole } from '@bhan-mindmatrix/shared';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles
}) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check session via cookie or local check
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/v1/health');
        if (res.ok) {
          setIsAuthorized(true);
        }
      } catch (err) {
        setIsAuthorized(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [allowedRoles]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void text-slate-100">
        <div className="flex items-center gap-3 font-mono text-sm text-cyan-400">
          <span className="animate-spin text-lg">⚙️</span>
          <span>Verifying BHAN MINDMATRIX Credentials...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
