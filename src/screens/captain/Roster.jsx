import { useEffect, useState } from 'react';
import { Plus, User, Ban } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';
import { initialsFromName } from '../../lib/formatters';

export default function Roster() {
  const { teamId } = useAuth();
  const [players, setPlayers] = useState([]);
  const [newName, setNewName] = useState('');
  const [newIsLady, setNewIsLady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConnected || !teamId) return;
    refresh();
  }, [teamId]);

  async function refresh() {
    const { data } = await supabase
      .from('players')
      .select('*')
      .eq('team_id', teamId)
      .eq('is_active', true)
      .order('full_name');
    setPlayers(data ?? []);
  }

  async function addPlayer(e) {
    e.preventDefault();
    if (!newName.trim() || !teamId || !isSupabaseConnected) return;
    await supabase.from('players').insert({
      team_id: teamId,
      full_name: newName.trim(),
      is_lady: newIsLady,
    });
    setNewName('');
    setNewIsLady(false);
    refresh();
  }

  return (
    <div className="mx-auto w-full max-w-[900px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Roster" subtitle="Manage your team's registered players" />

      <Card title="Add player" className="mb-6">
        <form onSubmit={addPlayer} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Full name</span>
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="e.g. Dave Whitcombe"
              className="mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
            <input type="checkbox" checked={newIsLady} onChange={e => setNewIsLady(e.target.checked)} />
            <span className="text-sm text-gray-700">Ladies eligible</span>
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
        <div className="border-t border-gray-100 px-5 py-2.5 text-[11px] text-gray-500">
          New players are subject to the 48-hour eligibility lock before their next match.
        </div>
      </Card>

      <Card title="Active roster" subtitle={`${players.length} players`}>
        {players.length === 0 ? (
          <div className="p-8"><EmptyState icon={User} title="No players yet" body="Add your first player above." /></div>
        ) : (
          <div className="divide-y divide-gray-100">
            {players.map(p => (
              <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-700">
                  {initialsFromName(p.full_name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900">{p.full_name}</div>
                  <div className="text-xs text-gray-500">
                    Registered {new Date(p.registered_at).toLocaleDateString('en-GB')}
                    {p.is_lady && ' · Ladies eligible'}
                  </div>
                </div>
                {p.is_blacklisted && (
                  <span className="flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                    <Ban className="h-3 w-3" /> Blacklisted
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
