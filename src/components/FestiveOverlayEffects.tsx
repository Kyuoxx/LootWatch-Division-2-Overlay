import React from 'react';
import { FESTIVE_THEME_PALETTE } from '../lib/themeAccents';

interface FestiveSnowLayerProps {
  active: boolean;
  isPaused: boolean;
}

const SNOW_PARTICLES = Array.from({ length: 24 }, (_, idx) => {
  const leftPct = ((idx * 17 + 5) % 94) + 3;
  const sizePx = idx % 4 === 0 ? 3.5 : idx % 2 === 0 ? 2.5 : 2;
  const durationSec = 7.5 + (idx % 6) * 1.4;
  const delaySec = -((idx * 1.15) % 9.5);
  const driftPx = idx % 2 === 0 ? 12 + (idx % 5) * 3 : -(10 + (idx % 4) * 3);
  const opacity = idx % 3 === 0 ? 0.55 : idx % 2 === 0 ? 0.38 : 0.25;
  return {
    id: idx,
    leftPct,
    sizePx,
    durationSec,
    delaySec,
    driftPx,
    opacity,
  };
});

/**
 * Lightweight GPU-composited falling snow background behind HUD cards.
 * Pauses/unmounts cleanly when F9 hides the overlay so 0% GPU/CPU is used in-game.
 */
export function FestiveSnowLayer({ active, isPaused }: FestiveSnowLayerProps) {
  if (!active || isPaused) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {SNOW_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="festive-snowflake absolute top-0 rounded-full bg-white"
          style={
            {
              left: `${p.leftPct}%`,
              width: `${p.sizePx}px`,
              height: `${p.sizePx}px`,
              opacity: p.opacity,
              '--snow-drift': `${p.driftPx}px`,
              animationDuration: `${p.durationSec}s`,
              animationDelay: `${p.delaySec}s`,
              animationPlayState: isPaused ? 'paused' : 'running',
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

interface FestiveEdgeLightsProps {
  active: boolean;
  isPaused: boolean;
  edge: 'top' | 'bottom';
}

const BULB_COLORS = [
  FESTIVE_THEME_PALETTE.crimson,
  FESTIVE_THEME_PALETTE.pine,
  FESTIVE_THEME_PALETTE.gold,
];

const BULB_SLOTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  color: BULB_COLORS[i % BULB_COLORS.length],
  durationSec: 1.8 + (i % 4) * 0.35,
  delaySec: -((i % 5) * 0.45),
}));

/**
 * Crisp miniature twinkling holiday string lights along the top and bottom HUD edges.
 */
export function FestiveEdgeLights({
  active,
  isPaused,
  edge,
}: FestiveEdgeLightsProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-20 flex items-center justify-between px-3 ${
        edge === 'top' ? 'top-[2px]' : 'bottom-[1px]'
      }`}
    >
      <div
        className={`absolute inset-x-0 h-[1px] bg-emerald-900/70 ${
          edge === 'top' ? 'top-0' : 'bottom-0'
        }`}
      />
      {BULB_SLOTS.map((b) => (
        <span
          key={`${edge}-${b.id}`}
          className="festive-bulb relative inline-block w-[5px] h-[6px] rounded-full"
          style={{
            backgroundColor: b.color,
            boxShadow: isPaused ? 'none' : `0 0 6px 1px ${b.color}`,
            animationDuration: `${b.durationSec}s`,
            animationDelay: `${b.delaySec}s`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        />
      ))}
    </div>
  );
}
