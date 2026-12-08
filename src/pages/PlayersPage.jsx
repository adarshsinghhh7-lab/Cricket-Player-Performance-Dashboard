import React, { useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MagnifyingGlass,
  Funnel,
  ArrowsDownUp,
  ArrowCounterClockwise,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import { filterAndSortPlayers, getFilterOptions } from '../services/cricketDataService';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat } from '../utils/formatters';

const PAGE_SIZE = 24;

export function PlayersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('q') || '';
  const team = searchParams.get('team') || 'ALL';
  const nationality = searchParams.get('nationality') || 'ALL';
  const role = searchParams.get('role') || 'ALL';
  const battingStyle = searchParams.get('bat') || 'ALL';
  const bowlingStyle = searchParams.get('bowl') || 'ALL';
  const scope = searchParams.get('scope') || 'ALL';
  const sortBy = searchParams.get('sort') || 'runs';
  const sortDir = searchParams.get('dir') || 'desc';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const filterOptions = useMemo(() => getFilterOptions(), []);

  const players = useMemo(
    () =>
      filterAndSortPlayers({
        search,
        team,
        nationality,
        role,
        battingStyle,
        bowlingStyle,
        scope,
        sortBy,
        sortDir,
      }),
    [search, team, nationality, role, battingStyle, bowlingStyle, scope, sortBy, sortDir]
  );

  const totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedPlayers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return players.slice(start, start + PAGE_SIZE);
  }, [players, safePage]);

  useEffect(() => {
    if (page > totalPages && totalPages >= 1) {
      updateParam('page', '1');
    }
  }, [totalPages]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  }

  function resetAll() {
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters =
    search ||
    team !== 'ALL' ||
    nationality !== 'ALL' ||
    role !== 'ALL' ||
    battingStyle !== 'ALL' ||
    bowlingStyle !== 'ALL' ||
    scope !== 'ALL';

  return (
    <div className="min-h-screen bg-paper-100">
      {/* Header Banner */}
      <div className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-pitch-500">
            Player Database
          </p>
          <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50">
                IPL Player Directory
              </h1>
              <p className="text-sm text-paper-300 mt-1.5 max-w-2xl">
                Verified IPL 2026 franchise squads and historical Hall of Legends profiles. Filter by role,
                handedness, bowling discipline, or sort across career totals.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="stat-value text-xs px-3 py-1.5 bg-navy-900 border border-navy-700 rounded-sm text-paper-200">
                Showing {players.length} Players
              </span>
            </div>
          </div>

          {/* Scope Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: 'All Indexed Players' },
              { id: 'ACTIVE_2026', label: 'IPL 2026 Active Squads' },
              { id: 'LEGENDS', label: 'Hall of Legends' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateParam('scope', tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  scope === tab.id
                    ? 'bg-pitch-600 text-paper-50 border-pitch-500'
                    : 'bg-navy-900 text-paper-300 border-navy-700 hover:text-paper-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DataAttributionBar
        seasonLabel="IPL 2026 Rosters & Career Archive (2008–2026)"
        contextNote="N/A indicates unverified or non-applicable historical split"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter & Sort Controls */}
        <div className="bg-paper-50 border border-paper-300 rounded-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Box */}
            <div className="relative flex-1">
              <MagnifyingGlass
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search player name, team, or nationality..."
                aria-label="Search players by name"
                className="w-full bg-paper-100 border border-paper-300 focus:border-navy-700 rounded-sm pl-9 pr-3 py-2 text-sm text-ink-900 focus:outline-none"
              />
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-ink-500 flex items-center gap-1 shrink-0">
                <ArrowsDownUp size={14} />
                <span>Sort by</span>
              </label>
              <select
                value={sortBy}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Sort players by metric"
                className="bg-paper-100 border border-paper-300 rounded-sm px-3 py-2 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="runs">Runs</option>
                <option value="wickets">Wickets</option>
                <option value="average">Batting Average</option>
                <option value="strikeRate">Strike Rate</option>
                <option value="matches">Matches</option>
                <option value="name">Name (A–Z)</option>
              </select>
              <button
                type="button"
                onClick={() => updateParam('dir', sortDir === 'desc' ? 'asc' : 'desc')}
                className="px-3 py-2 bg-paper-100 border border-paper-300 hover:border-navy-700 rounded-sm text-xs font-mono font-medium text-navy-900"
                title="Toggle sort direction"
              >
                {sortDir === 'desc' ? 'DESC' : 'ASC'}
              </button>
            </div>
          </div>

          {/* Granular Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-paper-200">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">
                Franchise
              </label>
              <select
                value={team}
                onChange={(e) => updateParam('team', e.target.value)}
                aria-label="Filter by team"
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="ALL">All Teams</option>
                {filterOptions.teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.shortName} — {t.name}
                  </option>
                ))}
                <option value="Hall of Legends">Hall of Legends (Retired)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">
                Nationality
              </label>
              <select
                value={nationality}
                onChange={(e) => updateParam('nationality', e.target.value)}
                aria-label="Filter by nationality"
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="ALL">All Nationalities</option>
                {filterOptions.nationalities.map((nat) => (
                  <option key={nat} value={nat}>
                    {nat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">
                Playing Role
              </label>
              <select
                value={role}
                onChange={(e) => updateParam('role', e.target.value)}
                aria-label="Filter by role"
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="ALL">All Roles</option>
                {filterOptions.roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">
                Batting Style
              </label>
              <select
                value={battingStyle}
                onChange={(e) => updateParam('bat', e.target.value)}
                aria-label="Filter by batting style"
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="ALL">All Batting Styles</option>
                {filterOptions.battingStyles.map((bs) => (
                  <option key={bs} value={bs}>
                    {bs}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-1">
                Bowling Style
              </label>
              <select
                value={bowlingStyle}
                onChange={(e) => updateParam('bowl', e.target.value)}
                aria-label="Filter by bowling style"
                className="w-full bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-sm text-ink-900 focus:outline-none focus:border-navy-700"
              >
                <option value="ALL">All Bowling Styles</option>
                {filterOptions.bowlingStyles.map((bs) => (
                  <option key={bs} value={bs}>
                    {bs}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t border-paper-200 text-xs">
              <span className="text-ink-500 inline-flex items-center gap-1.5">
                <Funnel size={13} />
                <span>{players.length} matching players</span>
              </span>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 text-navy-900 hover:text-pitch-700 font-medium"
              >
                <ArrowCounterClockwise size={13} />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Results Table */}
        {pagedPlayers.length === 0 ? (
          <div className="mt-6 bg-paper-50 border border-paper-300 rounded-sm p-10 text-center">
            <p className="font-editorial text-xl font-semibold text-navy-900">
              No players match your active criteria
            </p>
            <p className="text-sm text-ink-500 mt-1">
              Broaden your role, team, or bowling style filters to view verified IPL profiles.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 px-4 py-2 bg-navy-900 text-paper-50 text-sm font-medium rounded-sm hover:bg-navy-800"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 bg-paper-50 border border-paper-300 rounded-sm overflow-hidden">
            <div className="overflow-x-auto data-scroll">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 bg-paper-200/80 text-[11px] uppercase tracking-wider text-ink-500">
                    <th className="py-3 px-4 font-semibold">Player</th>
                    <th className="py-3 px-3 font-semibold">Team</th>
                    <th className="py-3 px-3 font-semibold">Role</th>
                    <th className="py-3 px-3 font-semibold">Nationality</th>
                    <th className="py-3 px-3 font-semibold">Style</th>
                    <th className="py-3 px-3 font-semibold text-right">Mat</th>
                    <th className="py-3 px-3 font-semibold text-right">Runs</th>
                    <th className="py-3 px-3 font-semibold text-right">Avg</th>
                    <th className="py-3 px-3 font-semibold text-right">SR</th>
                    <th className="py-3 px-4 font-semibold text-right">Wkts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 text-sm">
                  {pagedPlayers.map((player) => (
                    <tr key={player.id} className="hover:bg-paper-100 transition-colors">
                      <td className="py-3 px-4">
                        <Link to={`/players/${player.id}`} className="flex items-center gap-3 group">
                          <PlayerAvatar player={player} size="sm" />
                          <div className="min-w-0">
                            <div className="font-medium text-navy-900 group-hover:text-pitch-700 flex items-center gap-2">
                              <span className="truncate">{player.name}</span>
                              {player.isLegend && (
                                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-bronze-100 text-bronze-700 border border-bronze-200 rounded-xs shrink-0">
                                  Legend
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <TeamBadge teamId={player.currentTeam} />
                      </td>
                      <td className="py-3 px-3 text-ink-700 whitespace-nowrap">{player.role}</td>
                      <td className="py-3 px-3 text-ink-700 whitespace-nowrap">{player.nationality}</td>
                      <td className="py-3 px-3 text-xs text-ink-500 whitespace-nowrap">
                        <div>{player.battingStyle}</div>
                        {player.bowlingStyle && player.bowlingStyle !== 'N/A' && (
                          <div>{player.bowlingStyle}</div>
                        )}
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
                      <td className="py-3 px-4 text-right stat-value font-medium text-pitch-700">
                        {player.bowlingStats.wickets > 0 ? formatStat(player.bowlingStats.wickets) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-paper-300 bg-paper-200/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="text-ink-500">
                  Page <span className="stat-value font-semibold text-navy-900">{safePage}</span> of{' '}
                  <span className="stat-value font-semibold text-navy-900">{totalPages}</span> ·{' '}
                  <span className="stat-value">{players.length}</span> total players
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => updateParam('page', String(safePage - 1))}
                    className="px-2.5 py-1.5 border border-paper-300 bg-paper-50 rounded-sm disabled:opacity-40 hover:border-navy-700 inline-flex items-center gap-1"
                  >
                    <CaretLeft size={13} />
                    <span>Prev</span>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => updateParam('page', String(pg))}
                      className={`w-8 h-8 stat-value rounded-sm border text-xs ${
                        pg === safePage
                          ? 'bg-navy-900 text-paper-50 border-navy-900'
                          : 'bg-paper-50 text-ink-700 border-paper-300 hover:border-navy-700'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => updateParam('page', String(safePage + 1))}
                    className="px-2.5 py-1.5 border border-paper-300 bg-paper-50 rounded-sm disabled:opacity-40 hover:border-navy-700 inline-flex items-center gap-1"
                  >
                    <span>Next</span>
                    <CaretRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
