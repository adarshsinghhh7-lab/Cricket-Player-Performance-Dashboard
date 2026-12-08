import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { ChartBar, Trophy } from '@phosphor-icons/react';
import {
  getAllPlayers,
  getAllTeams,
  getRecords,
  getSeason2026Leaders,
} from '../services/cricketDataService';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat } from '../utils/formatters';

export function StatisticsPage() {
  const [seasonScope, setSeasonScope] = useState('ALL_TIME'); // ALL_TIME | 2026
  const [category, setCategory] = useState('BATTING'); // BATTING | BOWLING | RECORDS
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [minRunsFilter, setMinRunsFilter] = useState(1000);
  const [minWicketsFilter, setMinWicketsFilter] = useState(50);
  const [batSort, setBatSort] = useState('runs');
  const [bowlSort, setBowlSort] = useState('wickets');

  const allPlayers = useMemo(() => getAllPlayers(), []);
  const teams = useMemo(() => getAllTeams(), []);
  const records = useMemo(() => getRecords(), []);
  const season2026 = useMemo(() => getSeason2026Leaders(), []);

  const battingBoard = useMemo(() => {
    if (seasonScope === '2026') {
      const list = season2026.batting.filter((b) => teamFilter === 'ALL' || b.team === teamFilter);
      return [...list].sort((a, b) => (b[batSort] ?? 0) - (a[batSort] ?? 0));
    }

    const list = allPlayers.filter((p) => {
      if (p.battingStats.runs === null) return false;
      if (teamFilter !== 'ALL' && p.currentTeam !== teamFilter) return false;
      if ((batSort === 'average' || batSort === 'strikeRate') && p.battingStats.runs < minRunsFilter) {
        return false;
      }
      return p.battingStats.runs > 0;
    });

    return [...list]
      .sort((a, b) => (b.battingStats[batSort] ?? -1) - (a.battingStats[batSort] ?? -1))
      .slice(0, 25);
  }, [seasonScope, teamFilter, batSort, minRunsFilter, allPlayers, season2026]);

  const bowlingBoard = useMemo(() => {
    if (seasonScope === '2026') {
      const list = season2026.bowling.filter((w) => teamFilter === 'ALL' || w.team === teamFilter);
      return [...list].sort((a, b) => {
        if (bowlSort === 'economy' || bowlSort === 'average') {
          return (a[bowlSort] ?? 999) - (b[bowlSort] ?? 999);
        }
        return (b[bowlSort] ?? 0) - (a[bowlSort] ?? 0);
      });
    }

    const list = allPlayers.filter((p) => {
      if (p.bowlingStats.wickets === null || p.bowlingStats.wickets <= 0) return false;
      if (teamFilter !== 'ALL' && p.currentTeam !== teamFilter) return false;
      if (
        (bowlSort === 'average' || bowlSort === 'economy' || bowlSort === 'strikeRate') &&
        p.bowlingStats.wickets < minWicketsFilter
      ) {
        return false;
      }
      return true;
    });

    return [...list]
      .sort((a, b) => {
        if (bowlSort === 'average' || bowlSort === 'economy' || bowlSort === 'strikeRate') {
          return (a.bowlingStats[bowlSort] ?? 999) - (b.bowlingStats[bowlSort] ?? 999);
        }
        return (b.bowlingStats[bowlSort] ?? -1) - (a.bowlingStats[bowlSort] ?? -1);
      })
      .slice(0, 25);
  }, [seasonScope, teamFilter, bowlSort, minWicketsFilter, allPlayers, season2026]);

  const scatterBattingData = useMemo(() => {
    if (seasonScope === '2026') {
      return season2026.batting.map((b) => ({
        name: b.name,
        average: b.average,
        strikeRate: b.strikeRate,
        runs: b.runs,
      }));
    }
    return allPlayers
      .filter((p) => (p.battingStats.runs ?? 0) >= 1500 && p.battingStats.average && p.battingStats.strikeRate)
      .map((p) => ({
        name: p.name,
        average: p.battingStats.average,
        strikeRate: p.battingStats.strikeRate,
        runs: p.battingStats.runs,
      }));
  }, [seasonScope, allPlayers, season2026]);

  return (
    <div className="min-h-screen bg-paper-100">
      <section className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-500">
                Statistical Intelligence
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50 mt-1">
                IPL Advanced Statistics &amp; Leaderboards
              </h1>
              <p className="text-sm text-paper-300 mt-1.5 max-w-2xl">
                Sortable batting, bowling, fielding, and franchise records with rate-based qualification thresholds.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSeasonScope('ALL_TIME')}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border ${
                  seasonScope === 'ALL_TIME'
                    ? 'bg-pitch-600 text-paper-50 border-pitch-500'
                    : 'bg-navy-900 text-paper-300 border-navy-700'
                }`}
              >
                All-Time (2008–2026)
              </button>
              <button
                type="button"
                onClick={() => setSeasonScope('2026')}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border ${
                  seasonScope === '2026'
                    ? 'bg-pitch-600 text-paper-50 border-pitch-500'
                    : 'bg-navy-900 text-paper-300 border-navy-700'
                }`}
              >
                IPL 2026 Season
              </button>
            </div>
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel={seasonScope === '2026' ? 'IPL 2026 Verified Leaders' : 'All-Time IPL Archive (2008–2026)'}
        contextNote="Rate leaderboards apply minimum qualification thresholds"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Category & Filter Controls */}
        <div className="bg-paper-50 border border-paper-300 rounded-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'BATTING', label: 'Batting Leaderboards' },
              { id: 'BOWLING', label: 'Bowling Leaderboards' },
              { id: 'RECORDS', label: 'All-Time Milestones & Team Records' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border ${
                  category === tab.id
                    ? 'bg-navy-900 text-paper-50 border-navy-900'
                    : 'bg-paper-100 text-ink-700 border-paper-300 hover:border-navy-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {category !== 'RECORDS' && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                aria-label="Filter leaderboard by team"
                className="bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-ink-900"
              >
                <option value="ALL">All Teams</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortName} — {t.name}
                  </option>
                ))}
              </select>

              {seasonScope === 'ALL_TIME' && category === 'BATTING' && (
                <select
                  value={minRunsFilter}
                  onChange={(e) => setMinRunsFilter(Number(e.target.value))}
                  aria-label="Minimum runs qualification"
                  className="bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-ink-900"
                >
                  <option value={500}>Rate Filter: Min. 500 Runs</option>
                  <option value={1000}>Rate Filter: Min. 1,000 Runs</option>
                  <option value={2500}>Rate Filter: Min. 2,500 Runs</option>
                </select>
              )}

              {seasonScope === 'ALL_TIME' && category === 'BOWLING' && (
                <select
                  value={minWicketsFilter}
                  onChange={(e) => setMinWicketsFilter(Number(e.target.value))}
                  aria-label="Minimum wickets qualification"
                  className="bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-ink-900"
                >
                  <option value={25}>Rate Filter: Min. 25 Wickets</option>
                  <option value={50}>Rate Filter: Min. 50 Wickets</option>
                  <option value={100}>Rate Filter: Min. 100 Wickets</option>
                </select>
              )}
            </div>
          )}
        </div>

        {/* BATTING LEADERBOARDS */}
        {category === 'BATTING' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Batting Table */}
              <div className="lg:col-span-7 bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-paper-300 bg-paper-200/60 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-semibold text-navy-900">
                    {seasonScope === '2026' ? 'IPL 2026 Orange Cap Standings' : 'All-Time Batting Leaders'}
                  </h2>
                  <div className="flex flex-wrap gap-1 text-[11px]">
                    {(seasonScope === '2026'
                      ? [
                          ['runs', 'Most Runs'],
                          ['average', 'Best Avg'],
                          ['strikeRate', 'Highest SR'],
                        ]
                      : [
                          ['runs', 'Most Runs'],
                          ['average', 'Best Avg'],
                          ['strikeRate', 'Highest SR'],
                          ['hundreds', '100s'],
                          ['fifties', '50s'],
                          ['sixes', 'Most 6s'],
                          ['fours', 'Most 4s'],
                        ]
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setBatSort(k)}
                        className={`px-2 py-1 rounded-xs border ${
                          batSort === k
                            ? 'bg-navy-900 text-paper-50 border-navy-900'
                            : 'bg-paper-100 text-ink-700 border-paper-300'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto data-scroll">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-paper-300 bg-paper-100 text-[11px] uppercase tracking-wider text-ink-500">
                        <th className="py-2.5 px-3 font-semibold">#</th>
                        <th className="py-2.5 px-3 font-semibold">Player</th>
                        <th className="py-2.5 px-2.5 font-semibold">Team</th>
                        <th className="py-2.5 px-2.5 font-semibold text-right">Mat</th>
                        <th className="py-2.5 px-2.5 font-semibold text-right">Runs</th>
                        <th className="py-2.5 px-2.5 font-semibold text-right">Avg</th>
                        <th className="py-2.5 px-2.5 font-semibold text-right">SR</th>
                        {seasonScope === 'ALL_TIME' && (
                          <>
                            <th className="py-2.5 px-2.5 font-semibold text-right">100s/50s</th>
                            <th className="py-2.5 px-3 font-semibold text-right">6s</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200">
                      {battingBoard.map((row, idx) => {
                        const is2026 = seasonScope === '2026';
                        const pid = is2026 ? row.playerId : row.id;
                        const runs = is2026 ? row.runs : row.battingStats.runs;
                        const matches = is2026 ? row.matches : row.battingStats.matches;
                        const avg = is2026 ? row.average : row.battingStats.average;
                        const sr = is2026 ? row.strikeRate : row.battingStats.strikeRate;
                        const teamCode = is2026 ? row.team : row.currentTeam;

                        return (
                          <tr key={`${pid}-${idx}`} className="hover:bg-paper-100">
                            <td className="py-2.5 px-3 stat-value text-xs text-ink-500">{idx + 1}</td>
                            <td className="py-2.5 px-3 font-medium text-navy-900">
                              <Link to={`/players/${pid}`} className="hover:text-pitch-700">
                                {row.name}
                              </Link>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <TeamBadge teamId={teamCode} />
                            </td>
                            <td className="py-2.5 px-2.5 text-right stat-value text-ink-700">
                              {formatStat(matches)}
                            </td>
                            <td className="py-2.5 px-2.5 text-right stat-value font-semibold text-navy-900">
                              {formatStat(runs)}
                            </td>
                            <td className="py-2.5 px-2.5 text-right stat-value text-ink-700">
                              {formatStat(avg, 2)}
                            </td>
                            <td className="py-2.5 px-2.5 text-right stat-value text-pitch-700 font-medium">
                              {formatStat(sr, 2)}
                            </td>
                            {seasonScope === 'ALL_TIME' && (
                              <>
                                <td className="py-2.5 px-2.5 text-right stat-value text-xs text-ink-700">
                                  {formatStat(row.battingStats.hundreds)}/{formatStat(row.battingStats.fifties)}
                                </td>
                                <td className="py-2.5 px-3 text-right stat-value text-ink-700">
                                  {formatStat(row.battingStats.sixes)}
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Batting Avg vs Strike Rate Quadrant Scatter */}
              <div className="lg:col-span-5 bg-paper-50 border border-paper-300 rounded-sm p-5">
                <h3 className="font-editorial text-lg font-semibold text-navy-900 flex items-center gap-2">
                  <ChartBar size={18} className="text-pitch-700" />
                  <span>Consistency vs. Scoring Tempo</span>
                </h3>
                <p className="text-xs text-ink-500 mt-0.5 mb-4">
                  Batting Average (x-axis) vs. Strike Rate (y-axis){seasonScope === 'ALL_TIME' ? ' — min. 1,500 runs' : ' — Top 15 in 2026'}
                </p>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 16, bottom: 16, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" />
                      <XAxis
                        type="number"
                        dataKey="average"
                        name="Average"
                        domain={['auto', 'auto']}
                        tick={{ fontSize: 11, fill: '#374151' }}
                        label={{ value: 'Batting Average', position: 'bottom', fontSize: 11, fill: '#64748B' }}
                      />
                      <YAxis
                        type="number"
                        dataKey="strikeRate"
                        name="Strike Rate"
                        domain={['auto', 'auto']}
                        tick={{ fontSize: 11, fill: '#374151' }}
                      />
                      <ZAxis type="number" dataKey="runs" range={[60, 260]} name="Runs" />
                      <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload;
                          return (
                            <div className="bg-navy-950 text-paper-50 border border-navy-700 px-3 py-2 rounded-sm text-xs">
                              <div className="font-semibold">{d.name}</div>
                              <div className="stat-value text-paper-300 mt-0.5">
                                Runs: {d.runs} · Avg: {d.average} · SR: {d.strikeRate}
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Scatter data={scatterBattingData} fill="#1B6B4D" fillOpacity={0.8} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BOWLING LEADERBOARDS */}
        {category === 'BOWLING' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-paper-300 bg-paper-200/60 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-semibold text-navy-900">
                  {seasonScope === '2026' ? 'IPL 2026 Purple Cap Standings' : 'All-Time Bowling Leaders'}
                </h2>
                <div className="flex flex-wrap gap-1 text-[11px]">
                  {[
                    ['wickets', 'Most Wickets'],
                    ['average', 'Best Avg'],
                    ['economy', 'Best Econ'],
                    ...(seasonScope === 'ALL_TIME' ? [['strikeRate', 'Best SR']] : []),
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setBowlSort(k)}
                      className={`px-2 py-1 rounded-xs border ${
                        bowlSort === k
                          ? 'bg-navy-900 text-paper-50 border-navy-900'
                          : 'bg-paper-100 text-ink-700 border-paper-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto data-scroll">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-paper-300 bg-paper-100 text-[11px] uppercase tracking-wider text-ink-500">
                      <th className="py-2.5 px-3 font-semibold">#</th>
                      <th className="py-2.5 px-3 font-semibold">Bowler</th>
                      <th className="py-2.5 px-2.5 font-semibold">Team</th>
                      <th className="py-2.5 px-2.5 font-semibold text-right">Mat</th>
                      <th className="py-2.5 px-2.5 font-semibold text-right">Wkts</th>
                      <th className="py-2.5 px-2.5 font-semibold text-right">Avg</th>
                      <th className="py-2.5 px-2.5 font-semibold text-right">Econ</th>
                      {seasonScope === 'ALL_TIME' && (
                        <>
                          <th className="py-2.5 px-2.5 font-semibold text-right">SR</th>
                          <th className="py-2.5 px-3 font-semibold text-right">BBI</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200">
                    {bowlingBoard.map((row, idx) => {
                      const is2026 = seasonScope === '2026';
                      const pid = is2026 ? row.playerId : row.id;
                      const wkts = is2026 ? row.wickets : row.bowlingStats.wickets;
                      const matches = is2026 ? row.matches : row.battingStats.matches;
                      const avg = is2026 ? row.average : row.bowlingStats.average;
                      const econ = is2026 ? row.economy : row.bowlingStats.economy;
                      const teamCode = is2026 ? row.team : row.currentTeam;

                      return (
                        <tr key={`${pid}-${idx}`} className="hover:bg-paper-100">
                          <td className="py-2.5 px-3 stat-value text-xs text-ink-500">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-medium text-navy-900">
                            <Link to={`/players/${pid}`} className="hover:text-pitch-700">
                              {row.name}
                            </Link>
                          </td>
                          <td className="py-2.5 px-2.5">
                            <TeamBadge teamId={teamCode} />
                          </td>
                          <td className="py-2.5 px-2.5 text-right stat-value text-ink-700">
                            {formatStat(matches)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right stat-value font-semibold text-pitch-700">
                            {formatStat(wkts)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right stat-value text-ink-700">
                            {formatStat(avg, 2)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right stat-value text-navy-900 font-medium">
                            {formatStat(econ, 2)}
                          </td>
                          {seasonScope === 'ALL_TIME' && (
                            <>
                              <td className="py-2.5 px-2.5 text-right stat-value text-ink-700">
                                {formatStat(row.bowlingStats.strikeRate, 1)}
                              </td>
                              <td className="py-2.5 px-3 text-right stat-value text-xs text-ink-700">
                                {row.bowlingStats.bestFigures}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-paper-50 border border-paper-300 rounded-sm p-5">
              <h3 className="font-editorial text-lg font-semibold text-navy-900">
                Top Wicket-Takers Output
              </h3>
              <p className="text-xs text-ink-500 mt-0.5 mb-4">
                {seasonScope === '2026' ? 'Leading IPL 2026 wicket-takers' : 'Top career IPL wicket-takers'}
              </p>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bowlingBoard.slice(0, 8).map((r) => ({
                      name: r.name.split(' ').pop(),
                      wickets: seasonScope === '2026' ? r.wickets : r.bowlingStats.wickets,
                    }))}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#374151' }} />
                    <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 11, fill: '#0F1828', fontWeight: 500 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F1828',
                        border: '1px solid #21314E',
                        borderRadius: '4px',
                        color: '#FAF8F4',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="wickets" fill="#1B6B4D" barSize={20} radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ALL-TIME RECORDS */}
        {category === 'RECORDS' && (
          <div className="space-y-8">
            {[
              { title: 'All-Time Batting Milestones', items: records.batting },
              { title: 'All-Time Bowling Milestones', items: records.bowling },
              { title: 'Fielding, Appearances & Team Extremes', items: records.teamAndFielding },
            ].map((group) => (
              <section key={group.title} className="bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-paper-300 bg-paper-200/60 flex items-center gap-2">
                  <Trophy size={16} className="text-bronze-600" />
                  <h2 className="font-editorial text-xl font-semibold text-navy-900">{group.title}</h2>
                </div>
                <div className="divide-y divide-paper-200">
                  {group.items.map((item) => (
                    <div
                      key={item.label}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-paper-100"
                    >
                      <div>
                        <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold">
                          {item.label}
                        </div>
                        <div className="text-sm font-medium text-navy-900 mt-0.5">
                          {item.playerId ? (
                            <Link to={`/players/${item.playerId}`} className="hover:text-pitch-700">
                              {item.playerName}
                            </Link>
                          ) : (
                            item.playerName
                          )}{' '}
                          <span className="text-ink-500 font-normal">({item.team})</span>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <div className="stat-value text-2xl font-semibold text-navy-900">{item.value}</div>
                        <div className="text-xs text-ink-500">{item.context}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
