import React from 'react';

export function CriclyticsMark({ size = 34, theme = 'dark', className = '' }) {
  const isLightSurface = theme === 'light';
  const bg = isLightSurface ? '#0F1828' : '#162238';
  const stumpPrimary = '#FAF8F4';
  const stumpAccent = '#23825E';
  const bailLine = '#C49A4C';
  const ballFill = '#1B6B4D';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="4" fill={bg} stroke={isLightSurface ? '#0F1828' : '#2A3B59'} strokeWidth="1" />
      {/* Three ascending stumps representing analytical columns */}
      <rect x="7" y="18" width="3.5" height="11" rx="0.5" fill={stumpPrimary} />
      <rect x="13.5" y="13" width="3.5" height="16" rx="0.5" fill={stumpPrimary} />
      <rect x="20" y="8" width="3.5" height="21" rx="0.5" fill={stumpAccent} />
      {/* Analytical bail / trajectory line */}
      <path d="M7.5 15.5L15.25 10.5L22.5 6" stroke={bailLine} strokeWidth="1.6" strokeLinecap="square" />
      {/* Stitched cricket ball node */}
      <circle cx="27.5" cy="12" r="4.25" fill={ballFill} stroke={stumpPrimary} strokeWidth="1.25" />
      <path d="M25.6 9.3C27 10.9 27 13.1 25.6 14.7" stroke={stumpPrimary} strokeWidth="1" strokeDasharray="1.3 1" />
      {/* Popping crease rule */}
      <line x1="5.5" y1="29.5" x2="30.5" y2="29.5" stroke="#64748B" strokeWidth="1.2" />
    </svg>
  );
}

export function CriclyticsLogo({ theme = 'light', showTagline = false, size = 'md' }) {
  const isLightSurface = theme === 'light';
  const markSize = size === 'lg' ? 42 : size === 'sm' ? 28 : 34;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <CriclyticsMark size={markSize} theme={theme} />
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1">
          <span
            className={`font-editorial font-semibold tracking-tight ${
              size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl'
            } ${isLightSurface ? 'text-navy-900' : 'text-paper-50'}`}
          >
            Criclytics
          </span>
          <span className="inline-block w-1.5 h-1.5 rounded-xs bg-pitch-500 mb-0.5" />
        </div>
        {showTagline && (
          <span
            className={`text-[10px] uppercase tracking-[0.16em] font-medium mt-0.5 ${
              isLightSurface ? 'text-ink-500' : 'text-paper-400'
            }`}
          >
            Every Run Tells a Story
          </span>
        )}
      </div>
    </div>
  );
}
