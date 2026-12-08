import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowLeft, Trophy } from '@phosphor-icons/react';
import { getTeamById, getPlayersByTeam } from '../services/cricketDataService';
import { TeamBadge } from '../components/TeamBadge';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatNrr, formatStat } from '../utils/formatters';

export function TeamProfilePage() {
  const { teamId } = useParams();
  const team = useMemo(() => getTeamById(teamId?.toUpperCase()), [teamId]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [season, setSeason] = useState('2026');

  const squad = useMemo(() => {
    if (!team) return [];
    const players = getPlayersByTeam(team.id);
    if (roleFilter === 'ALL') return players;
    return players.filter((p) => p.role === roleFilter);
  }, [team, roleFilter]);

  if (!team) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-navy-900">Franchise Not Found</h1>
        <Link
          to="/teams"
          className="mt-5 inline-flex items-center gap-2 bg-navy-900 text-paper-50 px-4 py-2 rounded-sm text-sm font-medium"
        >
          <ArrowLeft size={15} />
          <span>Back to All Teams</span>
        </Link>
      </div>
    );
  }

  const currentSeasonStats = team.seasonStats[season] || team.seasonStats['2026'];

  const comparisonChart = [
    {
      season: 'IPL 2025',
      Won: team.seasonStats['2025'].won,
      Lost: team.seasonStats['2025'].lost,
      Points: team.seasonStats['2025'].points,
    },
    {
      season: 'IPL 2026',
      Won: team.seasonStats['2026'].won,
      Lost: team.seasonStats['2026'].lost,
      Points: team.seasonStats['2026'].points,
    },
  ];

  return (
    <div className="min-h-screen bg-paper-100">
      {/* Header */}
      <section className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link to="/teams" className="inline-flex items-center gap-1.5 text-xs text-paper-300 hover:text-paper-50">
              <ArrowLeft size={14} />
              <span>All IPL Franchises</span>
            </Link>

            <div className="flex gap-1.5">
              {['2026', '2025'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSeason(yr)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-sm border ${
                    season === yr
                      ? 'bg-pitch-600 text-paper-50 border-pitch-500'
                      : 'bg-navy-900 text-paper-300 border-navy-700'
                  }`}
                >
                  IPL {yr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <TeamBadge teamId={team.id} size="lg" />
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50">
                  {team.name}
                </h1>
                <p className="text-sm text-paper-300 mt-1">
                  {team.city} · {team.homeVenue}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-paper-300">
                  <span>Captain: <strong className="text-paper-50">{team.captain}</strong></span>
                  <span>Head Coach: <strong className="text-paper-50">{team.headCoach}</strong></span>
                  {team.titles.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-bronze-200">
                      <Trophy size={13} />
                      <span>Titles: {team.titles.join(', ')}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-navy-900 border border-navy-700 rounded-sm px-4 py-3 text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider text-paper-400">IPL 2026 Outcome</div>
              <div className="text-sm font-semibold text-paper-50 mt-0.5">{team.season2026Finish}</div>
            </div>
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel={`IPL ${season} Franchise Record`}
        contextNote={`Franchise monogram rendered in verified ${team.shortName} palette`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Season Performance + Chart */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-paper-50 border border-paper-300 rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-paper-200">
              <h2 className="font-editorial text-xl font-semibold text-navy-900">
                IPL {season} Campaign Metrics
              </h2>
              <span className="stat-value text-xs text-pitch-700 font-semibold">
                League Pos #{currentSeasonStats.position}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Played</div>
                <div className="stat-value text-2xl font-semibold text-navy-900">{currentSeasonStats.played}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Won</div>
                <div className="stat-value text-2xl font-semibold text-pitch-700">{currentSeasonStats.won}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Lost</div>
                <div className="stat-value text-2xl font-semibold text-navy-900">{currentSeasonStats.lost}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Points</div>
                <div className="stat-value text-2xl font-semibold text-navy-900">{currentSeasonStats.points}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Net Run Rate</div>
                <div className="stat-value text-2xl font-semibold text-navy-900">{formatNrr(currentSeasonStats.nrr)}</div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-paper-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-paper-100 border border-paper-200 p-3.5 rounded-sm">
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">
                  Top Run Scorer ({season})
                </div>
                <div className="font-medium text-navy-900 mt-1">{currentSeasonStats.topScorer}</div>
              </div>
              <div className="bg-paper-100 border border-paper-200 p-3.5 rounded-sm">
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">
                  Leading Wicket Taker ({season})
                </div>
                <div className="font-medium text-navy-900 mt-1">{currentSeasonStats.topWicketTaker}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-paper-50 border border-paper-300 rounded-sm p-5">
            <h3 className="font-editorial text-lg font-semibold text-navy-900">
              Recent Season Comparison (2025 vs 2026)
            </h3>
            <div className="h-56 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChart} margin={{ top: 5, right: 16, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" vertical={false} />
                  <XAxis dataKey="season" tick={{ fontSize: 12, fill: '#0F1828' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#374151' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F1828',
                      border: '1px solid #21314E',
                      borderRadius: '4px',
                      color: '#FAF8F4',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Won" fill="#1B6B4D" radius={[2, 2, 0, 0]} barSize={28} />
                  <Bar dataKey="Lost" fill="#64748B" radius={[2, 2, 0, 0]} barSize={28} />
                  <Bar dataKey="Points" fill="#162238" radius={[2, 2, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Squad Roster */}
        <section className="bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-paper-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-navy-900">
                IPL 2026 Squad Roster ({squad.length})
              </h2>
              <p className="text-xs text-ink-500">Click any player to open their full career profile</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'Batter', 'All-Rounder', 'Bowler', 'Wicketkeeper-Batter'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm border ${
                    roleFilter === role
                      ? 'bg-navy-900 text-paper-50 border-navy-900'
                      : 'bg-paper-100 text-ink-700 border-paper-300 hover:border-navy-700'
                  }`}
                >
                  {role === 'ALL' ? 'All Roles' : role}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto data-scroll">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-paper-300 bg-paper-200/60 text-[11px] uppercase tracking-wider text-ink-500">
                  <th className="py-3 px-4 font-semibold">Player</th>
                  <th className="py-3 px-3 font-semibold">Role</th>
                  <th className="py-3 px-3 font-semibold">Nationality</th>
                  <th className="py-3 px-3 font-semibold">Style</th>
                  <th className="py-3 px-3 font-semibold text-right">Career Runs</th>
                  <th className="py-3 px-4 font-semibold text-right">Career Wkts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200">
                {squad.map((p) => (
                  <tr key={p.id} className="hover:bg-paper-100 transition-colors">
                    <td className="py-3 px-4">
                      <Link to={`/players/${p.id}`} className="flex items-center gap-3 group">
                        <PlayerAvatar player={p} size="sm" />
                        <span className="font-medium text-navy-900 group-hover:text-pitch-700">
                          {p.name}
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-ink-700">{p.role}</td>
                    <td className="py-3 px-3 text-ink-700">{p.nationality}</td>
                    <td className="py-3 px-3 text-xs text-ink-500">
                      {p.battingStyle}
                      {p.bowlingStyle && p.bowlingStyle !== 'N/A' ? ` · ${p.bowlingStyle}` : ''}
                    </td>
                    <td className="py-3 px-3 text-right stat-value font-semibold text-navy-900">
                      {formatStat(p.battingStats.runs)}
                    </td>
                    <td className="py-3 px-4 text-right stat-value font-medium text-pitch-700">
                      {p.bowlingStats.wickets > 0 ? formatStat(p.bowlingStats.wickets) : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
