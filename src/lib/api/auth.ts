import type { AppUser, Locale, PlanTier } from '@/types';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import * as demo from '@/lib/demoStore';

/**
 * Authentication + profile repository.
 * - Supabase mode: Supabase Auth (email + password) with profiles table (RLS).
 * - Demo mode: browser-local accounts with PBKDF2-hashed passwords; never use in production.
 */

interface ProfileRow {
  id: string;
  email: string;
  display_name: string;
  role: AppUser['role'];
  plan: PlanTier;
  preferred_locale: Locale;
  avatar_url: string | null;
  created_at: string;
}

function mapProfile(row: ProfileRow): AppUser {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    plan: row.plan,
    preferredLocale: row.preferred_locale,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

async function fetchProfile(userId: string): Promise<AppUser> {
  if (!supabase) throw new AppError('demoOnly');
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw toAppError(error.message);
  if (!data) throw new AppError('notFound');
  return mapProfile(data as ProfileRow);
}

export interface SignUpInput {
  displayName: string;
  email: string;
  password: string;
  preferredLocale: Locale;
}

export interface SignUpResult {
  user: AppUser | null;
  /** True when Supabase requires the user to confirm their email before signing in. */
  needsEmailConfirmation: boolean;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) return null;
      const sessionUser = data.session?.user;
      if (!sessionUser) return null;
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .maybeSingle();
      if (profileError || !profile) {
        // Profile may lag behind the auth trigger on first sign-in; retry once.
        await new Promise((resolve) => setTimeout(resolve, 600));
        const retry = await supabase.from('profiles').select('*').eq('id', sessionUser.id).maybeSingle();
        if (retry.error || !retry.data) return null;
        return mapProfile(retry.data as ProfileRow);
      }
      return mapProfile(profile as ProfileRow);
    } catch {
      return null;
    }
  }

  const userId = demo.readDemoSession();
  if (!userId) return null;
  const users = await demo.ensureDemoUsers();
  const record = users.find((user) => user.id === userId);
  return record ? demo.toAppUser(record) : null;
}

export async function signIn(email: string, password: string): Promise<AppUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) throw toAppError(error.message);
    if (!data.user) throw new AppError('invalidCredentials');
    return fetchProfile(data.user.id);
  }

  const users = await demo.ensureDemoUsers();
  const record = users.find((user) => user.email.toLowerCase() === cleanEmail);
  if (!record) throw new AppError('invalidCredentials');
  const hash = await demo.hashDemoPassword(password, record.passwordSalt);
  if (hash !== record.passwordHash) throw new AppError('invalidCredentials');
  demo.writeDemoSession(record.id);
  return demo.toAppUser(record);
}

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  const cleanEmail = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: input.password,
      options: {
        data: { display_name: displayName, preferred_locale: input.preferredLocale },
        emailRedirectTo: `${window.location.origin}/my-kitchen`,
      },
    });
    if (error) throw toAppError(error.message);
    if (!data.session || !data.user) return { user: null, needsEmailConfirmation: true };
    try {
      const profile = await fetchProfile(data.user.id);
      return { user: profile, needsEmailConfirmation: false };
    } catch {
      return {
        user: {
          id: data.user.id,
          email: cleanEmail,
          displayName,
          role: 'user',
          plan: 'free',
          preferredLocale: input.preferredLocale,
          createdAt: new Date().toISOString(),
        },
        needsEmailConfirmation: false,
      };
    }
  }

  const users = await demo.ensureDemoUsers();
  if (users.some((user) => user.email.toLowerCase() === cleanEmail)) throw new AppError('emailInUse');
  const passwordSalt = demo.randomSalt();
  const passwordHash = await demo.hashDemoPassword(input.password, passwordSalt);
  const record: demo.DemoUserRecord = {
    id: demo.newId('user'),
    email: cleanEmail,
    displayName,
    role: 'user',
    plan: 'free',
    preferredLocale: input.preferredLocale,
    avatarUrl: null,
    createdAt: new Date().toISOString(),
    passwordHash,
    passwordSalt,
  };
  users.push(record);
  demo.saveDemoUsers(users);
  demo.writeDemoSession(record.id);
  return { user: demo.toAppUser(record), needsEmailConfirmation: false };
}

export async function signOut(): Promise<void> {
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) throw toAppError(error.message);
    return;
  }
  demo.writeDemoSession(null);
}

export async function updateProfile(userId: string, patch: { displayName: string; preferredLocale: Locale }): Promise<AppUser> {
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ display_name: patch.displayName.trim(), preferred_locale: patch.preferredLocale })
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw toAppError(error.message);
    return mapProfile(data as ProfileRow);
  }

  const users = await demo.ensureDemoUsers();
  const index = users.findIndex((user) => user.id === userId);
  if (index < 0) throw new AppError('notFound');
  users[index] = { ...users[index], displayName: patch.displayName.trim(), preferredLocale: patch.preferredLocale };
  demo.saveDemoUsers(users);
  return demo.toAppUser(users[index]);
}

/** Send a Supabase password-reset email. Demo mode has no email transport. */
export async function requestPasswordReset(email: string): Promise<void> {
  if (!supabase) throw new AppError('demoOnly');
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/login`,
  });
  if (error) throw toAppError(error.message);
}

/** Demo-only plan switch so the Premium experience can be previewed locally. */
export async function setDemoPlan(userId: string, plan: PlanTier): Promise<AppUser> {
  if (supabase) throw new AppError('demoOnly');
  const users = await demo.ensureDemoUsers();
  const index = users.findIndex((user) => user.id === userId);
  if (index < 0) throw new AppError('notFound');
  users[index] = { ...users[index], plan };
  demo.saveDemoUsers(users);
  return demo.toAppUser(users[index]);
}

/** Record interest in Premium. No payment is taken in this build. */
export async function requestPremiumEarlyAccess(user: AppUser): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('premium_requests').upsert({ user_id: user.id, email: user.email });
    if (error) throw toAppError(error.message);
    return;
  }
  demo.addPremiumRequest({ email: user.email, userId: user.id, createdAt: new Date().toISOString() });
}

/** Admin: list registered users. RLS restricts profiles to self unless admin. */
export async function adminListUsers(): Promise<AppUser[]> {
  if (supabase) {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) throw toAppError(error.message);
    return ((data ?? []) as ProfileRow[]).map(mapProfile);
  }
  await demo.ensureDemoAdmin();
  const users = await demo.ensureDemoUsers();
  return users.map(demo.toAppUser);
}
