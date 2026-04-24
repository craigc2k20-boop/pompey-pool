// =============================================================
// Supabase client
//
// Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from .env.local.
// If either is missing, `supabase` is null and hooks fall back to mock data.
// This means the app works out of the box even before you configure Supabase.
// =============================================================

import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const forceMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export const supabase = (url && key && !forceMock)
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    })
  : null;

export const isSupabaseConnected = supabase !== null;

if (!isSupabaseConnected) {
  // eslint-disable-next-line no-console
  console.info(
    '%c[Pompey Pool]%c Running in mock-data mode. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to use a real database.',
    'color: #059669; font-weight: 600',
    'color: inherit'
  );
}
