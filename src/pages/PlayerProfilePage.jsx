import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ArrowLeft, Scales, Calendar, Trophy, ChartBar } from '@phosphor-icons/react';
import { getPlayerById, getTeamById } from '../services/cricketDataService';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TeamBadge } from '../components/TeamBadge';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat } from '../utils/formatters';

export function PlayerProfilePage() {
  const { id } = useParams();
  const player = useMemo(() => getPlayerById(id), [id]);
  const [chartMetric, setChartMetric] = useState('runs');
  const [seasonFilter, setSeasonFilter] = useState('ALL');

  if (!player) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-navy-900">Player Profile Not Found</h1>
        <p className="text-sm text-ink-500 mt-2">
          No verified IPL player record matches the identifier &ldquo;{id}&rdquo;.
        </p>
        <Link
          to="/players"
          className="mt-6 inline-flex items-center gap-2 bg-navy-900 text-paper-50 px-4 py-2 rounded-sm text-sm font-medium"
        >
          <ArrowLeft size={15} />
          <span>Return to Player Directory</span>
        </Link>
      </div>
    );
  }

  const currentTeamObj = getTeamById(player.currentTeam);
  const hasSeasonSeries = player.seasonWise && player.seasonWise.length >= 2;
  const hasBattingSeries = hasSeasonSeries && player.seasonWise.some((s) => s.runs !== undefined);
  const hasBowlingSeries = hasSeasonSeries && player.seasonWise.some((s) => s.wickets !== undefined);

  const effectiveMetric =
    chartMetric === 'wickets' && !hasBowlingSeries
      ? 'runs'
      : chartMetric !== 'wickets' && !hasBattingSeries && hasBowlingSeries
      ? 'wickets'
      : chartMetric;

  const filteredSeries = useMemo(() => {
    if (!hasSeasonSeries) return [];
    if (seasonFilter === 'LAST_5') return player.seasonWise.slice(-5);
    if (seasonFilter === 'LAST_10') return player.seasonWise.slice(-10);
    return player.seasonWise;
  }, [player.seasonWise, seasonFilter, hasSeasonSeries]);

  return (
    <div className="min-h-screen bg-paper-100">
      {/* Player Header */}
      <section className="bg-navy-950 text-paper-50 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link
              to="/players"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-paper-300 hover:text-paper-50"
            >
              <ArrowLeft size={14} />
              <span>Back to Player Directory</span>
            </Link>

            <div className="flex items-center gap-2">
              {player.isLegend && (
                <Link
                  to="/legends"
                  className="text-xs font-medium px-3 py-1.5 rounded-sm border border-bronze-700/70 bg-navy-900 text-bronze-200 hover:border-bronze-500"
                >
                  Hall of Legends Member
                </Link>
              )}
              <Link
                to={`/compare?p1=${player.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-sm bg-pitch-600 hover:bg-pitch-500 text-paper-50 border border-pitch-500"
              >
                <Scales size={14} />
                <span>Compare Player</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-6">
            <PlayerAvatar player={player} size="dossier" theme="dark" />

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {currentTeamObj ? (
                  <Link to={`/teams/${currentTeamObj.id}`}>
                    <TeamBadge teamId={currentTeamObj.id} showFullName={false} />
                  </Link>
                ) : (
                  <TeamBadge teamId={player.currentTeam} />
                )}
                <span className="text-xs uppercase tracking-wider text-paper-300 font-medium">
                  {player.teamName}
                </span>
                {player.jerseyNumber !== null && (
                  <span className="stat-value text-xs px-2 py-0.5 bg-navy-800 border border-navy-600 rounded-xs text-paper-200">
                    Jersey #{player.jerseyNumber}
                  </span>
                )}
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-paper-50">
                {player.fullName}
              </h1>

              {player.legendTitle && (
                <p className="text-sm text-bronze-200 font-medium">{player.legendTitle}</p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-navy-800 text-xs">
                <div>
                  <span className="block text-paper-400 uppercase tracking-wider text-[10px]">Role</span>
                  <span className="font-medium text-paper-100 mt-0.5 block">{player.role}</span>
                </div>
                <div>
                  <span className="block text-paper-400 uppercase tracking-wider text-[10px]">Nationality</span>
                  <span className="font-medium text-paper-100 mt-0.5 block">{player.nationality}</span>
                </div>
                <div>
                  <span className="block text-paper-400 uppercase tracking-wider text-[10px]">Batting Style</span>
                  <span className="font-medium text-paper-100 mt-0.5 block">{player.battingStyle}</span>
                </div>
                <div>
                  <span className="block text-paper-400 uppercase tracking-wider text-[10px]">Bowling Style</span>
                  <span className="font-medium text-paper-100 mt-0.5 block">{player.bowlingStyle || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DataAttributionBar
        seasonLabel={player.seasonsPlayed}
        contextNote="Career totals reflect verified IPL records through May 2026"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* IPL 2026 Season Snapshot (if applicable) */}
        {player.season2026Stats && (
          <section className="bg-pitch-100/60 border border-pitch-600/30 rounded-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pitch-600/20">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-pitch-700">
                IPL 2026 Season Snapshot
              </h2>
              <span className="text-xs text-ink-700">Isolated single-season verified output</span>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-500">Matches</div>
                <div className="stat-value text-xl font-semibold text-navy-900">
                  {formatStat(player.season2026Stats.matches)}
                </div>
              </div>
              {player.season2026Stats.runs !== undefined && (
                <>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Runs</div>
                    <div className="stat-value text-xl font-semibold text-pitch-700">
                      {formatStat(player.season2026Stats.runs)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Average</div>
                    <div className="stat-value text-xl font-semibold text-navy-900">
                      {formatStat(player.season2026Stats.average, 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Strike Rate</div>
                    <div className="stat-value text-xl font-semibold text-navy-900">
                      {formatStat(player.season2026Stats.strikeRate, 2)}
                    </div>
                  </div>
                </>
              )}
              {player.season2026Stats.wickets !== undefined && (
                <>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Wickets</div>
                    <div className="stat-value text-xl font-semibold text-pitch-700">
                      {formatStat(player.season2026Stats.wickets)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Economy</div>
                    <div className="stat-value text-xl font-semibold text-navy-900">
                      {formatStat(player.season2026Stats.economy, 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">2026 Bowl Avg</div>
                    <div className="stat-value text-xl font-semibold text-navy-900">
                      {formatStat(player.season2026Stats.average, 2)}
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Career Statistics Matrix */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-paper-300 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-pitch-700">
                Career Ledger
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-navy-900">
                IPL Career Statistics
              </h2>
            </div>
            <span className="text-xs text-ink-500">All-Time Cumulative (2008–2026)</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Batting & Fielding */}
            <div className="lg:col-span-7 bg-paper-50 border border-paper-300 rounded-sm p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500 pb-3 border-b border-paper-200">
                Batting &amp; Fielding
              </h3>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-y-5 gap-x-4">
                {[
                  ['Matches', formatStat(player.battingStats.matches)],
                  ['Innings', formatStat(player.battingStats.innings)],
                  ['Total Runs', formatStat(player.battingStats.runs)],
                  ['Highest Score', formatStat(player.battingStats.highestScore)],
                  ['Batting Average', formatStat(player.battingStats.average, 2)],
                  ['Strike Rate', formatStat(player.battingStats.strikeRate, 2)],
                  ['Centuries (100s)', formatStat(player.battingStats.hundreds)],
                  ['Half-Centuries (50s)', formatStat(player.battingStats.fifties)],
                  ['Fours', formatStat(player.battingStats.fours)],
                  ['Sixes', formatStat(player.battingStats.sixes)],
                  ['Catches', formatStat(player.fieldingStats.catches)],
                  ['Stumpings', player.role === 'Wicketkeeper-Batter' || (player.fieldingStats.stumpings ?? 0) > 0 ? formatStat(player.fieldingStats.stumpings) : 'N/A'],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">{label}</div>
                    <div className="stat-value text-xl font-semibold text-navy-900 mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bowling */}
            <div className="lg:col-span-5 bg-paper-50 border border-paper-300 rounded-sm p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500 pb-3 border-b border-paper-200">
                Bowling
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-y-5 gap-x-4">
                {[
                  ['Total Wickets', formatStat(player.bowlingStats.wickets)],
                  ['Best Bowling', formatStat(player.bowlingStats.bestFigures)],
                  ['Bowling Average', formatStat(player.bowlingStats.average, 2)],
                  ['Economy Rate', formatStat(player.bowlingStats.economy, 2)],
                  ['Bowling Strike Rate', formatStat(player.bowlingStats.strikeRate, 1)],
                  ['Five-Wicket Hauls', formatStat(player.bowlingStats.fiveWickets)],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div className="text-[11px] uppercase tracking-wider text-ink-500">{label}</div>
                    <div className="stat-value text-xl font-semibold text-navy-900 mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Performance Charts (only rendered when verified multi-season data exists) */}
        {hasSeasonSeries ? (
          <section className="bg-paper-50 border border-paper-300 rounded-sm p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-paper-200">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-navy-900 flex items-center gap-2">
                  <ChartBar size={20} className="text-pitch-700" />
                  <span>Season-by-Season Trajectory</span>
                </h2>
                <p className="text-xs text-ink-500 mt-0.5">
                  Interactive historical output across verified IPL campaigns
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex gap-1">
                  {hasBattingSeries && (
                    <>
                      <button
                        type="button"
                        onClick={() => setChartMetric('runs')}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border ${
                          effectiveMetric === 'runs'
                            ? 'bg-navy-900 text-paper-50 border-navy-900'
                            : 'bg-paper-100 text-ink-700 border-paper-300'
                        }`}
                      >
                        Runs
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMetric('average')}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border ${
                          effectiveMetric === 'average'
                            ? 'bg-navy-900 text-paper-50 border-navy-900'
                            : 'bg-paper-100 text-ink-700 border-paper-300'
                        }`}
                      >
                        Average
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMetric('strikeRate')}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border ${
                          effectiveMetric === 'strikeRate'
                            ? 'bg-navy-900 text-paper-50 border-navy-900'
                            : 'bg-paper-100 text-ink-700 border-paper-300'
                        }`}
                      >
                        Strike Rate
                      </button>
                    </>
                  )}
                  {hasBowlingSeries && (
                    <button
                      type="button"
                      onClick={() => setChartMetric('wickets')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border ${
                        effectiveMetric === 'wickets'
                          ? 'bg-navy-900 text-paper-50 border-navy-900'
                          : 'bg-paper-100 text-ink-700 border-paper-300'
                      }`}
                    >
                      Wickets
                    </button>
                  )}
                </div>

                <select
                  value={seasonFilter}
                  onChange={(e) => setSeasonFilter(e.target.value)}
                  aria-label="Filter season span"
                  className="bg-paper-100 border border-paper-300 rounded-sm px-2.5 py-1.5 text-xs text-ink-900"
                >
                  <option value="ALL">All Tracked Seasons</option>
                  <option value="LAST_10">Last 10 Seasons</option>
                  <option value="LAST_5">Last 5 Seasons</option>
                </select>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {effectiveMetric === 'runs' || effectiveMetric === 'wickets' ? (
                  <BarChart data={filteredSeries} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD4" vertical={false} />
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
                    <Bar
                      dataKey={effectiveMetric}
                      fill={effectiveMetric === 'wickets' ? '#1B6B4D' : '#162238'}
                      radius={[2, 2, 0, 0]}
                      barSize={26}
                    />
                  </BarChart>
                ) : (
                  <LineChart data={filteredSeries} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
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
                    <Line
                      type="monotone"
                      dataKey={effectiveMetric}
                      stroke="#1B6B4D"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#0F1828', strokeWidth: 2, stroke: '#1B6B4D' }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </section>
        ) : (
          <section className="bg-paper-50 border border-paper-300 rounded-sm p-5 text-xs text-ink-500">
            Multi-year season charts are displayed when a verified multi-season annual breakdown is available.
          </section>
        )}

        {/* Biography, Teams Represented & Career Timeline */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-paper-50 border border-paper-300 rounded-sm p-5">
              <h2 className="font-editorial text-xl font-semibold text-navy-900">Career Overview</h2>
              <p className="text-sm text-ink-700 mt-3 leading-relaxed">{player.biography}</p>

              {player.teamsRepresented?.length > 0 && (
                <div className="mt-5 pt-4 border-t border-paper-200">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 mb-3">
                    Franchises Represented
                  </h3>
                  <div className="space-y-2">
                    {player.teamsRepresented.map((tr) => (
                      <div key={`${tr.team}-${tr.years}`} className="flex items-center justify-between text-xs">
                        <span className="font-medium text-navy-900">{tr.name}</span>
                        <span className="stat-value text-ink-500">{tr.years}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {player.records?.length > 0 && (
              <div className="bg-navy-950 text-paper-50 border border-navy-800 rounded-sm p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-bronze-500 flex items-center gap-1.5">
                  <Trophy size={14} />
                  <span>Notable Records &amp; Honours</span>
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-paper-200">
                  {player.records.map((rec) => (
                    <li key={rec} className="pb-2 border-b border-navy-800 last:border-none last:pb-0">
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-paper-50 border border-paper-300 rounded-sm p-5 sm:p-6">
            <h2 className="font-editorial text-xl font-semibold text-navy-900 flex items-center gap-2">
              <Calendar size={18} className="text-pitch-700" />
              <span>IPL Career Timeline</span>
            </h2>
            <div className="mt-5 space-y-4">
              {player.timeline?.length > 0 ? (
                player.timeline.map((item) => (
                  <div
                    key={`${item.year}-${item.event}`}
                    className="flex items-start gap-4 pb-4 border-b border-paper-200 last:border-none last:pb-0"
                  >
                    <span className="stat-value text-xs font-semibold px-2.5 py-1 bg-paper-200 text-navy-900 rounded-xs shrink-0">
                      {item.year}
                    </span>
                    <p className="text-sm text-ink-700 leading-relaxed">{item.event}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-500">No additional chronological milestones logged.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
