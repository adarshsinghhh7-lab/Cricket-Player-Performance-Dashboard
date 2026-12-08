import React from 'react';
import { TEAM_BY_ID } from '../data/teams';

export function TeamBadge({ teamId, size = 'sm', showFullName = false }) {
  const team = TEAM_BY_ID[teamId];
  const color = team ? team.primaryColor : '#374151';
  const label = team ? team.shortName : teamId;

  const badgeClass =
    size === 'lg'
      ? 'w-12 h-12 text-xs font-semibold'
      : size === 'md'
      ? 'w-9 h-9 text-[11px] font-semibold'
      : 'px-1.5 py-0.5 text-[11px] font-semibold';

  if (size === 'lg' || size === 'md') {
    return (
      <div className="inline-flex items-center gap-2.5">
        <div
          className={`${badgeClass} rounded-sm flex items-center justify-center text-paper-50 font-mono tracking-wider shrink-0 border border-black/15`}
          style={{ backgroundColor: color }}
          title={team ? `${team.name} Franchise Monogram` : label}
        >
          {label}
        </div>
        {showFullName && team && (
          <span className="font-medium text-ink-900 text-sm">{team.name}</span>
        )}
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`${badgeClass} rounded-xs text-paper-50 font-mono tracking-wider inline-block leading-tight`}
        style={{ backgroundColor: color }}
      >
        {label}
      </span>
      {showFullName && team && <span className="text-sm text-ink-700">{team.name}</span>}
    </span>
  );
}
