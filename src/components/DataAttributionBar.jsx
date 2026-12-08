import React from 'react';
import { Database } from '@phosphor-icons/react';
import { getProvenance } from '../services/cricketDataService';

export function DataAttributionBar({ seasonLabel, contextNote }) {
  const provenance = getProvenance();
  return (
    <div className="border-t border-b border-paper-300 bg-paper-200/60 py-2.5 px-4 text-xs text-ink-700">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium text-navy-900">
            <Database size={14} weight="regular" className="text-pitch-700" />
            <span>Season Scope: {seasonLabel || provenance.latestSeason}</span>
          </span>
          <span className="text-ink-500">
            Sources: {provenance.sources.map((s) => s.name).join(' · ')}
          </span>
        </div>
        <div className="flex items-center gap-3 text-ink-500">
          {contextNote && <span>{contextNote}</span>}
          <span className="font-mono text-[11px]">Updated: {provenance.lastUpdated}</span>
        </div>
      </div>
    </div>
  );
}
