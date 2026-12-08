import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { ArrowRight, Trophy, ChartLineUp, Medal, Compass } from '@phosphor-icons/react';
import {
  getAllPlayers,
  getAllTeams,
  getPlayerById,
  getSeason2026Leaders,
  getLegends,
} from '../services/cricketDataService';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat } from '../utils/formatters';

const FEATURED_ACTIVE_IDS = [
  'virat-kohli',
  'shubman-gill',
  'vaibhav-sooryavanshi',
  'jasprit-bumrah',
  'kagiso-rabada',
  'bhuvneshwar-kumar',
  'suryakumar-yadav',
  'kl-rahul',
];

const SPOTLIGHT_TABS = [
  { id: 'runs', label: 'Highest Run Scorers (2026)' },
  { id: 'wickets', label: 'Leading Wicket Takers (2026)' },
  { id: 'strikeRate', label: 'Best Strike Rates (2026)' },
  { id: 'economy', label: 'Best Bowling Economy (2026)' },
  { id: 'mvp', label: 'Most Valuable Performers' },
];

export function HomePage() {
  const [spotlightTab, setSpotlightTab] = useState('runs');

  const allPlayers = useMemo(() => getAllPlayers(), []);
  const teams = useMemo(() => getAllTeams(), []);
  const legends = useMemo(() => getLegends(), []);
  const seasonLeaders = useMemo(() => getSeason2026Leaders(), []);

  const featuredPlayers = useMemo(
    () => FEATURED_ACTIVE_IDS.map((id) => getPlayerById(id)).filter(Boolean),
    []
  );

  const previewLegends = useMemo(() => {
    const priority = [
      'ms-dhoni',
      'virat-kohli',
      'rohit-sharma',
      'ab-de-villiers',
      'chris-gayle',
      'suresh-raina',
      'lasith-malinga',
      'shane-watson',
      'david-warner',
      'andre-russell',
    ];
    return priority.map((id) => legends.find((l) => l.id === id)).filter(Boolean);
  }, [legends]);

  const spotlightData = useMemo(() => {
    if (spotlightTab === 'runs') {
      return seasonLeaders.batting.slice(0, 7).map((b) => ({
        playerId: b.playerId,
        name: b.name,
        team: b.team,
        season: 'IPL 2026',
        metricLabel: 'Runs',
        value: b.runs,
        secondary: `Avg ${b.average.toFixed(2)} · SR ${b.strikeRate.toFixed(1)}`,
      }));
    }
    if (spotlightTab === 'wickets') {
      return seasonLeaders.bowling.slice(0, 7).map((w) => ({
        playerId: w.playerId,
        name: w.name,
        team: w.team,
        season: 'IPL 2026',
        metricLabel: 'Wickets',
        value: w.wickets,
        secondary: `Avg ${w.average.toFixed(2)}${w.economy ? ` · Econ ${w.economy.toFixed(2)}` : ''}`,
      }));
    }
    if (spotlightTab === 'strikeRate') {
      return [...seasonLeaders.batting]
        .sort((a, b) => b.strikeRate - a.strikeRate)
        .slice(0, 7)
        .map((b) => ({
          playerId: b.playerId,
          name: b.name,
          team: b.team,
          season: 'IPL 2026',
          metricLabel: 'Strike Rate',
          value: b.strikeRate,
          secondary: `${b.runs} runs in ${b.matches} matches`,
        }));
    }
    if (spotlightTab === 'economy') {
      return seasonLeaders.bowling
        .filter((w) => w.economy !== null)
        .sort((a, b) => a.economy - b.economy)
        .slice(0, 7)
        .map((w) => ({
          playerId: w.playerId,
          name: w.name,
          team: w.team,
          season: 'IPL 2026',
          metricLabel: 'Economy',
          value: w.economy,
          secondary: `${w.wickets} wkts · Avg ${w.average.toFixed(2)}`,
        }));
    }
    return [
      { playerId: 'virat-kohli', name: 'Virat Kohli', team: 'RCB', season: 'IPL 2026 Final POTM', metricLabel: 'Runs', value: 675, secondary: 'Avg 56.25 · 75 off 42 in Final' },
      { playerId: 'vaibhav-sooryavanshi', name: 'Vaibhav Sooryavanshi', team: 'RR', season: 'IPL 2026 Orange Cap', metricLabel: 'Runs', value: 776, secondary: 'SR 237.31 · Youngest Orange Cap' },
      { playerId: 'kagiso-rabada', name: 'Kagiso Rabada', team: 'GT', season: 'IPL 2026 Purple Cap', metricLabel: 'Wickets', value: 29, secondary: 'Avg 21.59 across 17 matches' },
      { playerId: 'suryakumar-yadav', name: 'Suryakumar Yadav', team: 'MI', season: 'IPL 2025 MVP', metricLabel: 'Runs', value: 717, secondary: 'Avg 65.18 · SR 167.92' },
      { playerId: 'sunil-narine', name: 'Sunil Narine', team: 'KKR', season: '3x IPL MVP', metricLabel: 'Wickets', value: 207, secondary: 'Career Econ 6.79 · 1,820 runs' },
      { playerId: 'sai-sudharsan', name: 'B. Sai Sudharsan', team: 'GT', season: 'IPL 2025 Orange Cap', metricLabel: 'Runs', value: 759, secondary: '722 runs in 2026 · 48.37 career avg' },
    ];
  }, [spotlightTab, seasonLeaders]);

  const leadScorer = featuredPlayers[0]; // Virat Kohli
  const secondaryFeatured = featuredPlayers.slice(1);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-navy-950 text-paper-50 border-b border-navy-800 overflow-hidden">
        <img
          src="/images/stadium-hero.jpg"
          alt="Floodlit cricket stadium during a night fixture"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-navy-950/75" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            {/* Editorial Masthead */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 border border-navy-600 bg-navy-900/90 px-3 py-1 rounded-xs text-[11px] uppercase tracking-[0.16em] text-paper-300 font-medium">
                <span className="w-2 h-2 rounded-xs bg-pitch-500" />
                <span>IPL 2026 Complete &amp; 2008–2026 Archive</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-paper-50 leading-[1.04]">
                THE GAME, DECODED.
              </h1>

              <p className="text-base sm:text-lg text-paper-300 max-w-2xl leading-relaxed">
                Explore the numbers behind every innings, every player, and every defining moment of IPL cricket.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/players"
                  className="inline-flex items-center gap-2 bg-pitch-600 hover:bg-pitch-500 text-paper-50 px-5 py-3 rounded-sm text-sm font-medium border border-pitch-500 transition-colors"
                >
                  <span>Explore Players</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/legends"
                  className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-bronze-200 px-5 py-3 rounded-sm text-sm font-medium border border-bronze-700/70 transition-colors"
                >
                  <span>Discover Legends</span>
                </Link>
              </div>
            </div>

            {/* Right-hand Season 2026 Editorial Ledger */}
            <div className="lg:col-span-5 bg-navy-900/95 border border-navy-700 rounded-sm p-5 sm:p-6">
              <div className="flex items-center justify-between pb-3 border-b border-navy-700">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-paper-400">
                  IPL 2026 Season Ledger
                </span>
                <Link to="/teams" className="text-xs text-pitch-500 hover:text-paper-50 font-medium">
                  Full Standings
                </Link>
              </div>

              <div className="divide-y divide-navy-800 text-sm">
                <div className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-paper-400">Champions</div>
                    <div className="font-medium text-paper-50 mt-0.5">Royal Challengers Bengaluru</div>
                  </div>
                  <span className="stat-value text-xs px-2 py-1 bg-pitch-700/40 border border-pitch-600 text-paper-50 rounded-xs">
                    Beat GT by 5 wkts
                  </span>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-paper-400">Orange Cap</div>
                    <Link to="/players/vaibhav-sooryavanshi" className="font-medium text-paper-50 hover:text-bronze-200 mt-0.5 block">
                      Vaibhav Sooryavanshi (RR)
                    </Link>
                  </div>
                  <div className="text-right">
                    <div className="stat-value text-base font-semibold text-bronze-500">776</div>
                    <div className="stat-value text-[11px] text-paper-400">SR 237.31</div>
                  </div>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-paper-400">Purple Cap</div>
                    <Link to="/players/kagiso-rabada" className="font-medium text-paper-50 hover:text-bronze-200 mt-0.5 block">
                      Kagiso Rabada (GT)
                    </Link>
                  </div>
                  <div className="text-right">
                    <div className="stat-value text-base font-semibold text-pitch-500">29 wkts</div>
                    <div className="stat-value text-[11px] text-paper-400">Avg 21.59</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel="IPL 2026 & All-Time (2008–2026)"
        contextNote={`${allPlayers.length} verified player records indexed`}
      />

      {/* FEATURED STATISTICS (Asymmetrical Editorial Layout — NOT 6 identical cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-paper-300">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-700">
              Benchmark Metrics
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
              Tournament Scale &amp; All-Time Milestones
            </h2>
          </div>
          <Link
            to="/statistics"
            className="text-sm font-medium text-navy-900 hover:text-pitch-700 inline-flex items-center gap-1.5"
          >
            <span>Explore Leaderboards</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Primary Landmark Stat: Most Runs */}
          <Link
            to="/players/virat-kohli"
            className="lg:col-span-5 bg-navy-900 text-paper-50 p-6 sm:p-8 rounded-sm border border-navy-800 flex flex-col justify-between hover:border-pitch-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.14em] text-paper-400 font-medium">
                All-Time Leading Run-Scorer
              </span>
              <TeamBadge teamId="RCB" />
            </div>
            <div className="my-6">
              <div className="stat-value text-5xl sm:text-6xl font-semibold text-paper-50">9,336</div>
              <div className="text-sm text-paper-300 mt-2">
                Virat Kohli · 283 matches · 9 centuries · 68 fifties
              </div>
            </div>
            <div className="pt-4 border-t border-navy-700 flex items-center justify-between text-xs text-paper-400">
              <span>Career Average: 40.42</span>
              <span>2008–2026</span>
            </div>
          </Link>

          {/* Middle Column: Most Wickets + Paired Platform Coverage */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Most Wickets */}
            <Link
              to="/players/yuzvendra-chahal"
              className="sm:col-span-2 bg-paper-50 border border-paper-300 p-5 sm:p-6 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-navy-700 transition-colors"
            >
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-ink-500 font-semibold">
                  All-Time Leading Wicket-Taker
                </div>
                <div className="font-editorial text-xl font-semibold text-navy-900 mt-1">
                  Yuzvendra Chahal
                </div>
                <div className="text-xs text-ink-500 mt-0.5">
                  189 matches · Economy 8.05 · Strike Rate 17.3 · BBI 5/40
                </div>
              </div>
              <div className="sm:text-right">
                <div className="stat-value text-4xl font-semibold text-pitch-700">233</div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Career Wickets</div>
              </div>
            </Link>

            {/* Total Players */}
            <Link
              to="/players"
              className="bg-paper-50 border border-paper-300 p-5 rounded-sm hover:border-navy-700 transition-colors"
            >
              <div className="text-[11px] uppercase tracking-[0.14em] text-ink-500 font-semibold">
                Total Players Indexed
              </div>
              <div className="stat-value text-3xl font-semibold text-navy-900 mt-2">
                {allPlayers.length}
              </div>
              <p className="text-xs text-ink-500 mt-1.5">
                Verified IPL 2026 squad members &amp; historical legends
              </p>
            </Link>

            {/* Total Teams */}
            <Link
              to="/teams"
              className="bg-paper-50 border border-paper-300 p-5 rounded-sm hover:border-navy-700 transition-colors"
            >
              <div className="text-[11px] uppercase tracking-[0.14em] text-ink-500 font-semibold">
                Active IPL Franchises
              </div>
              <div className="stat-value text-3xl font-semibold text-navy-900 mt-2">
                {teams.length}
              </div>
              <p className="text-xs text-ink-500 mt-1.5">
                Full 2026 league standings, rosters &amp; net run rates
              </p>
            </Link>
          </div>
        </div>

        {/* Bottom Horizontal Record Strip: Highest Individual & Highest Team Score */}
        <div className="mt-4 bg-paper-50 border border-paper-300 rounded-sm grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-paper-300">
          <Link
            to="/players/chris-gayle"
            className="p-5 flex items-center justify-between gap-4 hover:bg-paper-200/50 transition-colors"
          >
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-ink-500 font-semibold">
                Highest Individual Score
              </div>
              <div className="text-sm font-medium text-navy-900 mt-1">
                Chris Gayle · RCB vs Pune Warriors (2013)
              </div>
              <div className="text-xs text-ink-500">66 balls · 17 sixes · 13 fours · 30-ball century</div>
            </div>
            <div className="stat-value text-3xl font-semibold text-navy-900 shrink-0">175*</div>
          </Link>

          <Link
            to="/teams/SRH"
            className="p-5 flex items-center justify-between gap-4 hover:bg-paper-200/50 transition-colors"
          >
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-ink-500 font-semibold">
                Highest Team Innings Total
              </div>
              <div className="text-sm font-medium text-navy-900 mt-1">
                Sunrisers Hyderabad · vs RCB at Bengaluru (2024)
              </div>
              <div className="text-xs text-ink-500">20 overs · 22 sixes · 19 fours</div>
            </div>
            <div className="stat-value text-3xl font-semibold text-navy-900 shrink-0">287/3</div>
          </Link>
        </div>
      </section>

      {/* FEATURED PLAYERS (Split Showcase + Structured Table) */}
      <section className="border-t border-paper-300 bg-paper-50 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-paper-300">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-700">
                Active Roster Watch
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
                Featured IPL 2026 Performers
              </h2>
            </div>
            <Link
              to="/players"
              className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-paper-50 px-4 py-2 rounded-sm text-sm font-medium transition-colors self-start sm:self-auto"
            >
              <span>View All Players</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Editorial Feature Card for Lead Active Player */}
            {leadScorer && (
              <Link
                to={`/players/${leadScorer.id}`}
                className="lg:col-span-4 bg-paper-100 border border-paper-300 rounded-sm p-6 hover:border-navy-700 transition-colors block"
              >
                <div className="flex items-start gap-4">
                  <PlayerAvatar player={leadScorer} size="lg" />
                  <div className="min-w-0">
                    <TeamBadge teamId={leadScorer.currentTeam} />
                    <h3 className="font-editorial text-2xl font-semibold text-navy-900 mt-2">
                      {leadScorer.name}
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {leadScorer.role} · {leadScorer.nationality}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-ink-700 mt-4 leading-relaxed">
                  {leadScorer.biography}
                </p>

                <div className="mt-5 pt-4 border-t border-paper-300 grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">Matches</div>
                    <div className="stat-value text-lg font-semibold text-navy-900">
                      {formatStat(leadScorer.battingStats.matches)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">Career Runs</div>
                    <div className="stat-value text-lg font-semibold text-pitch-700">
                      {formatStat(leadScorer.battingStats.runs)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">Average</div>
                    <div className="stat-value text-lg font-semibold text-navy-900">
                      {formatStat(leadScorer.battingStats.average, 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">Strike Rate</div>
                    <div className="stat-value text-lg font-semibold text-navy-900">
                      {formatStat(leadScorer.battingStats.strikeRate, 2)}
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Structured Data Table for Featured Active Players */}
            <div className="lg:col-span-8 border border-paper-300 rounded-sm bg-paper-50 overflow-hidden">
              <div className="overflow-x-auto data-scroll">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-paper-300 bg-paper-200/70 text-[11px] uppercase tracking-wider text-ink-500">
                      <th className="py-3 px-4 font-semibold">Player</th>
                      <th className="py-3 px-3 font-semibold">Team</th>
                      <th className="py-3 px-3 font-semibold text-right">Mat</th>
                      <th className="py-3 px-3 font-semibold text-right">Runs</th>
                      <th className="py-3 px-3 font-semibold text-right">Avg</th>
                      <th className="py-3 px-3 font-semibold text-right">SR</th>
                      <th className="py-3 px-4 font-semibold text-right">Wkts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 text-sm">
                    {secondaryFeatured.map((player) => (
                      <tr key={player.id} className="hover:bg-paper-100 transition-colors">
                        <td className="py-3 px-4">
                          <Link to={`/players/${player.id}`} className="flex items-center gap-3 group">
                            <PlayerAvatar player={player} size="sm" />
                            <div>
                              <div className="font-medium text-navy-900 group-hover:text-pitch-700">
                                {player.name}
                              </div>
                              <div className="text-xs text-ink-500">
                                {player.role} · {player.nationality}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="py-3 px-3">
                          <TeamBadge teamId={player.currentTeam} />
                        </td>
                        <td className="py-3 px-3 text-right stat-value text-ink-700">
                          {formatStat(player.battingStats.matches)}
                        </td>
                        <td className="py-3 px-3 text-right stat-value font-semibold text-navy-900">
                          {formatStat(player.battingStats.runs)}
                        </td>
                        <td className="py-3 px-3 text-right stat-value text-ink-700">
                          {formatStat(player.battingStats.average, 2)}
                        </td>
                        <td className="py-3 px-3 text-right stat-value text-ink-700">
                          {formatStat(player.battingStats.strikeRate, 2)}
                        </td>
                        <td className="py-3 px-4 text-right stat-value text-pitch-700 font-medium">
                          {player.bowlingStats.wickets > 0 ? formatStat(player.bowlingStats.wickets) : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PERFORMANCE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-paper-300">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-700">
              Performance Spotlight
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
              Season 2026 Leaders &amp; Value Benchmarks
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Spotlight categories">
            {SPOTLIGHT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={spotlightTab === tab.id}
                onClick={() => setSpotlightTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  spotlightTab === tab.id
                    ? 'bg-navy-900 text-paper-50 border-navy-900'
                    : 'bg-paper-50 text-ink-700 border-paper-300 hover:border-navy-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Chart */}
          <div className="lg:col-span-6 bg-paper-50 border border-paper-300 rounded-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-navy-900 flex items-center gap-2">
                <ChartLineUp size={16} className="text-pitch-700" />
                <span>{SPOTLIGHT_TABS.find((t) => t.id === spotlightTab)?.label}</span>
              </h3>
              <span className="text-[11px] font-mono text-ink-500">IPL 2026 / Verified</span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={spotlightData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={132}
                    tick={{ fontSize: 11, fill: '#0F1828', fontWeight: 500 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F1828',
                      border: '1px solid #21314E',
                      borderRadius: '4px',
                      color: '#FAF8F4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 2, 2, 0]} barSize={20}>
                    {spotlightData.map((entry, idx) => (
                      <Cell key={entry.name} fill={idx === 0 ? '#1B6B4D' : '#21314E'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Context Table */}
          <div className="lg:col-span-6 bg-paper-50 border border-paper-300 rounded-sm divide-y divide-paper-200">
            {spotlightData.map((row, index) => (
              <div key={row.name} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="stat-value text-xs font-semibold text-ink-500 w-5">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    {row.playerId ? (
                      <Link
                        to={`/players/${row.playerId}`}
                        className="font-medium text-navy-900 hover:text-pitch-700 truncate block"
                      >
                        {row.name}
                      </Link>
                    ) : (
                      <div className="font-medium text-navy-900 truncate">{row.name}</div>
                    )}
                    <div className="text-xs text-ink-500 truncate">
                      {row.season} · {row.secondary}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <TeamBadge teamId={row.team} />
                  <div className="text-right min-w-[60px]">
                    <div className="stat-value text-base font-semibold text-navy-900">
                      {typeof row.value === 'number' && !Number.isInteger(row.value)
                        ? row.value.toFixed(2)
                        : row.value}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-500">
                      {row.metricLabel}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IPL LEGENDS ARCHIVAL PREVIEW */}
      <section className="relative bg-navy-950 text-paper-50 border-t border-bronze-700/40 overflow-hidden">
        <img
          src="/images/stadium-archive.jpg"
          alt="Narendra Modi Stadium twilight archive backdrop"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-navy-700">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-bronze-500 font-semibold">
                <Medal size={15} />
                <span>IPL Historical Archive · 2008–2026</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50">
                The Hall of Legends
              </h2>
              <p className="text-sm sm:text-base text-paper-300 max-w-2xl leading-relaxed">
                Dedicated archival dossiers honoring the captains, finishers, pace spearheads, and boundary-breakers
                whose records shaped nineteen seasons of IPL cricket.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                to="/legends"
                className="inline-flex items-center gap-2 bg-bronze-600 hover:bg-bronze-500 text-navy-950 font-semibold px-5 py-3 rounded-sm text-xs sm:text-sm tracking-wider uppercase transition-colors"
              >
                <span>ENTER THE HALL OF LEGENDS</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {previewLegends.map((legend) => (
              <Link
                key={legend.id}
                to={legend.id === 'ms-dhoni' ? '/legends#ms-dhoni-feature' : `/players/${legend.id}`}
                className="bg-navy-900/90 border border-navy-700 hover:border-bronze-500/80 rounded-sm p-4 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <PlayerAvatar player={legend} size="md" theme="dark" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-editorial text-lg font-semibold text-paper-50 truncate">
                        {legend.name}
                      </span>
                      <span className="stat-value text-[11px] text-bronze-500 shrink-0">
                        {legend.legendEra}
                      </span>
                    </div>
                    <div className="text-xs text-paper-300 truncate">{legend.legendTitle}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="stat-value text-sm font-semibold text-bronze-200">
                    {legend.role === 'Bowler' || legend.id === 'sunil-narine'
                      ? `${legend.bowlingStats.wickets} wkts`
                      : `${formatStat(legend.battingStats.runs)} runs`}
                  </div>
                  <div className="stat-value text-[11px] text-paper-400">
                    {legend.battingStats.matches} matches
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Quick Platform Jump Strip */}
          <div className="mt-10 pt-8 border-t border-navy-800 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/compare"
              className="bg-navy-900 border border-navy-700 hover:border-pitch-500 p-5 rounded-sm flex items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <Compass size={22} className="text-pitch-500 shrink-0" />
                <div>
                  <div className="font-medium text-paper-50">Head-to-Head Player Comparison</div>
                  <div className="text-xs text-paper-400">Compare career totals, season trajectories, and radar metrics</div>
                </div>
              </div>
              <ArrowRight size={16} className="text-paper-300 shrink-0" />
            </Link>

            <Link
              to="/teams"
              className="bg-navy-900 border border-navy-700 hover:border-pitch-500 p-5 rounded-sm flex items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <Trophy size={22} className="text-bronze-500 shrink-0" />
                <div>
                  <div className="font-medium text-paper-50">Franchise Intelligence &amp; Standings</div>
                  <div className="text-xs text-paper-400">Explore all 10 IPL 2026 squads, NRR breakdowns, and coaching staff</div>
                </div>
              </div>
              <ArrowRight size={16} className="text-paper-300 shrink-0" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
