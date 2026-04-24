// =============================================================
// useAuth — session + profile with onboarding + vice_captain support
// =============================================================

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabase';
import { getProfile } from '../lib/auth';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConnected) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const u = data?.session?.user ?? null;
      setUser(u);
      if (u) setProfile(await getProfile(u.id));
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setProfile(u ? await getProfile(u.id) : null);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const role = profile?.role ?? 'public';

  return {
    user,
    profile,
    loading,
    role,
    teamId: profile?.team_id ?? null,
    isAuthed: !!user,
    // Captain or vice-captain get the same in-app privileges
    isCaptain: role === 'captain' || role === 'vice_captain',
    isAdmin: role === 'admin',
    // True if they've signed in but haven't completed the onboarding wizard
    needsOnboarding: !!user && !!profile
      && (role === 'captain' || role === 'vice_captain')
      && !profile.onboarded_at,
  };
}
