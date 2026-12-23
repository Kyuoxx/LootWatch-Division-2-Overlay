import React from 'react';
import type { HolidayThemeDefinition } from '../data/holidayThemes';
import { FESTIVE_THEME_PALETTE } from '../lib/themeAccents';

interface FestiveSnowLayerProps {
  active: boolean;
  isPaused: boolean;
  holidayTheme?: HolidayThemeDefinition | null;
}

const PARTICLE_SLOTS = Array.from({ length: 24 }, (_, idx) => {
  const leftPct = ((idx * 17 + 5) % 92) + 4;
  const topPct = ((idx * 23 + 11) % 74) + 8;
  const sizePx = idx % 4 === 0 ? 4 : idx % 2 === 0 ? 3 : 2.5;
  const durationSec = 7.2 + (idx % 6) * 1.35;
  const delaySec = -((idx * 1.15) % 9.5);
  const driftPx = idx % 2 === 0 ? 12 + (idx % 5) * 4 : -(10 + (idx % 4) * 4);
  const opacity = idx % 3 === 0 ? 0.65 : idx % 2 === 0 ? 0.45 : 0.3;
  return {
    id: idx,
    leftPct,
    topPct,
    sizePx,
    durationSec,
    delaySec,
    driftPx,
    opacity,
  };
});

/**
 * Lightweight GPU-composited seasonal background particles behind HUD cards.
 * Supports all 7 calendar-aware Holiday & Division 2 Anniversary effects.
 * Unmounts cleanly when F9 hides the overlay or document.hidden is true (0% GPU/CPU idle cost).
 */
export function FestiveSnowLayer({
  active,
  isPaused,
  holidayTheme,
}: FestiveSnowLayerProps) {
  if (!active || isPaused) return null;

  const effect = holidayTheme?.effect ?? 'snow';
  const colors = holidayTheme?.colors ?? {
    primary: FESTIVE_THEME_PALETTE.crimson,
    secondary: FESTIVE_THEME_PALETTE.pine,
    accent: FESTIVE_THEME_PALETTE.gold,
  };
  const palette = [colors.primary, colors.secondary, colors.accent];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Subtle Halloween haunted mist bands */}
      {effect === 'spooky' && (
        <>
          <div
            className="absolute inset-x-0 bottom-0 h-44 opacity-20"
            style={{
              background: `linear-gradient(to top, ${colors.accent}, transparent)`,
            }}
          />
          <div
            className="absolute -top-10 left-1/4 w-48 h-48 rounded-full blur-3xl opacity-12"
            style={{ backgroundColor: colors.primary }}
          />
        </>
      )}

      {/* Subtle Division 2 Anniversary SHD beacon ambient halo */}
      {effect === 'shd-embers' && (
        <div
          className="absolute inset-x-0 bottom-0 h-36 opacity-16"
          style={{
            background: `linear-gradient(to top, ${colors.primary}, transparent)`,
          }}
        />
      )}

      {PARTICLE_SLOTS.map((p) => {
        const color = palette[p.id % palette.length];

        if (effect === 'snow') {
          return (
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
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'hearts') {
          const isHeart = p.id % 2 === 0;
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-hearts absolute top-0 flex items-center justify-center"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: isHeart ? '8px' : '5px',
                  height: isHeart ? '8px' : '3px',
                  opacity: p.opacity,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec + 1.5}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            >
              {isHeart ? (
                <svg
                  width="8"
                  height="8"
                  viewBox="0 0 8 8"
                  fill={color}
                  className="pixel-art"
                >
                  <path d="M1 1h2v1h2V1h2v1h1v2H7v1H6v1H5v1H3V6H2V5H1V4H0V2h1V1z" />
                </svg>
              ) : (
                <span
                  className="block w-full h-full rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
            </span>
          );
        }

        if (effect === 'leaves') {
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-leaves absolute top-0"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: `${p.id % 3 === 0 ? 7 : 5}px`,
                  height: `${p.id % 3 === 0 ? 4 : 3}px`,
                  backgroundColor: color,
                  borderRadius: '1px 5px 1px 5px',
                  opacity: p.opacity,
                  '--snow-drift': `${p.driftPx * 1.4}px`,
                  animationDuration: `${p.durationSec + 1.2}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'fireworks') {
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-firework absolute rounded-xs"
              style={
                {
                  left: `${p.leftPct}%`,
                  top: `${p.topPct}%`,
                  width: `${p.id % 4 === 0 ? 4 : 3}px`,
                  height: `${p.id % 4 === 0 ? 4 : 3}px`,
                  backgroundColor: color,
                  boxShadow: `0 0 6px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${2.8 + (p.id % 5) * 0.7}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'sparkles') {
          // Mix rising champagne sparkles with subtle golden pixel firework pops
          const isPop = p.id % 5 === 0;
          return (
            <span
              key={p.id}
              className={`holiday-particle absolute ${
                isPop ? 'holiday-effect-firework rounded-xs' : 'holiday-effect-sparkles top-0 rounded-full'
              }`}
              style={
                {
                  left: `${p.leftPct}%`,
                  ...(isPop ? { top: `${p.topPct}%` } : {}),
                  width: `${isPop ? 4 : p.sizePx}px`,
                  height: `${isPop ? 4 : p.sizePx}px`,
                  backgroundColor: isPop ? colors.accent : color,
                  boxShadow: `0 0 5px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${isPop ? 3.1 + (p.id % 3) * 0.8 : p.durationSec}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'spooky') {
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-spooky absolute top-0 rounded-full"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: `${p.id % 3 === 0 ? 6 : 3.5}px`,
                  height: `${p.id % 3 === 0 ? 6 : 3.5}px`,
                  backgroundColor: p.id % 3 === 1 ? colors.secondary : color,
                  boxShadow: `0 0 8px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec + 1.8}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        // shd-embers (The Division 2 Launch Anniversary)
        return (
          <span
            key={p.id}
            className="holiday-particle holiday-effect-sparkles absolute top-0 rounded-full"
            style={
              {
                left: `${p.leftPct}%`,
                width: `${p.id % 4 === 0 ? 3.5 : 2.5}px`,
                height: `${p.id % 4 === 0 ? 3.5 : 2.5}px`,
                backgroundColor: color,
                boxShadow: `0 0 6px ${colors.primary}`,
                '--snow-drift': `${p.driftPx}px`,
                animationDuration: `${5.6 + (p.id % 5) * 1.1}s`,
                animationDelay: `${p.delaySec}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

interface FestiveEdgeLightsProps {
  active: boolean;
  isPaused: boolean;
  edge: 'top' | 'bottom';
  holidayTheme?: HolidayThemeDefinition | null;
}

/**
 * Crisp miniature twinkling holiday string lights, crimson/amber edge glows, or SHD beacon bars
 * along the top and bottom HUD edges matching the active Holiday / Anniversary theme.
 */
export function FestiveEdgeLights({
  active,
  isPaused,
  edge,
  holidayTheme,
}: FestiveEdgeLightsProps) {
  if (!active || isPaused) return null;

  const colors = holidayTheme?.colors ?? {
    primary: FESTIVE_THEME_PALETTE.crimson,
    secondary: FESTIVE_THEME_PALETTE.pine,
    accent: FESTIVE_THEME_PALETTE.gold,
  };
  const edgeStyle = holidayTheme?.edgeStyle ?? 'string-lights';
  const wireColor = holidayTheme?.wireColor ?? 'rgba(21, 128, 61, 0.72)';

  if (edgeStyle === 'glow-bar' || edgeStyle === 'beacon') {
    const gradient =
      edgeStyle === 'beacon'
        ? `linear-gradient(90deg, transparent 0%, ${colors.primary} 22%, ${colors.secondary} 50%, ${colors.accent} 65%, ${colors.primary} 82%, transparent 100%)`
        : `linear-gradient(90deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.accent} 100%)`;

    return (
      <div
        aria-hidden="true"
        className={`holiday-glow-bar pointer-events-none absolute inset-x-0 z-20 ${
          edge === 'top' ? 'top-0' : 'bottom-0'
        } ${edgeStyle === 'beacon' ? 'h-[3px]' : 'h-[2px]'}`}
        style={{
          background: gradient,
          boxShadow: `0 0 10px ${colors.primary}`,
        }}
      />
    );
  }

  const bulbPalette = [colors.primary, colors.secondary, colors.accent];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-20 flex items-center justify-between px-3 ${
        edge === 'top' ? 'top-[2px]' : 'bottom-[1px]'
      }`}
    >
      <div
        className={`absolute inset-x-0 h-[1px] ${
          edge === 'top' ? 'top-0' : 'bottom-0'
        }`}
        style={{ backgroundColor: wireColor }}
      />
      {Array.from({ length: 18 }, (_, i) => {
        const bulbColor = bulbPalette[i % bulbPalette.length];
        return (
          <span
            key={`${edge}-${i}`}
            className="festive-bulb relative inline-block w-[5px] h-[6px] rounded-full"
            style={{
              backgroundColor: bulbColor,
              boxShadow: `0 0 6px 1px ${bulbColor}`,
              animationDuration: `${1.8 + (i % 4) * 0.35}s`,
              animationDelay: `${-((i % 5) * 0.45)}s`,
            }}
          />
        );
      })}
    </div>
  );
}
