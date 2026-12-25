import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppUser, Locale } from '@/types';
import * as authApi from '@/lib/api/auth';
import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  user: AppUser | null;
  /** True until the initial session lookup finishes. */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AppUser>;
  signUp: (input: authApi.SignUpInput) => Promise<authApi.SignUpResult>;
  signOut: () => Promise<void>;
  updateProfile: (patch: { displayName: string; preferredLocale: Locale }) => Promise<AppUser>;
  refresh: () => Promise<void>;
  /** Replace the in-memory user after a local change (e.g. demo plan switch). */
  applyUser: (user: AppUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const current = await authApi.getCurrentUser();
      setUser(current);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await authApi.getCurrentUser();
        if (active) setUser(current);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void refresh();
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, [refresh]);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await authApi.signIn(email, password);
    setUser(next);
    return next;
  }, []);

  const signUp = useCallback(async (input: authApi.SignUpInput) => {
    const result = await authApi.signUp(input);
    if (result.user) setUser(result.user);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await authApi.signOut();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: { displayName: string; preferredLocale: Locale }) => {
      if (!user) throw new Error('Not signed in');
      const updated = await authApi.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const applyUser = useCallback((next: AppUser) => setUser(next), []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, signIn, signUp, signOut, updateProfile, refresh, applyUser }),
    [user, loading, signIn, signUp, signOut, updateProfile, refresh, applyUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
