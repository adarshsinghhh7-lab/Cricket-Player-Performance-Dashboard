import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MagnifyingGlass, X, List, Trophy, Users, ChartBar, Scales } from '@phosphor-icons/react';
import { CriclyticsLogo } from './CriclyticsLogo';
import { globalSearch } from '../services/cricketDataService';
import { PlayerAvatar } from './PlayerAvatar';
import { TeamBadge } from './TeamBadge';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/players', label: 'Players' },
  { to: '/teams', label: 'Teams' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/compare', label: 'Comparisons' },
  { to: '/legends', label: 'IPL Legends' },
];

export function Navbar() {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const results = query.trim() ? globalSearch(query) : null;
  const hasAnyResult =
    results &&
    (results.players.length > 0 ||
      results.teams.length > 0 ||
      results.records.length > 0 ||
      results.seasons.length > 0);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'SELECT') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function handleSelectRoute(path) {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setQuery('');
    navigate(path);
  }

  return (
    <header className="sticky top-0 z-50 bg-navy-950 border-b border-navy-700 text-paper-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <Link to="/" className="shrink-0 focus:outline-none" onClick={() => setMobileMenuOpen(false)}>
            <CriclyticsLogo theme="dark" size="sm" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-sm transition-colors ${
                    item.to === '/legends'
                      ? isActive
                        ? 'text-bronze-200 bg-navy-800 border border-bronze-700/60'
                        : 'text-bronze-500 hover:text-bronze-200 hover:bg-navy-900'
                      : isActive
                      ? 'text-paper-50 bg-navy-800 border border-navy-600'
                      : 'text-paper-300 hover:text-paper-50 hover:bg-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Global Search Input */}
          <div className="flex items-center gap-2 flex-1 max-w-xs sm:max-w-sm lg:max-w-xs justify-end" ref={searchRef}>
            <div className="relative w-full">
              <MagnifyingGlass
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-paper-400 pointer-events-none"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search players, teams, records..."
                aria-label="Global search for players, teams, seasons, and records"
                className="w-full bg-navy-900 border border-navy-700 focus:border-pitch-500 rounded-sm pl-9 pr-8 py-1.5 text-sm text-paper-50 placeholder:text-paper-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-paper-400 hover:text-paper-50"
                >
                  <X size={14} />
                </button>
              )}

              {/* Search Dropdown */}
              {searchOpen && query.trim().length > 0 && (
                <div className="absolute right-0 mt-1.5 w-full sm:w-[380px] bg-paper-50 text-ink-900 border border-paper-300 rounded-sm shadow-lg max-h-[75vh] overflow-y-auto z-50">
                  {!hasAnyResult ? (
                    <div className="p-5 text-center">
                      <p className="text-sm font-medium text-navy-900">No matches found for &ldquo;{query}&rdquo;</p>
                      <p className="text-xs text-ink-500 mt-1">
                        Try searching by player surname (Kohli, Dhoni, Bumrah), franchise code (RCB, CSK), or record (Most Runs).
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-paper-200">
                      {results.players.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                            <Users size={12} />
                            <span>Players</span>
                          </div>
                          {results.players.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleSelectRoute(`/players/${p.id}`)}
                              className="w-full text-left px-2 py-1.5 hover:bg-paper-200/70 rounded-xs flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <PlayerAvatar player={p} size="xs" />
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-navy-900 truncate">{p.name}</div>
                                  <div className="text-[11px] text-ink-500 truncate">{p.role} · {p.nationality}</div>
                                </div>
                              </div>
                              <TeamBadge teamId={p.currentTeam} />
                            </button>
                          ))}
                        </div>
                      )}

                      {results.teams.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                            <Trophy size={12} />
                            <span>Franchises</span>
                          </div>
                          {results.teams.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => handleSelectRoute(`/teams/${t.id}`)}
                              className="w-full text-left px-2 py-1.5 hover:bg-paper-200/70 rounded-xs flex items-center justify-between gap-2"
                            >
                              <TeamBadge teamId={t.id} showFullName />
                              <span className="text-xs text-ink-500">{t.city}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {results.records.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                            <ChartBar size={12} />
                            <span>Records &amp; Milestones</span>
                          </div>
                          {results.records.map((r) => (
                            <button
                              key={r.label}
                              type="button"
                              onClick={() => handleSelectRoute(r.playerId ? `/players/${r.playerId}` : '/statistics')}
                              className="w-full text-left px-2 py-1.5 hover:bg-paper-200/70 rounded-xs flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-navy-900 truncate">{r.label}</div>
                                <div className="text-[11px] text-ink-500 truncate">{r.playerName} ({r.team})</div>
                              </div>
                              <span className="stat-value text-xs font-semibold text-pitch-700 shrink-0">{r.value}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {results.seasons.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                            <Scales size={12} />
                            <span>Seasons</span>
                          </div>
                          {results.seasons.map((s) => (
                            <button
                              key={s.year}
                              type="button"
                              onClick={() => handleSelectRoute(s.path)}
                              className="w-full text-left px-2 py-1.5 hover:bg-paper-200/70 rounded-xs text-xs font-medium text-navy-900"
                            >
                              {s.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-sm border border-navy-700 text-paper-200 hover:text-paper-50 hover:bg-navy-900"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <List size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="lg:hidden border-t border-navy-800 bg-navy-950 px-4 py-3 space-y-1" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 text-sm font-medium rounded-sm ${
                  isActive
                    ? 'bg-navy-800 text-paper-50 border border-navy-600'
                    : item.to === '/legends'
                    ? 'text-bronze-500 hover:bg-navy-900'
                    : 'text-paper-300 hover:bg-navy-900 hover:text-paper-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
