// =============================================================
// App root — routes + shared season state + onboarding gate
// =============================================================

import { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import { RequireAuth } from './components/ui/RequireAuth.jsx';
import { useAuth } from './hooks/useAuth.js';

// Public
import Overview     from './screens/public/Overview.jsx';
import Divisions    from './screens/public/Divisions.jsx';
import Fixtures     from './screens/public/Fixtures.jsx';
import Results      from './screens/public/Results.jsx';
import Players      from './screens/public/Players.jsx';
import Competitions from './screens/public/Competitions.jsx';
import Venues       from './screens/public/Venues.jsx';
import ArchivePage  from './screens/public/Archive.jsx';
import Rules        from './screens/public/Rules.jsx';

// Auth
import SignIn     from './screens/auth/SignIn.jsx';
import Onboarding from './screens/auth/Onboarding.jsx';

// Captain
import CaptainDashboard from './screens/captain/CaptainDashboard.jsx';
import Scorecard        from './screens/captain/Scorecard.jsx';
import Roster           from './screens/captain/Roster.jsx';

// Admin
import AdminDashboard   from './screens/admin/AdminDashboard.jsx';
import FixtureGenerator from './screens/admin/FixtureGenerator.jsx';
import Treasury         from './screens/admin/Treasury.jsx';
import Invites          from './screens/admin/Invites.jsx';

/**
 * OnboardingGate wraps the whole app. If the signed-in user is a captain or
 * vice_captain who hasn't completed onboarding, we redirect them to /onboarding
 * — unless they're already there (or signing in / out).
 */
function OnboardingGate({ children }) {
  const { needsOnboarding, loading } = useAuth();
  const location = useLocation();

  if (loading) return children; // wait for auth to settle; no flash redirect

  const exemptRoutes = ['/onboarding', '/sign-in'];
  if (needsOnboarding && !exemptRoutes.includes(location.pathname)) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}

export default function App() {
  const [season, setSeason] = useState('winter');

  return (
    <OnboardingGate>
      <Routes>
        {/* Onboarding sits outside AppShell (full-bleed wizard) */}
        <Route path="/onboarding" element={<Onboarding />} />

        <Route element={<AppShell season={season} setSeason={setSeason} />}>
          {/* Public */}
          <Route path="/"             element={<Overview season={season} />} />
          <Route path="/divisions"    element={<Divisions season={season} />} />
          <Route path="/fixtures"     element={<Fixtures />} />
          <Route path="/results"      element={<Results />} />
          <Route path="/players"      element={<Players season={season} />} />
          <Route path="/competitions" element={<Competitions season={season} />} />
          <Route path="/venues"       element={<Venues />} />
          <Route path="/archive"      element={<ArchivePage />} />
          <Route path="/rules"        element={<Rules />} />

          {/* Auth */}
          <Route path="/sign-in" element={<SignIn />} />

          {/* Captain */}
          <Route path="/captain"                     element={<RequireAuth role="captain"><CaptainDashboard /></RequireAuth>} />
          <Route path="/captain/scorecard/:matchId?" element={<RequireAuth role="captain"><Scorecard /></RequireAuth>} />
          <Route path="/captain/roster"              element={<RequireAuth role="captain"><Roster /></RequireAuth>} />

          {/* Admin */}
          <Route path="/admin"          element={<RequireAuth role="admin"><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/fixtures" element={<RequireAuth role="admin"><FixtureGenerator /></RequireAuth>} />
          <Route path="/admin/treasury" element={<RequireAuth role="admin"><Treasury /></RequireAuth>} />
          <Route path="/admin/invites"  element={<RequireAuth role="admin"><Invites /></RequireAuth>} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </OnboardingGate>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-md p-10 text-center">
      <div className="font-display text-2xl text-gray-900">Page not found</div>
      <p className="mt-2 text-sm text-gray-500">The page you were looking for doesn't exist.</p>
    </div>
  );
}
