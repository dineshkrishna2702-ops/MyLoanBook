import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const isPlaceholderUrl =
  !rawUrl ||
  rawUrl.includes('your-project-ref') ||
  !/^https?:\/\//i.test(rawUrl);

const isPlaceholderKey =
  !rawAnonKey || rawAnonKey.includes('your-supabase-anon');

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(rawUrl, rawAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
  return client;
}
