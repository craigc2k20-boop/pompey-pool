// =============================================================
// Onboarding — runs once for newly-signed-in captains & vice-captains.
//
// Captain flow:
//   Step 1: Confirm the team you've been invited to
//   Step 2: Invite a vice-captain by email (optional skip)
//   Step 3: Add players (name, mobile, age, competitions)
//
// Vice-captain flow:
//   Step 1: Confirm the team, then done. (Captain already added players.)
// =============================================================

import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, UserPlus, Trash2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { markOnboarded } from '../../lib/auth';

const COMPETITIONS = [
  { key: 'singles', label: 'Singles' },
  { key: 'doubles', label: 'Doubles' },
  { key: 'ladies',  label: 'Ladies'  },
];

export default function Onboarding() {
  const { user, profile, teamId, role, needsOnboarding, loading } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [step, setStep] = useState(1);
  const [viceEmail, setViceEmail] = useState('');
  const [players, setPlayers] = useState([
    blankPlayer(),
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isVice = role === 'vice_captain';
  const maxStep = isVice ? 1 : 3;

  // Load the team they're being onboarded for, plus active tournaments
  useEffect(() => {
    if (!teamId || !isSupabaseConnected) return;
    (async () => {
      const { data: t } = await supabase
        .from('teams')
        .select(`id, name, division:divisions ( name ), venue:venues ( name )`)
        .eq('id', teamId)
        .single();
      setTeam(t);

      const { data: tours } = await supabase
        .from('tournaments')
        .select('id, name, type')
        .eq('status', 'open');
      setTournaments(tours ?? []);
    })();
  }, [teamId]);

  // Route guards — only show this screen if someone actually needs it
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/sign-in" replace />;
  if (!needsOnboarding && profile?.onboarded_at) return <Navigate to="/" replace />;

  // --- ACTIONS ---

  const addPlayer = () => setPlayers(prev => [...prev, blankPlayer()]);
  const removePlayer = (id) => setPlayers(prev => prev.filter(p => p.tempId !== id));
  const updatePlayer = (id, patch) =>
    setPlayers(prev => prev.map(p => p.tempId === id ? { ...p, ...patch } : p));

  async function submitEverything() {
    setSaving(true);
    setError(null);

    try {
      // 1. Vice-captain invite (skip if blank)
      if (!isVice && viceEmail.trim()) {
        const { error: inviteErr } = await supabase
          .from('pending_invites')
          .insert({
            email: viceEmail.trim().toLowerCase(),
            team_id: teamId,
            role: 'vice_captain',
            invited_by: user.id,
          });
        if (inviteErr && !inviteErr.message.includes('duplicate')) throw inviteErr;
      }

      // 2. Players (captain only — vice is just confirming team)
      if (!isVice) {
        for (const p of players) {
          if (!p.name.trim()) continue;

          const { data: inserted, error: playerErr } = await supabase
            .from('players')
            .insert({
              team_id: teamId,
              full_name: p.name.trim(),
              mobile: p.mobile.trim() || null,
              age: p.age ? parseInt(p.age, 10) : null,
              is_lady: p.comps.includes('ladies'),
              eligibility: {
                singles: p.comps.includes('singles'),
                doubles: p.comps.includes('doubles'),
                ladies:  p.comps.includes('ladies'),
              },
            })
            .select('id')
            .single();
          if (playerErr) throw playerErr;

          // 3. Competition entries
          const compEntries = p.comps
            .map(key => {
              const tour = tournaments.find(t =>
                (key === 'singles' && t.type === 'singles') ||
                (key === 'doubles' && t.type === 'doubles') ||
                (key === 'ladies'  && t.type === 'ladies')
              );
              return tour ? { player_id: inserted.id, tournament_id: tour.id } : null;
            })
            .filter(Boolean);

          if (compEntries.length > 0) {
            await supabase.from('player_competitions').insert(compEntries);
          }
        }
      }

      // 4. Mark user as onboarded
      await markOnboarded(user.id);
      navigate(isVice ? '/captain' : '/captain', { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function skipAsVice() {
    setSaving(true);
    await markOnboarded(user.id);
    navigate('/captain', { replace: true });
  }

  // --- RENDER ---

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col px-4 pb-20 pt-8 sm:px-6 lg:pt-12">
      {/* Progress pips */}
      <div className="mb-6 flex items-center gap-2">
        {Array.from({ length: maxStep }).map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i + 1 <= step ? 'bg-emerald-500' : 'bg-gray-200'}`} />
        ))}
        <span className="ml-2 text-xs text-gray-500">Step {step} of {maxStep}</span>
      </div>

      <h1 className="font-display text-[30px] text-gray-900">
        {isVice ? 'Welcome, vice-captain' : 'Welcome, captain'}
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        {isVice
          ? "We'll confirm your team and then you're in."
          : "Let's get your team set up. You can edit everything later."}
      </p>

      {error && (
        <div className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </div>
      )}

      {/* STEP 1 — Confirm team (both roles) */}
      {step === 1 && (
        <section className="mt-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Your team</div>
            {team ? (
              <>
                <div className="mt-1.5 font-display text-[26px] text-gray-900">{team.name}</div>
                <div className="mt-1 text-sm text-gray-600">
                  {team.division?.name} · {team.venue?.name}
                </div>
              </>
            ) : (
              <div className="mt-2 text-sm text-gray-400">Loading team details…</div>
            )}
            <p className="mt-4 text-xs text-gray-500">
              The admin invited <b>{profile?.email}</b> as the {isVice ? 'vice-captain' : 'captain'} of this team.
              If this looks wrong, get in touch before continuing.
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            {isVice ? (
              <button
                onClick={skipAsVice}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:bg-gray-300"
              >
                {saving ? 'Finishing…' : 'Looks good, finish'}
                <CheckCircle2 className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => setStep(2)}
                disabled={!team}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:bg-gray-300"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* STEP 2 — Vice-captain invite (captain only) */}
      {step === 2 && !isVice && (
        <section className="mt-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Vice-captain</div>
            <div className="mt-1.5 font-display text-[22px] text-gray-900">Invite a second captain</div>
            <p className="mt-2 text-sm text-gray-600">
              Your vice-captain can submit scorecards and manage the roster just like you can. When they sign in with Google using this email, they'll get captain permissions automatically.
            </p>

            <label className="mt-4 block">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Google email (optional)</span>
              <input
                type="email"
                value={viceEmail}
                onChange={e => setViceEmail(e.target.value)}
                placeholder="vice@example.com"
                className="mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <p className="mt-2 text-xs text-gray-500">
              Leave blank if you don't want a vice-captain yet — you can add one later from the Roster screen.
            </p>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3 — Players (captain only) */}
      {step === 3 && !isVice && (
        <section className="mt-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Players</div>
            <div className="mt-1.5 font-display text-[22px] text-gray-900">Add your roster</div>
            <p className="mt-2 text-sm text-gray-600">
              Add each player once, with the competitions they're entering. You'll need at least 5 to play a match night. You can add more later.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {players.map((p, idx) => (
              <div key={p.tempId} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    Player {idx + 1}
                  </span>
                  {players.length > 1 && (
                    <button
                      onClick={() => removePlayer(p.tempId)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-rose-600"
                      aria-label="Remove player"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr_80px]">
                  <Field label="Full name" required>
                    <input
                      type="text"
                      value={p.name}
                      onChange={e => updatePlayer(p.tempId, { name: e.target.value })}
                      className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                  </Field>
                  <Field label="Mobile">
                    <input
                      type="tel"
                      inputMode="tel"
                      value={p.mobile}
                      onChange={e => updatePlayer(p.tempId, { mobile: e.target.value })}
                      className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                  </Field>
                  <Field label="Age">
                    <input
                      type="number"
                      min="16"
                      max="99"
                      value={p.age}
                      onChange={e => updatePlayer(p.tempId, { age: e.target.value })}
                      className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                  </Field>
                </div>

                <div className="mt-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Competitions
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {COMPETITIONS.map(c => {
                      const active = p.comps.includes(c.key);
                      return (
                        <button
                          key={c.key}
                          onClick={() => {
                            const next = active ? p.comps.filter(x => x !== c.key) : [...p.comps, c.key];
                            updatePlayer(p.tempId, { comps: next });
                          }}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={addPlayer}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-3 text-sm font-medium text-gray-500 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <UserPlus className="h-4 w-4" /> Add another player
            </button>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={submitEverything}
              disabled={saving || !players.some(p => p.name.trim())}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:bg-gray-300"
            >
              {saving ? 'Saving…' : 'Finish setup'}
              <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function FullPageSpinner() {
  return (
    <div className="flex h-screen items-center justify-center text-sm text-gray-400">
      Loading…
    </div>
  );
}

function blankPlayer() {
  return {
    tempId: Math.random().toString(36).slice(2),
    name: '',
    mobile: '',
    age: '',
    comps: ['singles'], // default selection
  };
}
