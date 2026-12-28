import { createBrowserClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { DB } from './db';

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// The browser client above uses PKCE, whose email links only work in the browser that
// requested them. Reset emails are often opened elsewhere (mail app, phone), so request
// them with the implicit flow; /reset-password reads the tokens from the link.
export function sendPasswordResetEmail(email: string) {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        flowType: 'implicit',
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: 'password-reset',
      },
    }
  );
  return client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
}

export type Profile = {
  id: string;
  username: string;
  role: 'user' | 'admin';
  avatar_url?: string;
  created_at: string;
};

export async function isAdmin(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from(DB.TABLES.PROFILES)
    .select('role')
    .eq('id', user.id)
    .single();

  return profile?.role === DB.ROLES.ADMIN;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from(DB.TABLES.PROFILES)
    .select('*')
    .eq('id', user.id)
    .single();

  return profile;
}