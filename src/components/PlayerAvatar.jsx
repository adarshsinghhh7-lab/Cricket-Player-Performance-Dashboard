import React, { useState } from 'react';
import { getInitials } from '../utils/formatters';
import { TEAM_BY_ID } from '../data/teams';

export function PlayerAvatar({ player, size = 'md', theme = 'light', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const team = TEAM_BY_ID[player?.currentTeam];
  const accentColor = team ? team.primaryColor : '#1B2D48';

  const sizeClasses = {
    xs: 'w-8 h-8 text-xs',
    sm: 'w-11 h-11 text-xs',
    md: 'w-14 h-14 text-sm',
    lg: 'w-24 h-24 text-xl',
    xl: 'w-32 h-40 text-2xl',
    dossier: 'w-28 h-36 sm:w-36 sm:h-44 text-2xl',
  }[size] || 'w-14 h-14 text-sm';

  const hasValidImg = Boolean(player?.image) && !imgFailed;

  if (hasValidImg) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 rounded-sm border ${
          theme === 'dark' ? 'border-navy-600 bg-navy-800' : 'border-paper-300 bg-paper-200'
        } ${sizeClasses} ${className}`}
      >
        <img
          src={player.image}
          alt={player.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 rounded-sm border flex flex-col items-center justify-center select-none ${
        theme === 'dark'
          ? 'border-navy-600 bg-navy-800 text-paper-200'
          : 'border-paper-300 bg-paper-200 text-navy-900'
      } ${sizeClasses} ${className}`}
      aria-label={player?.name || 'Player placeholder'}
    >
      <span className="font-editorial font-semibold tracking-tight">{getInitials(player?.name || 'CR')}</span>
      {player?.jerseyNumber !== null && player?.jerseyNumber !== undefined && (size === 'lg' || size === 'xl' || size === 'dossier') && (
        <span className="stat-value text-[11px] opacity-70 mt-0.5">#{player.jerseyNumber}</span>
      )}
      <span
        className="absolute bottom-0 inset-x-0 h-0.5"
        style={{ backgroundColor: accentColor }}
      />
    </div>
  );
}
