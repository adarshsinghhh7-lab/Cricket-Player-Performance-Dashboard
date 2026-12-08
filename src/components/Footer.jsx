import React from 'react';
import { Link } from 'react-router-dom';
import { CriclyticsLogo } from './CriclyticsLogo';
import { getProvenance } from '../services/cricketDataService';

export function Footer() {
  const provenance = getProvenance();

  return (
    <footer className="bg-navy-950 text-paper-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-navy-800">
          <div className="md:col-span-5 space-y-3">
            <CriclyticsLogo theme="dark" showTagline size="md" />
            <p className="text-sm text-paper-400 max-w-md leading-relaxed">
              An editorial IPL and cricket intelligence platform tracking verified player rosters, season standings,
              historical career arcs, and head-to-head statistical benchmarks.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-paper-400">Platform</h3>
            <ul className="space-y-1.5 text-sm">
              <li><Link to="/players" className="hover:text-paper-50 transition-colors">Player Database</Link></li>
              <li><Link to="/teams" className="hover:text-paper-50 transition-colors">Franchises &amp; Standings</Link></li>
              <li><Link to="/statistics" className="hover:text-paper-50 transition-colors">Advanced Statistics</Link></li>
              <li><Link to="/compare" className="hover:text-paper-50 transition-colors">Player Comparison</Link></li>
              <li><Link to="/legends" className="text-bronze-500 hover:text-bronze-200 transition-colors">The Hall of Legends</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-paper-400">Data Integrity</h3>
            <p className="text-xs text-paper-400 leading-relaxed">{provenance.methodologyNote}</p>
            <div className="pt-1 text-xs font-mono text-paper-300">
              Dataset: {provenance.latestSeason} &amp; {provenance.historicalSpan}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-paper-400">
          <div>Criclytics Sports Intelligence · Verified Statistical Archive</div>
          <div>Sources: {provenance.sources.map((s) => s.name).join(' · ')}</div>
        </div>
      </div>
    </footer>
  );
}
