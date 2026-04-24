import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { signInWithGoogle } from '../../lib/auth';
import { isSupabaseConnected } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthed, needsOnboarding, loading: authLoading } = useAuth();

  // Redirect after Google completes the OAuth round-trip
  if (!authLoading && isAuthed) {
    return <Navigate to={needsOnboarding ? '/onboarding' : '/'} replace />;
  }

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    const { error } = await signInWithGoogle();
    if (error) {
      setError(error.message);
      setLoading(false);
    }
    // On success, Supabase redirects the whole page — no further handling needed.
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-20 pt-10 sm:px-6 lg:pt-20">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <span className="font-display text-lg italic leading-none">P</span>
        </div>
        <div>
          <div className="font-display text-[20px] italic text-gray-900">Pompey Pool</div>
          <div className="text-[11px] uppercase tracking-wider text-gray-500">Est. 2014</div>
        </div>
      </div>

      <h1 className="mt-10 font-display text-[32px] text-gray-900">Sign in</h1>
      <p className="mt-2 text-sm text-gray-500">
        Sign in with your Google account. Captains, if this is your first time, we'll walk you through setting up your team.
      </p>

      {!isSupabaseConnected && (
        <div className="mt-6 rounded-md bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">
          Supabase isn't configured yet. Set up your Supabase project and add your keys to <code>.env.local</code>.
        </div>
      )}

      <button
        onClick={handleGoogle}
        disabled={loading || !isSupabaseConnected}
        className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-[15px] font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleIcon />
        {loading ? 'Redirecting…' : 'Continue with Google'}
      </button>

      {error && (
        <div className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </div>
      )}

      <p className="mt-10 text-xs text-gray-400">
        By signing in you agree to the league's code of conduct. Your email is used only for account identification and never shared.
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.209 1.125-.8436 2.0782-1.7973 2.7164v2.2582h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.6151z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2582c-.806.54-1.8368.8591-3.0477.8591-2.344 0-4.3282-1.5832-5.0359-3.7105H.9573v2.3318C2.4382 15.9831 5.4818 18 9 18z" fill="#34A853"/>
      <path d="M3.9641 10.71C3.7841 10.17 3.6818 9.5932 3.6818 9s.1023-1.17.2823-1.71V4.9582H.9573C.3477 6.1731 0 7.5477 0 9c0 1.4523.3477 2.8268.9573 4.0418L3.9641 10.71z" fill="#FBBC05"/>
      <path d="M9 3.5795c1.3214 0 2.5077.4545 3.4405 1.346l2.5814-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9573 4.9582L3.9641 7.29C4.6718 5.1627 6.656 3.5795 9 3.5795z" fill="#EA4335"/>
    </svg>
  );
}
