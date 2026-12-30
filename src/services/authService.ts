import type { AuthError, Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../lib/supabase';
import type { ProfileRow } from '../types/database';

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

function mapAuthErrorMessage(error: AuthError): string {
  const msg = error.message.toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address using the link sent to your inbox before signing in.';
  }
  if (msg.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }
  return error.message || 'Authentication failed. Please try again.';
}

export async function getCurrentSession(): Promise<Session | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
  return data.session;
}

export async function signInWithEmail({ email, password }: SignInInput): Promise<Session | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
  return data.session;
}

export async function signUpWithEmail({
  fullName,
  email,
  password,
}: SignUpInput): Promise<{ user: User | null; session: Session | null }> {
  const supabase = getSupabaseClient();
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password,
    options: {
      data: {
        full_name: trimmedName,
      },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }

  return { user: data.user, session: data.session };
}

export async function signInWithGoogle(): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
    },
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/login`,
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function fetchOrEnsureProfile(user: User): Promise<ProfileRow> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load your profile: ${error.message}`);
  }

  if (data) {
    return data as ProfileRow;
  }

  const fallbackName =
    (typeof user.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name.trim()) ||
    user.email?.split('@')[0] ||
    'User';

  const { data: created, error: insertError } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      full_name: fallbackName,
      email: user.email ?? '',
    })
    .select()
    .single();

  if (insertError) {
    throw new Error(`Could not initialize your profile: ${insertError.message}`);
  }

  return created as ProfileRow;
}
