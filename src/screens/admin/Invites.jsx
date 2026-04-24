import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, X, UserPlus } from 'lucide-react';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';

export default function Invites() {
  const [teams, setTeams] = useState([]);
  const [invites, setInvites] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('captain');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function refresh() {
    if (!isSupabaseConnected) return;
    const { data: t } = await supabase
      .from('teams')
      .select('id, name, division:divisions ( name )')
      .order('name');
    setTeams(t ?? []);

    const { data: inv } = await supabase
      .from('pending_invites')
      .select(`
        id, email, role, used_at, created_at,
        team:teams ( name )
      `)
      .order('created_at', { ascending: false })
      .limit(50);
    setInvites(inv ?? []);
  }

  useEffect(() => { refresh(); }, []);

  async function sendInvite(e) {
    e.preventDefault();
    if (!email.trim() || !selectedTeam) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.from('pending_invites').insert({
      email: email.trim().toLowerCase(),
      team_id: selectedTeam,
      role,
    });
    if (error) setError(error.message);
    else {
      setEmail('');
      refresh();
    }
    setSubmitting(false);
  }

  async function revoke(id) {
    await supabase.from('pending_invites').delete().eq('id', id);
    refresh();
  }

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Invites"
        subtitle="Pre-register captain & vice-captain emails. They get the right role automatically on sign-in."
        right={<Link to="/admin" className="text-sm text-emerald-700 hover:underline">← Control Tower</Link>}
      />

      <Card title="Send invite" className="mb-6">
        <form onSubmit={sendInvite} className="grid grid-cols-1 gap-3 p-5 md:grid-cols-[1fr_1fr_auto_auto]">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="captain@example.com"
              className="mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Team</span>
            <select
              required
              value={selectedTeam}
              onChange={e => setSelectedTeam(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">Select team…</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.division?.name})
                </option>
              ))}
            </select>
          </label>
          <label className="block md:w-36">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Role</span>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm"
            >
              <option value="captain">Captain</option>
              <option value="vice_captain">Vice-captain</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="mt-auto inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-gray-300"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Sending…' : 'Send'}
          </button>
        </form>
        {error && <div className="border-t border-gray-100 px-5 py-3 text-sm text-rose-700">{error}</div>}
      </Card>

      <Card title="Pending invites" subtitle={`${invites.filter(i => !i.used_at).length} awaiting sign-in`}>
        {invites.length === 0 ? (
          <div className="p-8"><EmptyState icon={Mail} title="No invites yet" body="Invites appear here once sent." /></div>
        ) : (
          <div className="divide-y divide-gray-100">
            {invites.map(i => (
              <div key={i.id} className="flex items-center gap-3 px-5 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                  {i.used_at
                    ? <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    : <Mail className="h-4 w-4 text-gray-500" />
                  }
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900">{i.email}</div>
                  <div className="text-xs text-gray-500">
                    {i.team?.name} · <span className="capitalize">{i.role.replace('_', ' ')}</span>
                    {i.used_at && ' · Accepted'}
                  </div>
                </div>
                {!i.used_at && (
                  <button
                    onClick={() => revoke(i.id)}
                    className="rounded p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Revoke invite"
                    title="Revoke"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
