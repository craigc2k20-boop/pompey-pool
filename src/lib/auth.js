// =============================================================
// Auth helpers — Google OAuth only.
// =============================================================

import { supabase, isSupabaseConnected } from './supabase';

export async function signInWithGoogle() {
  if (!isSupabaseConnected) {
    return { error: new Error('Supabase not configured. See README for setup.') };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
  return { error };
}

export async function signOut() {
  if (!isSupabaseConnected) return;
  await supabase.auth.signOut();
}

export async function getProfile(userId) {
  if (!isSupabaseConnected || !userId) return null;
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, email, full_name, role, team_id, onboarded_at')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
}

export async function markOnboarded(userId) {
  if (!isSupabaseConnected || !userId) return;
  await supabase
    .from('user_profiles')
    .update({ onboarded_at: new Date().toISOString() })
    .eq('id', userId);
}
