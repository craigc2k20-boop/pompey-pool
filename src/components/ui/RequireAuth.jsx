// =============================================================
// RequireAuth — route guard by role.
// Usage: <RequireAuth role="captain"><CaptainDashboard /></RequireAuth>
// =============================================================

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function RequireAuth({ role, children }) {
  const { isAuthed, role: userRole, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-gray-400">
        Loading…
      </div>
    );
  }

  if (!isAuthed) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  // Admin can access any screen; vice_captain counts as captain
  const allowed =
    !role
    || userRole === role
    || userRole === 'admin'
    || (role === 'captain' && userRole === 'vice_captain');

  if (!allowed) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <div className="font-display text-2xl text-gray-900">Not authorised</div>
        <p className="mt-2 text-sm text-gray-500">
          This area is for {role}s. Your role is <b>{userRole}</b>. Ask an admin to adjust your profile in Supabase.
        </p>
      </div>
    );
  }

  return children;
}
