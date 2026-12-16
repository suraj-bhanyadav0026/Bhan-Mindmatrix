'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type { IUser, IStudentProfile } from '@bhan-mindmatrix/shared';
import { api } from '@/lib/api';

// ═══ Types ═══

export interface AuthContextType {
  user: IUser | null;
  profile: IStudentProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export interface AuthProviderProps {
  children: ReactNode;
}

// ═══ Context ═══

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// In-memory JWT storage (not localStorage, for security)
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

// ═══ Provider ═══

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<IUser | null>(null);
  const [profile, setProfile] = useState<IStudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user && user.status === 'active';

  // Check current auth session on mount
  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get<{ user: IUser; profile: IStudentProfile | null }>('/auth/me');

      if (response.success && response.data) {
        setUser(response.data.user);
        setProfile(response.data.profile ?? null);
      } else {
        setUser(null);
        setProfile(null);
        setAccessToken(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
      setAccessToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login
  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const response = await api.post<{
          accessToken: string;
          refreshToken?: string;
          user: IUser;
          profile: IStudentProfile | null;
        }>('/auth/login', { email, password });

        if (response.success && response.data) {
          setAccessToken(response.data.accessToken);
          setUser(response.data.user);
          setProfile(response.data.profile ?? null);

          const userRole = response.data.user.role;
          const userStatus = response.data.user.status;

          // Handle special statuses
          if (userStatus === 'pending_consent') {
            router.push('/pending-consent');
            return;
          }
          if (userStatus === 'suspended') {
            router.push('/suspended');
            return;
          }

          // Role-based redirect
          switch (userRole) {
            case 'student':
              router.push('/student/dashboard');
              break;
            case 'parent':
              router.push('/parent/dashboard');
              break;
            case 'teacher':
              router.push('/teacher/dashboard');
              break;
            case 'researcher':
              router.push('/researcher/workspace');
              break;
            case 'admin':
              router.push('/admin/deck');
              break;
            default:
              router.push('/login');
          }
        } else if (response.error?.code === 'ACCOUNT_SUSPENDED') {
          setUser(null);
          setProfile(null);
          setAccessToken(null);
          router.push('/suspended');
          return;
        } else {
          throw new Error(response.error?.message ?? 'Login failed. Please try again.');
        }
      } catch (error) {
        setUser(null);
        setProfile(null);
        setAccessToken(null);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Best-effort logout
    } finally {
      setUser(null);
      setProfile(null);
      setAccessToken(null);
      router.push('/login');
    }
  }, [router]);

  // Refresh profile data (GET /student/profile returns data: IStudentProfile directly)
  const refreshProfile = useCallback(async () => {
    if (!user) return;
    try {
      const response = await api.get<IStudentProfile>('/student/profile');
      if (response.success && response.data) {
        setProfile(response.data);
      }
    } catch {
      // Silently fail on profile refresh
    }
  }, [user]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      profile,
      isLoading,
      isAuthenticated,
      login,
      logout,
      refreshProfile,
    }),
    [user, profile, isLoading, isAuthenticated, login, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ═══ Hook ═══

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
