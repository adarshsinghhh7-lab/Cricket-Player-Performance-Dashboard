import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Medal, Trophy, ArrowRight, Calendar } from '@phosphor-icons/react';
import { getLegends, getPlayerById } from '../services/cricketDataService';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { DataAttributionBar } from '../components/DataAttributionBar';
import { formatStat } from '../utils/formatters';

export function LegendsPage() {
  const [roleFilter, setRoleFilter] = useState('ALL');
  const legends = useMemo(() => getLegends(), []);
  const dhoni = useMemo(() => getPlayerById('ms-dhoni'), []);

  const filteredLegends = useMemo(() => {
    const others = legends.filter((l) => l.id !== 'ms-dhoni');
    if (roleFilter === 'ALL') return others;
    return others.filter((l) => l.role === roleFilter);
  }, [legends, roleFilter]);

  return (
    <div className="min-h-screen bg-navy-950 text-paper-50">
      {/* Archival Masthead */}
      <section className="relative border-b border-bronze-700/40 overflow-hidden">
        <img
          src="/images/stadium-archive.jpg"
          alt="Twilight over Narendra Modi Stadium"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-bronze-500 font-semibold">
              <Medal size={16} />
              <span>Criclytics Historical Archive · 2008–2026</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-paper-50">
              THE HALL OF LEGENDS
            </h1>
            <p className="text-base sm:text-lg text-paper-300 leading-relaxed">
              An archival record of the captains, match-finishers, pace icons, and boundary pioneers who defined
              nineteen seasons of the Indian Premier League.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-paper-100 text-ink-900">
        <DataAttributionBar
          seasonLabel="Historical Archive (IPL 2008–2026)"
          contextNote="Verified career records · Zero fabricated quotes or accolades"
        />
      </div>

      {/* SPECIAL MS DHONI CENTERPIECE FEATURE */}
      {dhoni && (
        <section id="ms-dhoni-feature" className="border-b border-navy-800 bg-navy-900/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-bronze-700/40">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-bronze-500">
                <Trophy size={15} />
                <span>Featured Archival Dossier · Chennai Super Kings</span>
              </div>
              <Link
                to="/players/ms-dhoni"
                className="text-xs text-bronze-200 hover:text-paper-50 inline-flex items-center gap-1"
              >
                <span>Open Full Statistical Profile</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Portrait & Key Leadership Summary */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-start gap-5">
                  <PlayerAvatar player={dhoni} size="dossier" theme="dark" />
                  <div className="space-y-2">
                    <span className="stat-value text-xs px-2 py-0.5 bg-bronze-700/20 border border-bronze-600/50 text-bronze-200 rounded-xs inline-block">
                      Jersey #{dhoni.jerseyNumber} · {dhoni.legendEra}
                    </span>
                    <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-paper-50">
                      MS Dhoni
                    </h2>
                    <p className="text-xs text-bronze-200 font-medium">{dhoni.legendTitle}</p>
                    <p className="text-xs text-paper-300">
                      Chennai Super Kings (2008–2015, 2018–2026) · Rising Pune Supergiant (2016–2017)
                    </p>
                  </div>
                </div>

                <p className="text-sm text-paper-200 leading-relaxed">{dhoni.biography}</p>

                {/* Captaincy Ledger */}
                {dhoni.captaincyRecord && (
                  <div className="bg-navy-950 border border-bronze-700/40 rounded-sm p-5">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-bronze-500 font-semibold pb-3 border-b border-navy-800">
                      Verified IPL Captaincy Record
                    </div>
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-paper-400">Titles</div>
                        <div className="stat-value text-2xl font-semibold text-bronze-500">
                          {dhoni.captaincyRecord.titles}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-paper-400">Matches</div>
                        <div className="stat-value text-2xl font-semibold text-paper-50">
                          {dhoni.captaincyRecord.matchesCaptained}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-paper-400">Wins</div>
                        <div className="stat-value text-2xl font-semibold text-paper-50">
                          {dhoni.captaincyRecord.wins}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-paper-400">Win %</div>
                        <div className="stat-value text-2xl font-semibold text-pitch-500">
                          {dhoni.captaincyRecord.winPercentage}%
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-navy-800 text-xs text-paper-300">
                      Championship Years: <span className="stat-value text-bronze-200">{dhoni.captaincyRecord.titleYears.join(' · ')}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Career Stats + Season-Wise Chart + Timeline */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-navy-950 border border-navy-700 rounded-sm p-5">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-paper-400 font-semibold pb-3 border-b border-navy-800">
                    Career Batting &amp; Wicketkeeping Totals (2008–2025)
                  </div>
                  <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-4">
                    {[
                      ['Matches', formatStat(dhoni.battingStats.matches)],
                      ['Runs', formatStat(dhoni.battingStats.runs)],
                      ['Average', formatStat(dhoni.battingStats.average, 2)],
                      ['Strike Rate', formatStat(dhoni.battingStats.strikeRate, 2)],
                      ['Catches', formatStat(dhoni.fieldingStats.catches)],
                      ['Stumpings', formatStat(dhoni.fieldingStats.stumpings)],
                    ].map(([label, val]) => (
                      <div key={label}>
                        <div className="text-[10px] uppercase tracking-wider text-paper-400">{label}</div>
                        <div className="stat-value text-xl font-semibold text-paper-50 mt-0.5">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dhoni Season-by-Season Chart */}
                <div className="bg-navy-950 border border-navy-700 rounded-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-paper-100">Runs Across Seasons (2008–2025)</h3>
                    <span className="text-[11px] font-mono text-paper-400">2026: Injured / Mentor</span>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dhoni.seasonWise} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#21314E" vertical={false} />
                        <XAxis dataKey="season" tick={{ fontSize: 10, fill: '#CBD5E1' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#CBD5E1' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0A111D',
                            border: '1px solid #8C682D',
                            borderRadius: '4px',
                            color: '#FAF8F4',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="runs" fill="#C49A4C" radius={[2, 2, 0, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Timeline & Memorable Performances */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-navy-950 border border-navy-700 rounded-sm p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-500 flex items-center gap-1.5 mb-3">
                      <Calendar size={14} />
                      <span>Career Milestones</span>
                    </h4>
                    <div className="space-y-2.5 text-xs">
                      {dhoni.timeline.map((t) => (
                        <div key={t.year} className="flex gap-2.5">
                          <span className="stat-value text-bronze-200 shrink-0">{t.year}</span>
                          <span className="text-paper-300 leading-relaxed">{t.event}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-navy-950 border border-navy-700 rounded-sm p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-500 mb-3">
                      Signature Performances
                    </h4>
                    <ul className="space-y-2 text-xs text-paper-300 leading-relaxed">
                      {dhoni.memorablePerformances.map((m) => (
                        <li key={m} className="pb-2 border-b border-navy-800 last:border-none last:pb-0">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* COMPLETE HALL OF LEGENDS ARCHIVE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-navy-800">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze-500">
              Complete Inductees
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-paper-50 mt-1">
              Legends of the League
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'Batter', 'All-Rounder', 'Bowler'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  roleFilter === role
                    ? 'bg-bronze-600 text-navy-950 border-bronze-500 font-semibold'
                    : 'bg-navy-900 text-paper-300 border-navy-700 hover:text-paper-50'
                }`}
              >
                {role === 'ALL' ? 'All Inductees' : `${role}s`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredLegends.map((legend) => (
            <article
              key={legend.id}
              className="bg-navy-900 border border-navy-700 rounded-sm p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <PlayerAvatar player={legend} size="lg" theme="dark" />
                    <div className="min-w-0">
                      <span className="stat-value text-[11px] text-bronze-500 font-medium">
                        {legend.legendEra || legend.seasonsPlayed} · {legend.nationality}
                      </span>
                      <h3 className="font-editorial text-2xl font-semibold text-paper-50 mt-0.5 truncate">
                        {legend.name}
                      </h3>
                      <p className="text-xs text-bronze-200 mt-0.5">{legend.legendTitle}</p>
                      <div className="text-[11px] text-paper-400 mt-1">
                        {legend.teamsRepresented.map((tr) => tr.team).join(' · ')}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-paper-300 mt-4 leading-relaxed">{legend.biography}</p>

                {legend.records?.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-navy-800 space-y-1">
                    {legend.records.slice(0, 2).map((rec) => (
                      <div key={rec} className="text-xs text-paper-200">
                        <span className="text-bronze-500 mr-1.5">—</span>
                        {rec}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-navy-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-5 text-xs">
                  <div>
                    <span className="text-paper-400 block text-[10px] uppercase">Matches</span>
                    <span className="stat-value font-semibold text-paper-50">
                      {formatStat(legend.battingStats.matches)}
                    </span>
                  </div>
                  <div>
                    <span className="text-paper-400 block text-[10px] uppercase">Runs</span>
                    <span className="stat-value font-semibold text-paper-50">
                      {formatStat(legend.battingStats.runs)}
                    </span>
                  </div>
                  <div>
                    <span className="text-paper-400 block text-[10px] uppercase">Avg / SR</span>
                    <span className="stat-value font-semibold text-paper-50">
                      {formatStat(legend.battingStats.average, 1)} / {formatStat(legend.battingStats.strikeRate, 1)}
                    </span>
                  </div>
                  {legend.bowlingStats.wickets > 0 && (
                    <div>
                      <span className="text-paper-400 block text-[10px] uppercase">Wickets</span>
                      <span className="stat-value font-semibold text-pitch-500">
                        {formatStat(legend.bowlingStats.wickets)}
                      </span>
                    </div>
                  )}
                </div>

                <Link
                  to={`/players/${legend.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-bronze-200 hover:text-paper-50"
                >
                  <span>Full Dossier</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
