// =============================================================
// AppShell — layout wrapper used by every screen.
// - Desktop (≥1024px): fixed 260px sidebar on the left.
// - Mobile: top bar with burger + sign-in, drawer for nav.
// =============================================================

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Menu, X, Search, Home, LayoutGrid, Calendar, CheckCircle2,
  Users, Trophy, MapPin, Archive, BookOpen, ArrowRight, LogOut,
  ShieldCheck, ClipboardList
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../lib/auth';
import { isSupabaseConnected } from '../../lib/supabase';

const PUBLIC_NAV = [
  { to: '/',             label: 'Overview',     icon: Home },
  { to: '/divisions',    label: 'Divisions',    icon: LayoutGrid },
  { to: '/fixtures',     label: 'Fixtures',     icon: Calendar },
  { to: '/results',      label: 'Results',      icon: CheckCircle2 },
  { to: '/players',      label: 'Players',      icon: Users },
  { to: '/competitions', label: 'Competitions', icon: Trophy },
  { to: '/venues',       label: 'Venues',       icon: MapPin },
  { to: '/archive',      label: 'Archive',      icon: Archive },
  { to: '/rules',        label: 'Rules',        icon: BookOpen },
];

export default function AppShell({ season, setSeason }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthed, isCaptain, isAdmin, profile } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <span className="font-display text-lg italic leading-none">P</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-[17px] italic text-gray-900">Pompey Pool</div>
            <div className="text-[11px] uppercase tracking-wider text-gray-500">Est. 2014</div>
          </div>
        </Link>
      </div>

      {/* Season toggle */}
      <div className="px-5 pb-5">
        <div className="relative flex rounded-lg bg-gray-100 p-1 text-sm font-medium">
          <button
            onClick={() => setSeason('winter')}
            className={`flex-1 rounded-md py-1.5 transition ${season === 'winter' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Winter
          </button>
          <button
            onClick={() => setSeason('summer')}
            className={`flex-1 rounded-md py-1.5 transition ${season === 'summer' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Summer
          </button>
        </div>
      </div>

      {/* Nav */}
      <div className="px-3">
        <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Browse</div>
        <nav className="space-y-0.5">
          {PUBLIC_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group flex w-full items-center gap-3 rounded-md px-3 py-2 text-[14px] transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Role-specific nav */}
        {(isCaptain || isAdmin) && (
          <>
            <div className="px-2 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Team</div>
            <nav className="space-y-0.5">
              <NavLink
                to="/captain"
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-[14px] ${
                    isActive ? 'bg-emerald-50 text-emerald-800 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                <ClipboardList className="h-4 w-4 text-gray-400" />
                Captain
              </NavLink>
            </nav>
          </>
        )}
        {isAdmin && (
          <>
            <div className="px-2 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Admin</div>
            <nav className="space-y-0.5">
              <NavLink
                to="/admin"
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-[14px] ${
                    isActive ? 'bg-emerald-50 text-emerald-800 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 text-gray-400" />
                Control Tower
              </NavLink>
            </nav>
          </>
        )}
      </div>

      {/* Footer: sign-in / sign-out */}
      <div className="mt-auto px-5 pb-6 pt-6">
        {isAuthed ? (
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-[13px] font-medium text-gray-900">{profile?.full_name || profile?.email}</div>
            <div className="mt-0.5 text-xs capitalize text-gray-500">{profile?.role}</div>
            <button
              onClick={() => { handleSignOut(); onNavigate?.(); }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        ) : (
          <Link
            to="/sign-in"
            onClick={onNavigate}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        {!isSupabaseConnected && (
          <div className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-[11px] text-amber-800 ring-1 ring-inset ring-amber-200">
            Mock-data mode. Configure Supabase in <code>.env.local</code>.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-body text-gray-900 antialiased lg:flex lg:h-screen lg:min-h-0 lg:overflow-hidden">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setMenuOpen(true)}
            className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white">
              <span className="font-display text-sm italic leading-none">P</span>
            </div>
            <span className="font-display text-[15px] italic">Pompey Pool</span>
          </Link>
          {isAuthed ? (
            <button
              onClick={handleSignOut}
              className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/sign-in"
              className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-sm font-medium text-white"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[84%] max-w-[320px] bg-white shadow-xl">
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-gray-200 bg-white lg:block lg:h-screen lg:overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1 lg:flex lg:flex-col lg:overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
