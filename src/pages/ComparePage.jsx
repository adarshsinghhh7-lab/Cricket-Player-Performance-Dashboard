import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Scales, Plus, X } from '@phosphor-icons/react';
import { getAllPlayers, getPlayerById } from '../services/cricketDataService';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat, buildComparisonDiff } from '../utils/formatters';

const PRESETS = [
  { label: 'Virat Kohli vs Rohit Sharma', p1: 'virat-kohli', p2: 'rohit-sharma' },
  { label: 'MS Dhoni vs Rishabh Pant', p1: 'ms-dhoni', p2: 'rishabh-pant' },
  { label: 'Jasprit Bumrah vs Lasith Malinga', p1: 'jasprit-bumrah', p2: 'lasith-malinga' },
  { label: 'Andre Russell vs Hardik Pandya', p1: 'andre-russell', p2: 'hardik-pandya' },
];

const PLAYER_COLORS = ['#0F1828', '#1B6B4D', '#A67C37'];

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const allPlayers = useMemo(
    () =>
      getAllPlayers()
        .filter((p) => p.battingStats.matches !== null || p.bowlingStats.wickets !== null)
        .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const p1Id = searchParams.get('p1') || 'virat-kohli';
  const p2Id = searchParams.get('p2') || 'rohit-sharma';
  const p3Id = searchParams.get('p3') || '';

  const p1 = useMemo(() => getPlayerById(p1Id) || allPlayers[0], [p1Id, allPlayers]);
  const p2 = useMemo(() => getPlayerById(p2Id) || allPlayers[1], [p2Id, allPlayers]);
  const p3 = useMemo(() => (p3Id ? getPlayerById(p3Id) : null), [p3Id]);

  const selectedPlayers = useMemo(() => [p1, p2, p3].filter(Boolean), [p1, p2, p3]);

  function setPlayerParam(key, id) {
    const next = new URLSearchParams(searchParams);
    if (!id) {
      next.delete(key);
    } else {
      next.set(key, id);
    }
    setSearchParams(next, { replace: true });
  }

  function applyPreset(preset) {
    setSearchParams({ p1: preset.p1, p2: preset.p2 }, { replace: true });
  }

  // Radar normalized data (0-100 scale relative to IPL benchmarks)
  const radarData = useMemo(() => {
    const normalize = (val, max) => {
      if (val === null || val === undefined) return 0;
      return Math.min(100, Math.round((val / max) * 100));
    };

    const dimensions = [
      { metric: 'Runs', fn: (p) => normalize(p.battingStats.runs, 9400) },
      { metric: 'Bat Avg', fn: (p) => normalize(p.battingStats.average, 50) },
      { metric: 'Strike Rate', fn: (p) => normalize(p.battingStats.strikeRate, 185) },
      { metric: 'Sixes', fn: (p) => normalize(p.battingStats.sixes, 360) },
      { metric: 'Wickets', fn: (p) => normalize(p.bowlingStats.wickets, 235) },
      { metric: 'Catches', fn: (p) => normalize(p.fieldingStats.catches, 160) },
    ];

    return dimensions.map((d) => {
      const row = { metric: d.metric };
      selectedPlayers.forEach((p, idx) => {
        row[`p${idx}`] = d.fn(p);
      });
      return row;
    });
  }, [selectedPlayers]);

  const barComparisonData = useMemo(() => {
    return [
      {
        label: 'Matches',
        ...Object.fromEntries(selectedPlayers.map((p, idx) => [`p${idx}`, p.battingStats.matches || 0])),
      },
      {
        label: 'Fifties',
        ...Object.fromEntries(selectedPlayers.map((p, idx) => [`p${idx}`, p.battingStats.fifties || 0])),
      },
      {
        label: 'Sixes',
        ...Object.fromEntries(selectedPlayers.map((p, idx) => [`p${idx}`, p.battingStats.sixes || 0])),
      },
      {
        label: 'Wickets',
        ...Object.fromEntries(selectedPlayers.map((p, idx) => [`p${idx}`, p.bowlingStats.wickets || 0])),
      },
    ];
  }, [selectedPlayers]);

  // Season-wise trajectory comparison when at least 2 selected players share seasons
  const seasonOverlapData = useMemo(() => {
    const withSeasons = selectedPlayers.filter((p) => p.seasonWise && p.seasonWise.length > 0);
    if (withSeasons.length < 2) return [];
    const seasons = Array.from(
      new Set(withSeasons.flatMap((p) => p.seasonWise.map((s) => s.season)))
    ).sort();
    return seasons.map((yr) => {
      const row = { season: yr };
      selectedPlayers.forEach((p, idx) => {
        const entry = p.seasonWise?.find((s) => s.season === yr);
        if (entry && entry.runs !== undefined) {
          row[`p${idx}`] = entry.runs;
        }
      });
      return row;
    });
  }, [selectedPlayers]);

  const comparisonRows = [
    { section: 'Batting (Career Totals)', label: 'Matches', get: (p) => p.battingStats.matches, dec: null },
    { section: 'Batting (Career Totals)', label: 'Runs', get: (p) => p.battingStats.runs, dec: null },
    { section: 'Batting (Career Totals)', label: 'Batting Average', get: (p) => p.battingStats.average, dec: 2 },
    { section: 'Batting (Career Totals)', label: 'Strike Rate', get: (p) => p.battingStats.strikeRate, dec: 2 },
    { section: 'Batting (Career Totals)', label: 'Highest Score', get: (p) => p.battingStats.highestScore, dec: null, noDiff: true },
    { section: 'Batting (Career Totals)', label: 'Centuries (100s)', get: (p) => p.battingStats.hundreds, dec: null },
    { section: 'Batting (Career Totals)', label: 'Half-Centuries (50s)', get: (p) => p.battingStats.fifties, dec: null },
    { section: 'Batting (Career Totals)', label: 'Sixes', get: (p) => p.battingStats.sixes, dec: null },
    { section: 'Batting (Career Totals)', label: 'Fours', get: (p) => p.battingStats.fours, dec: null },
    { section: 'Bowling (Career Totals)', label: 'Wickets', get: (p) => p.bowlingStats.wickets, dec: null },
    { section: 'Bowling (Career Totals)', label: 'Bowling Average', get: (p) => p.bowlingStats.average, dec: 2, lowerIsBetter: true },
    { section: 'Bowling (Career Totals)', label: 'Economy Rate', get: (p) => p.bowlingStats.economy, dec: 2, lowerIsBetter: true },
    { section: 'Bowling (Career Totals)', label: 'Bowling Strike Rate', get: (p) => p.bowlingStats.strikeRate, dec: 1, lowerIsBetter: true },
    { section: 'Bowling (Career Totals)', label: 'Best Figures', get: (p) => p.bowlingStats.bestFigures, dec: null, noDiff: true },
    { section: 'Fielding (Career Totals)', label: 'Catches', get: (p) => p.fieldingStats.catches, dec: null },
    { section: 'Fielding (Career Totals)', label: 'Stumpings', get: (p) => p.fieldingStats.stumpings, dec: null },
  ];

  const hasSeason2026Any = selectedPlayers.some((p) => p.season2026Stats);

  return (
    <div className="min-h-screen bg-paper-100">
      <section className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-500">
            Analytical Comparison Engine
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50 mt-1 flex items-center gap-3">
            <Scales size={30} className="text-pitch-500 shrink-0" />
            <span>Head-to-Head Player Comparison</span>
          </h1>
          <p className="text-sm text-paper-300 mt-1.5 max-w-2xl">
            Compare two or three IPL players across career totals, IPL 2026 season benchmarks, normalized skill radar
            profiles, and season-by-season trajectories.
          </p>

          {/* Preset Matchups */}
          <div className="mt-5 flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 text-xs font-medium bg-navy-900 hover:bg-navy-800 border border-navy-700 hover:border-pitch-500 text-paper-200 rounded-sm transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel="Career Totals (2008–2026) vs. IPL 2026 Snapshot"
        contextNote="Shareable URL state via query parameters"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Player Selectors */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'p1', label: 'Player A', value: p1?.id, color: PLAYER_COLORS[0], player: p1 },
            { key: 'p2', label: 'Player B', value: p2?.id, color: PLAYER_COLORS[1], player: p2 },
          ].map((slot) => (
            <div key={slot.key} className="bg-paper-50 border border-paper-300 rounded-sm p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: slot.color }} />
                  <span>{slot.label}</span>
                </span>
                {slot.player && <TeamBadge teamId={slot.player.currentTeam} />}
              </div>

              <select
                value={slot.value}
                onChange={(e) => setPlayerParam(slot.key, e.target.value)}
                aria-label={`Select ${slot.label}`}
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-2 text-sm font-medium text-navy-900 focus:outline-none focus:border-navy-700"
              >
                {allPlayers.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name} ({pl.currentTeam})
                  </option>
                ))}
              </select>

              {slot.player && (
                <Link to={`/players/${slot.player.id}`} className="flex items-center gap-3 pt-1 group">
                  <PlayerAvatar player={slot.player} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-900 group-hover:text-pitch-700 truncate">
                      {slot.player.name}
                    </div>
                    <div className="text-xs text-ink-500 truncate">
                      {slot.player.role} · {slot.player.nationality}
                    </div>
                  </div>
                </Link>
              )}
            </div>
          ))}

          {/* Optional 3rd Player */}
          <div className="bg-paper-50 border border-paper-300 rounded-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: PLAYER_COLORS[2] }} />
                <span>Player C (Optional)</span>
              </span>
              {p3 && (
                <button
                  type="button"
                  onClick={() => setPlayerParam('p3', '')}
                  className="text-xs text-ink-500 hover:text-navy-900 inline-flex items-center gap-1"
                >
                  <X size={12} />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {p3 ? (
              <>
                <select
                  value={p3.id}
                  onChange={(e) => setPlayerParam('p3', e.target.value)}
                  aria-label="Select Player C"
                  className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-2 text-sm font-medium text-navy-900"
                >
                  {allPlayers.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name} ({pl.currentTeam})
                    </option>
                  ))}
                </select>
                <Link to={`/players/${p3.id}`} className="flex items-center gap-3 pt-1 group">
                  <PlayerAvatar player={p3} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-900 group-hover:text-pitch-700 truncate">
                      {p3.name}
                    </div>
                    <div className="text-xs text-ink-500 truncate">
                      {p3.role} · {p3.nationality}
                    </div>
                  </div>
                </Link>
              </>
            ) : (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setPlayerParam('p3', 'ms-dhoni')}
                  className="w-full py-2.5 px-3 border border-dashed border-paper-400 hover:border-navy-700 rounded-sm text-xs font-medium text-ink-700 inline-flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Add 3rd Player to Compare</span>
                </button>
                <p className="text-[11px] text-ink-500 mt-2">
                  Two-player mode shows direct statistical differences; three-player mode overlays multi-way radar &amp; bar charts.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Visual Charts Row: Radar + Bar */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-paper-50 border border-paper-300 rounded-sm p-5">
            <h2 className="font-editorial text-xl font-semibold text-navy-900">
              Multi-Dimensional Skill Radar
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              Normalized 0–100 index relative to IPL all-time category benchmarks
            </p>
            <div className="h-72 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#DBD4C7" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#0F1828', fontWeight: 500 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  {selectedPlayers.map((p, idx) => (
                    <Radar
                      key={p.id}
                      name={p.name}
                      dataKey={`p${idx}`}
                      stroke={PLAYER_COLORS[idx]}
                      fill={PLAYER_COLORS[idx]}
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 bg-paper-50 border border-paper-300 rounded-sm p-5">
            <h2 className="font-editorial text-xl font-semibold text-navy-900">
              Volume &amp; Impact Comparison
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              Career totals across appearances, half-centuries, sixes, and wickets
            </p>
            <div className="h-72 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barComparisonData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#0F1828' }} />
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
                  {selectedPlayers.map((p, idx) => (
                    <Bar
                      key={p.id}
                      name={p.name}
                      dataKey={`p${idx}`}
                      fill={PLAYER_COLORS[idx]}
                      radius={[2, 2, 0, 0]}
                      barSize={24}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Season-by-Season Overlap Chart */}
        {seasonOverlapData.length > 0 && (
          <section className="bg-paper-50 border border-paper-300 rounded-sm p-5">
            <h2 className="font-editorial text-xl font-semibold text-navy-900">
              Season-by-Season Run Trajectory
            </h2>
            <p className="text-xs text-ink-500 mt-0.5 mb-4">
              Annual IPL runs compared across shared seasons
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={seasonOverlapData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" />
                  <XAxis dataKey="season" tick={{ fontSize: 11, fill: '#374151' }} />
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
                  {selectedPlayers.map((p, idx) =>
                    p.seasonWise?.some((s) => s.runs !== undefined) ? (
                      <Line
                        key={p.id}
                        type="monotone"
                        name={p.name}
                        dataKey={`p${idx}`}
                        stroke={PLAYER_COLORS[idx]}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        connectNulls
                      />
                    ) : null
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* IPL 2026 Season Snapshot Comparison (Distinct from Career Totals) */}
        {hasSeason2026Any && (
          <section className="bg-pitch-100/50 border border-pitch-600/30 rounded-sm p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-pitch-700 pb-3 border-b border-pitch-600/20">
              IPL 2026 Season Snapshot (Single-Season Context)
            </h2>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedPlayers.map((p) => (
                <div key={p.id} className="bg-paper-50 border border-paper-300 rounded-sm p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-navy-900">{p.name}</span>
                    <TeamBadge teamId={p.currentTeam} />
                  </div>
                  {p.season2026Stats ? (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-ink-500 block">2026 Matches</span>
                        <span className="stat-value font-semibold text-navy-900">
                          {formatStat(p.season2026Stats.matches)}
                        </span>
                      </div>
                      {p.season2026Stats.runs !== undefined ? (
                        <div>
                          <span className="text-ink-500 block">2026 Runs (SR)</span>
                          <span className="stat-value font-semibold text-pitch-700">
                            {p.season2026Stats.runs} ({p.season2026Stats.strikeRate})
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-ink-500 block">2026 Wickets (Econ)</span>
                          <span className="stat-value font-semibold text-pitch-700">
                            {p.season2026Stats.wickets} ({p.season2026Stats.economy ?? 'N/A'})
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-500 mt-3">
                      Single-season 2026 split not highlighted or player retired prior to 2026.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Career Totals Statistical Breakdown Table */}
        <section className="bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-paper-300 bg-paper-200/60 flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-navy-900">
              Career Totals Side-by-Side (2008–2026)
            </h2>
            <span className="text-xs text-ink-500">All-time cumulative IPL figures</span>
          </div>

          <div className="overflow-x-auto data-scroll">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-paper-300 bg-paper-100 text-[11px] uppercase tracking-wider text-ink-500">
                  <th className="py-3 px-4 font-semibold">Metric</th>
                  {selectedPlayers.map((p, idx) => (
                    <th key={p.id} className="py-3 px-4 font-semibold text-right">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-xs" style={{ backgroundColor: PLAYER_COLORS[idx] }} />
                        <span>{p.name}</span>
                      </span>
                    </th>
                  ))}
                  {selectedPlayers.length === 2 && (
                    <th className="py-3 px-4 font-semibold text-right">Difference (A vs B)</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200">
                {comparisonRows.map((row) => {
                  const valA = row.get(selectedPlayers[0]);
                  const valB = row.get(selectedPlayers[1]);
                  const diff =
                    selectedPlayers.length === 2 && !row.noDiff
                      ? buildComparisonDiff(valA, valB, row.lowerIsBetter)
                      : null;

                  return (
                    <tr key={row.label} className="hover:bg-paper-100">
                      <td className="py-3 px-4">
                        <span className="font-medium text-navy-900">{row.label}</span>
                        <span className="block text-[10px] uppercase tracking-wider text-ink-400">
                          {row.section}
                        </span>
                      </td>
                      {selectedPlayers.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-right stat-value font-semibold text-navy-900">
                          {formatStat(row.get(p), row.dec)}
                        </td>
                      ))}
                      {selectedPlayers.length === 2 && (
                        <td className="py-3 px-4 text-right stat-value text-xs">
                          {diff ? (
                            <span
                              className={
                                diff.leader === 'A'
                                  ? 'text-navy-900 font-semibold'
                                  : diff.leader === 'B'
                                  ? 'text-pitch-700 font-semibold'
                                  : 'text-ink-500'
                              }
                            >
                              {diff.leader === 'A'
                                ? `${selectedPlayers[0].name.split(' ').pop()} (${diff.diffText})`
                                : diff.leader === 'B'
                                ? `${selectedPlayers[1].name.split(' ').pop()} (${diff.diffText.replace('-', '+')})`
                                : diff.diffText}
                            </span>
                          ) : (
                            <span className="text-ink-400">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
