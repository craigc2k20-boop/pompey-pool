import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Users, CreditCard, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';
import { formatDate } from '../../lib/formatters';

export default function CaptainDashboard() {
  const { profile, teamId } = useAuth();
  const [team, setTeam] = useState(null);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    if (!isSupabaseConnected || !teamId) return;
    (async () => {
      const { data: t } = await supabase
        .from('teams')
        .select(`id, name, balance_pence, is_locked, division:divisions ( name )`)
        .eq('id', teamId)
        .single();
      setTeam(t);

      const { data: m } = await supabase
        .from('matches')
        .select(`
          id, scheduled_date, status, week_number,
          home_team:teams!matches_home_team_id_fkey ( id, name ),
          away_team:teams!matches_away_team_id_fkey ( id, name ),
          venue:venues ( name )
        `)
        .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
        .order('scheduled_date', { ascending: true })
        .limit(5);
      setMatches(m ?? []);
    })();
  }, [teamId]);

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Captain"
        subtitle={team ? `${team.name} · ${team.division?.name || ''}` : `Welcome, ${profile?.email || ''}`}
      />

      {team?.is_locked && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 text-rose-600" />
          <div>
            <div className="font-semibold text-rose-900">Team is locked</div>
            <p className="text-sm text-rose-800">
              Your team cannot submit scorecards. This is usually due to outstanding fees. Contact the admin.
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <Link to="/captain/scorecard" className="flex items-start gap-3 p-5 hover:bg-gray-50">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[18px] leading-tight text-gray-900">Report results</div>
              <div className="mt-1 text-xs text-gray-500">Enter your scorecard for tonight's match</div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 text-gray-400" />
          </Link>
        </Card>

        <Card>
          <Link to="/captain/roster" className="flex items-start gap-3 p-5 hover:bg-gray-50">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Users className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[18px] leading-tight text-gray-900">Roster</div>
              <div className="mt-1 text-xs text-gray-500">Manage your team's players</div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 text-gray-400" />
          </Link>
        </Card>

        <Card>
          <div className="flex items-start gap-3 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <CreditCard className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[18px] leading-tight text-gray-900">Balance</div>
              <div className="mt-1 text-xs text-gray-500">
                {team ? (team.balance_pence > 0 ? `£${(team.balance_pence/100).toFixed(2)} owed` : 'Paid up') : '—'}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Your matches" subtitle="Upcoming and recent fixtures">
        {matches.length === 0 ? (
          <div className="p-8"><EmptyState icon={ClipboardList} title="No matches yet" body="Matches will appear once the admin generates fixtures." /></div>
        ) : (
          <div className="divide-y divide-gray-100">
            {matches.map(m => (
              <div key={m.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-20 shrink-0 text-xs text-gray-500">{formatDate(m.scheduled_date)}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900">
                    {m.home_team?.name} v {m.away_team?.name}
                  </div>
                  <div className="mt-0.5 text-xs text-gray-500">Week {m.week_number} · {m.venue?.name}</div>
                </div>
                <StatusPill status={m.status} />
                {m.status === 'in_progress' && (
                  <Link
                    to={`/captain/scorecard/${m.id}`}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Enter
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    scheduled:   'bg-gray-100 text-gray-700',
    in_progress: 'bg-emerald-100 text-emerald-800',
    disputed:    'bg-rose-100 text-rose-800',
    sealed:      'bg-sky-100 text-sky-800',
    postponed:   'bg-amber-100 text-amber-800',
  };
  return <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${map[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
}
