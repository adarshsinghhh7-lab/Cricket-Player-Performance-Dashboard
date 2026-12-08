import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Trophy, ArrowRight } from '@phosphor-icons/react';
import { getAllTeams, getPlayersByTeam } from '../services/cricketDataService';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatNrr } from '../utils/formatters';

export function TeamsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const season = searchParams.get('season') === '2025' ? '2025' : '2026';
  const teams = useMemo(() => getAllTeams(), []);

  const standings = useMemo(() => {
    return [...teams]
      .map((t) => ({
        ...t,
        stats: t.seasonStats[season] || t.seasonStats['2026'],
      }))
      .sort((a, b) => a.stats.position - b.stats.position);
  }, [teams, season]);

  const nrrChartData = useMemo(
    () =>
      standings.map((t) => ({
        team: t.shortName,
        nrr: t.stats.nrr,
        color: t.stats.nrr >= 0 ? '#1B6B4D' : '#8B1E24',
      })),
    [standings]
  );

  function setSeason(yr) {
    setSearchParams({ season: yr }, { replace: true });
  }

  return (
    <div className="min-h-screen bg-paper-100">
      <section className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-500">
                Franchise Intelligence
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50 mt-1">
                IPL Franchises &amp; Standings
              </h1>
              <p className="text-sm text-paper-300 mt-1.5 max-w-2xl">
                Official league standings, net run rate distributions, verified coaching leadership, and full squad
                rosters across all ten IPL franchises.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {['2026', '2025'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSeason(yr)}
                  className={`px-4 py-2 text-xs font-mono font-medium rounded-sm border transition-colors ${
                    season === yr
                      ? 'bg-pitch-600 text-paper-50 border-pitch-500'
                      : 'bg-navy-900 text-paper-300 border-navy-700 hover:text-paper-50'
                  }`}
                >
                  IPL {yr}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel={`IPL ${season} Final Standings & Rosters`}
        contextNote="Franchise badges use verified colorways & geometric monograms"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Standings Table + NRR Visualization */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-paper-300 bg-paper-200/60 flex items-center justify-between">
              <h2 className="font-editorial text-lg font-semibold text-navy-900">
                IPL {season} League Points Table
              </h2>
              <span className="text-[11px] text-ink-500">Top 4 qualified for Playoffs</span>
            </div>
            <div className="overflow-x-auto data-scroll">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-paper-300 text-[11px] uppercase tracking-wider text-ink-500 bg-paper-100">
                    <th className="py-2.5 px-3 font-semibold">Pos</th>
                    <th className="py-2.5 px-3 font-semibold">Franchise</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">P</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">W</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">L</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">NR</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">Pts</th>
                    <th className="py-2.5 px-3 font-semibold text-right">NRR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200">
                  {standings.map((t) => (
                    <tr
                      key={t.id}
                      className={`hover:bg-paper-100 transition-colors ${
                        t.stats.qualified ? 'bg-pitch-100/20' : ''
                      }`}
                    >
                      <td className="py-3 px-3 stat-value text-xs font-semibold text-navy-900">
                        {t.stats.position}
                        {t.stats.qualified ? ' (Q)' : ''}
                      </td>
                      <td className="py-3 px-3">
                        <Link
                          to={`/teams/${t.id}`}
                          className="inline-flex items-center gap-2.5 font-medium text-navy-900 hover:text-pitch-700"
                        >
                          <TeamBadge teamId={t.id} />
                          <span>{t.name}</span>
                        </Link>
                      </td>
                      <td className="py-3 px-2.5 text-right stat-value text-ink-700">{t.stats.played}</td>
                      <td className="py-3 px-2.5 text-right stat-value text-ink-700">{t.stats.won}</td>
                      <td className="py-3 px-2.5 text-right stat-value text-ink-700">{t.stats.lost}</td>
                      <td className="py-3 px-2.5 text-right stat-value text-ink-500">{t.stats.nr}</td>
                      <td className="py-3 px-2.5 text-right stat-value font-semibold text-navy-900">
                        {t.stats.points}
                      </td>
                      <td
                        className={`py-3 px-3 text-right stat-value font-medium ${
                          t.stats.nrr >= 0 ? 'text-pitch-700' : 'text-red-800'
                        }`}
                      >
                        {formatNrr(t.stats.nrr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-paper-50 border border-paper-300 rounded-sm p-5">
            <h3 className="font-editorial text-lg font-semibold text-navy-900">
              Net Run Rate Spread ({season})
            </h3>
            <p className="text-xs text-ink-500 mt-0.5 mb-4">
              Positive vs. negative scoring differential across 14 league fixtures
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nrrChartData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#374151' }} domain={[-1, 1.3]} />
                  <YAxis type="category" dataKey="team" width={48} tick={{ fontSize: 11, fill: '#0F1828', fontWeight: 600 }} />
                  <ReferenceLine x={0} stroke="#0F1828" strokeWidth={1} />
                  <Tooltip
                    formatter={(value) => formatNrr(Number(value))}
                    contentStyle={{
                      backgroundColor: '#0F1828',
                      border: '1px solid #21314E',
                      borderRadius: '4px',
                      color: '#FAF8F4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="nrr" barSize={18} radius={[0, 2, 2, 0]}>
                    {nrrChartData.map((entry) => (
                      <Cell key={entry.team} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Franchise Directory (2-Column Editorial Dossier Grid) */}
        <section className="space-y-5">
          <div className="border-b border-paper-300 pb-3 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pitch-700">
                All Ten Franchises
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-navy-900 mt-0.5">
                Franchise Dossiers &amp; 2026 Squads
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((team) => {
              const squadCount = getPlayersByTeam(team.id).length;
              const stats26 = team.seasonStats['2026'];
              return (
                <Link
                  key={team.id}
                  to={`/teams/${team.id}`}
                  className="bg-paper-50 border border-paper-300 hover:border-navy-700 rounded-sm p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <TeamBadge teamId={team.id} size="lg" />
                        <div>
                          <h3 className="font-editorial text-xl font-semibold text-navy-900">{team.name}</h3>
                          <div className="text-xs text-ink-500">
                            {team.city} · {team.homeVenue}
                          </div>
                        </div>
                      </div>
                      {team.titles.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 bg-bronze-100 text-bronze-700 border border-bronze-200 rounded-xs shrink-0">
                          <Trophy size={12} />
                          <span>{team.titles.length}x</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-ink-700 mt-3 leading-relaxed">{team.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-paper-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-x-3 text-ink-700">
                      <span>Captain: <strong className="text-navy-900">{team.captain}</strong></span>
                      <span>Coach: <strong className="text-navy-900">{team.headCoach}</strong></span>
                    </div>
                    <div className="inline-flex items-center gap-2 font-medium text-pitch-700">
                      <span className="stat-value">
                        #{stats26.position} ({stats26.points} pts) · {squadCount} indexed
                      </span>
                      <ArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
