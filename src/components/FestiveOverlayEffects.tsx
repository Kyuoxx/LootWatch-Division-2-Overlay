import React from 'react';
import type { HolidayThemeDefinition } from '../data/holidayThemes';
import { FESTIVE_THEME_PALETTE } from '../lib/themeAccents';

interface FestiveSnowLayerProps {
  active: boolean;
  isPaused: boolean;
  holidayTheme?: HolidayThemeDefinition | null;
}

const PARTICLE_SLOTS = Array.from({ length: 44 }, (_, idx) => {
  const leftPct = ((idx * 19 + 3) % 94) + 3;
  const topPct = ((idx * 29 + 7) % 82) + 6;
  const isHero = idx % 4 === 0;
  const isMed = idx % 2 === 0;
  const sizePx = isHero ? 15 + (idx % 3) * 2 : isMed ? 6 + (idx % 3) * 1.5 : 3.5;
  const durationSec = isHero
    ? 8.5 + (idx % 5) * 1.4
    : 5.8 + (idx % 6) * 1.15;
  const delaySec = -((idx * 0.93) % 10.5);
  const driftPx = idx % 2 === 0 ? 18 + (idx % 5) * 5 : -(16 + (idx % 4) * 5);
  const opacity = isHero ? 0.50 : isMed ? 0.38 : 0.28;
  return {
    id: idx,
    leftPct,
    topPct,
    sizePx,
    durationSec,
    delaySec,
    driftPx,
    opacity,
    isHero,
    isMed,
  };
});

function SnowflakeGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      style={{ filter: `drop-shadow(0 0 4px ${color})` }}
    >
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
      <path d="M12 5.5l-2.2-2M12 5.5l2.2-2M12 18.5l-2.2 2M12 18.5l2.2 2" />
      <path d="M5.5 12l-2-2.2M5.5 12l-2 2.2M18.5 12l2-2.2M18.5 12l2 2.2" />
    </svg>
  );
}

function LeafGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ filter: `drop-shadow(0 0 3px ${color}80)` }}
    >
      <path d="M12 2l2.1 5.2 4.1-2-1.8 4.9 4.6 1.2-3.4 3.4 1.6 2.7-4.8-.6-.4 4.2h-4l-.4-4.2-4.8.6 1.6-2.7L3 11.3l4.6-1.2-1.8-4.9 4.1 2L12 2z" />
    </svg>
  );
}

function StarburstGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
    >
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.6 3.6M15.5 15.5l3.6 3.6M19.1 4.9l-3.6 3.6M8.5 15.5l-3.6 3.6" />
      <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" stroke="none" />
    </svg>
  );
}

function BatGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size * 0.65}
      viewBox="0 0 32 20"
      fill={color}
      style={{ filter: `drop-shadow(0 0 5px ${color}99)` }}
    >
      <path d="M16 7c-1.2-2.2-2.2-3.5-3.4-3.5-.6 0-1 .8-1 2.2C9.2 3.2 5.4 2 1 2c3.2 3 4.2 6.8 3.2 10.2 2.4-1.6 4.4-1.6 6.2.4 1.3-1.6 2.8-2 5.6-1.6 2.8-.4 4.3 0 5.6 1.6 1.8-2 3.8-2 6.2-.4-1-3.4 0-7.2 3.2-10.2-4.4 0-8.2 1.2-10.6 3.7 0-1.4-.4-2.2-1-2.2C18.2 3.5 17.2 4.8 16 7z" />
    </svg>
  );
}

function HeartGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ filter: `drop-shadow(0 0 5px ${color}aa)` }}
    >
      <path d="M12 21.2s-7.4-4.7-9.6-9C.6 8.6 2.5 4.8 6.4 4.2c2.1-.3 4.2.7 5.6 2.4 1.4-1.7 3.5-2.7 5.6-2.4 3.9.6 5.8 4.4 4 8-2.2 4.3-9.6 9-9.6 9z" />
    </svg>
  );
}

/**
 * Pronounced, GPU-composited seasonal foreground effects rendered ABOVE cards
 * with `pointer-events: none` so clicks pass cleanly through.
 * Automatically unmounts when F9 hides the overlay or document.hidden is true (0% idle cost).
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
      className="pointer-events-none absolute inset-0 z-0 opacity-45 overflow-hidden"
    >
      {/* Subtle themed ambient edge vignettes */}
      {effect === 'snow' && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-20 opacity-25"
            style={{
              background:
                'linear-gradient(to bottom, rgba(224,242,254,0.35), transparent)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-16 opacity-25"
            style={{
              background:
                'linear-gradient(to top, rgba(224,242,254,0.3), transparent)',
            }}
          />
        </>
      )}

      {effect === 'spooky' && (
        <>
          <div
            className="absolute inset-x-0 bottom-0 h-44 opacity-28"
            style={{
              background: `linear-gradient(to top, ${colors.accent}88, transparent)`,
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-24 opacity-20"
            style={{
              background: `linear-gradient(to bottom, ${colors.primary}66, transparent)`,
            }}
          />
        </>
      )}

      {effect === 'hearts' && (
        <div
          className="absolute inset-x-0 bottom-0 h-28 opacity-20"
          style={{
            background: `linear-gradient(to top, ${colors.primary}77, transparent)`,
          }}
        />
      )}

      {effect === 'shd-embers' && (
        <div
          className="absolute inset-x-0 bottom-0 h-36 opacity-28"
          style={{
            background: `linear-gradient(to top, ${colors.primary}66, transparent)`,
          }}
        />
      )}

      {effect === 'leaves' && (
        <div
          className="absolute inset-x-0 bottom-0 h-24 opacity-22"
          style={{
            background: `linear-gradient(to top, ${colors.primary}66, transparent)`,
          }}
        />
      )}

      {PARTICLE_SLOTS.map((p) => {
        const color = palette[p.id % palette.length];

        if (effect === 'snow') {
          if (p.isHero) {
            return (
              <span
                key={p.id}
                className="festive-snowflake-spin absolute -top-5 flex items-center justify-center"
                style={
                  {
                    left: `${p.leftPct}%`,
                    opacity: p.opacity,
                    '--snow-drift': `${p.driftPx}px`,
                    animationDuration: `${p.durationSec + 2.2}s`,
                    animationDelay: `${p.delaySec}s`,
                  } as React.CSSProperties
                }
              >
                <SnowflakeGlyph
                  size={p.sizePx}
                  color={p.id % 8 === 0 ? '#BAE6FD' : '#FFFFFF'}
                />
              </span>
            );
          }
          return (
            <span
              key={p.id}
              className="festive-snowflake absolute -top-2 rounded-full bg-white"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: `${p.sizePx}px`,
                  height: `${p.sizePx}px`,
                  opacity: p.opacity,
                  boxShadow: '0 0 6px rgba(255,255,255,0.8)',
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'hearts') {
          const isHeart = p.id % 3 !== 1;
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-hearts absolute -top-4 flex items-center justify-center"
              style={
                {
                  left: `${p.leftPct}%`,
                  opacity: p.opacity,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec + 1.1}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            >
              {isHeart ? (
                <HeartGlyph size={p.isHero ? 14 : 9} color={color} />
              ) : (
                <span
                  className="block rounded-full"
                  style={{
                    width: '6px',
                    height: '3.5px',
                    backgroundColor: colors.accent,
                    boxShadow: `0 0 6px ${colors.accent}`,
                  }}
                />
              )}
            </span>
          );
        }

        if (effect === 'leaves') {
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-leaves absolute -top-5 flex items-center justify-center"
              style={
                {
                  left: `${p.leftPct}%`,
                  opacity: p.opacity,
                  '--snow-drift': `${p.driftPx * 1.5}px`,
                  animationDuration: `${p.durationSec + 1.0}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            >
              {p.isHero ? (
                <LeafGlyph size={p.sizePx} color={color} />
              ) : (
                <span
                  className="block"
                  style={{
                    width: `${p.isMed ? 9 : 6}px`,
                    height: `${p.isMed ? 5 : 3.5}px`,
                    backgroundColor: color,
                    borderRadius: '1px 7px 1px 7px',
                    boxShadow: `0 0 4px ${color}80`,
                  }}
                />
              )}
            </span>
          );
        }

        if (effect === 'fireworks') {
          if (p.isHero || p.id % 5 === 0) {
            return (
              <span
                key={p.id}
                className="holiday-particle holiday-effect-firework absolute"
                style={
                  {
                    left: `${p.leftPct}%`,
                    top: `${p.topPct}%`,
                    opacity: p.opacity,
                    '--snow-drift': `${p.driftPx * 0.4}px`,
                    animationDuration: `${2.4 + (p.id % 4) * 0.65}s`,
                    animationDelay: `${p.delaySec}s`,
                  } as React.CSSProperties
                }
              >
                <StarburstGlyph size={p.isHero ? 20 : 13} color={color} />
              </span>
            );
          }
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-firework absolute rounded-full"
              style={
                {
                  left: `${p.leftPct}%`,
                  top: `${p.topPct}%`,
                  width: '4.5px',
                  height: '4.5px',
                  backgroundColor: color,
                  boxShadow: `0 0 8px 1px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${2.2 + (p.id % 5) * 0.55}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'sparkles') {
          if (p.isHero) {
            return (
              <span
                key={p.id}
                className="holiday-particle holiday-effect-firework absolute"
                style={
                  {
                    left: `${p.leftPct}%`,
                    top: `${p.topPct}%`,
                    opacity: p.opacity,
                    '--snow-drift': `${p.driftPx * 0.3}px`,
                    animationDuration: `${2.8 + (p.id % 3) * 0.7}s`,
                    animationDelay: `${p.delaySec}s`,
                  } as React.CSSProperties
                }
              >
                <StarburstGlyph size={16} color={color} />
              </span>
            );
          }
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-sparkles absolute top-0 rounded-full"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: `${p.isMed ? 5 : 3.5}px`,
                  height: `${p.isMed ? 5 : 3.5}px`,
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec}s`,
                  animationDelay: `${p.delaySec}s`,
                } as React.CSSProperties
              }
            />
          );
        }

        if (effect === 'spooky') {
          if (p.isHero && p.id % 8 === 0) {
            return (
              <span
                key={p.id}
                className="holiday-particle holiday-effect-bat absolute -top-4"
                style={
                  {
                    left: `${p.leftPct}%`,
                    opacity: 0.85,
                    '--snow-drift': `${p.driftPx * 2.2}px`,
                    animationDuration: `${8.2 + (p.id % 4) * 1.4}s`,
                    animationDelay: `${p.delaySec}s`,
                  } as React.CSSProperties
                }
              >
                <BatGlyph size={20} color={p.id % 16 === 0 ? '#0F172A' : colors.accent} />
              </span>
            );
          }
          return (
            <span
              key={p.id}
              className="holiday-particle holiday-effect-spooky absolute top-0 rounded-full"
              style={
                {
                  left: `${p.leftPct}%`,
                  width: `${p.isMed ? 7 : 4.5}px`,
                  height: `${p.isMed ? 7 : 4.5}px`,
                  backgroundColor: p.id % 3 === 1 ? colors.secondary : color,
                  boxShadow: `0 0 10px 1px ${color}`,
                  '--snow-drift': `${p.driftPx}px`,
                  animationDuration: `${p.durationSec + 1.2}s`,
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
            className="holiday-particle holiday-effect-sparkles absolute top-0"
            style={
              {
                left: `${p.leftPct}%`,
                width: `${p.isHero ? 6 : p.isMed ? 4.5 : 3}px`,
                height: `${p.isHero ? 6 : p.isMed ? 4.5 : 3}px`,
                borderRadius: p.isHero ? '1px' : '9999px',
                transform: p.isHero ? 'rotate(45deg)' : undefined,
                backgroundColor: color,
                boxShadow: `0 0 9px 1px ${colors.primary}`,
                '--snow-drift': `${p.driftPx}px`,
                animationDuration: `${5.0 + (p.id % 5) * 0.9}s`,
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
 * Unique themed borders framing the overlay for EVERY Holiday / Anniversary theme:
 * candy-cane & icicle fringe for Christmas, Art-Deco gold trim for New Year's,
 * pulsing crimson ribbon for Valentine's, SHD chevron rails for Anniversary,
 * patriotic bunting for 4th of July, haunted slime/ember trim for Halloween,
 * and warm braided harvest trim for Thanksgiving.
 */
export function FestiveEdgeLights({
  active,
  isPaused,
  edge,
  holidayTheme,
}: FestiveEdgeLightsProps) {
  if (!active || isPaused) return null;

  const themeId = holidayTheme?.id ?? 'christmas';
  const colors = holidayTheme?.colors ?? {
    primary: FESTIVE_THEME_PALETTE.crimson,
    secondary: FESTIVE_THEME_PALETTE.pine,
    accent: FESTIVE_THEME_PALETTE.gold,
  };
  const edgeStyle = holidayTheme?.edgeStyle ?? 'string-lights';
  const wireColor = holidayTheme?.wireColor ?? 'rgba(21, 128, 61, 0.85)';

  // Unique patterned accent strip for every holiday
  const stripBackground =
    themeId === 'christmas'
      ? 'repeating-linear-gradient(-45deg, #DC2626 0px, #DC2626 10px, #FFFFFF 10px, #FFFFFF 20px, #15803D 20px, #15803D 30px)'
      : themeId === 'new-year'
        ? 'repeating-linear-gradient(90deg, #FACC15 0px, #FACC15 16px, #1E3A8A 16px, #1E3A8A 28px, #F8FAFC 28px, #F8FAFC 34px)'
        : themeId === 'valentines'
          ? 'repeating-linear-gradient(90deg, #F43F5E 0px, #EC4899 18px, #FDA4AF 32px, #F43F5E 48px)'
          : themeId === 'independence'
            ? 'repeating-linear-gradient(90deg, #EF4444 0px, #EF4444 12px, #FFFFFF 12px, #FFFFFF 24px, #2563EB 24px, #2563EB 36px)'
            : themeId === 'halloween'
              ? 'repeating-linear-gradient(90deg, #F97316 0px, #F97316 14px, #9333EA 14px, #9333EA 28px, #84CC16 28px, #84CC16 38px)'
              : themeId === 'thanksgiving'
                ? 'repeating-linear-gradient(90deg, #D97706 0px, #EA580C 16px, #EAB308 32px, #92400E 48px)'
                : `linear-gradient(90deg, transparent 0%, ${colors.primary} 18%, ${colors.secondary} 50%, ${colors.accent} 70%, ${colors.primary} 88%, transparent 100%)`;

  const bulbPalette = [colors.primary, colors.secondary, colors.accent, '#FFFFFF'];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-10 opacity-75 ${
        edge === 'top' ? 'top-0' : 'bottom-0'
      }`}
    >
      {/* Unique 4px themed border trim */}
      <div
        className="holiday-glow-bar w-full h-[4px]"
        style={{
          background: stripBackground,
          boxShadow: `0 0 12px ${colors.primary}aa`,
        }}
      />

      {/* Right-edge matching vertical festive border accent (rendered once with top edge) */}
      {edge === 'top' && (
        <div
          className="fixed-none pointer-events-none absolute top-[4px] right-0 w-[3px] opacity-85"
          style={{
            height: 'calc(100vh - 8px)',
            background: stripBackground,
            boxShadow: `0 0 10px ${colors.primary}99`,
          }}
        />
      )}

      {/* Christmas frosted icicle fringe beneath top border */}
      {edge === 'top' && themeId === 'christmas' && (
        <svg
          className="w-full h-3 block opacity-75"
          viewBox="0 0 400 14"
          preserveAspectRatio="none"
        >
          <path
            d="M0 0 H400 V2 L386 9 L374 2 L355 12 L342 2 L318 8 L302 2 L280 13 L264 2 L238 9 L224 2 L198 11 L182 2 L154 8 L138 2 L114 13 L98 2 L74 8 L58 2 L34 11 L16 2 Z"
            fill="rgba(224,242,254,0.65)"
          />
        </svg>
      )}

      {/* String lights overlay for string-light holidays */}
      {edgeStyle === 'string-lights' && (
        <div
          className={`relative flex items-center justify-between px-2.5 ${
            edge === 'top' ? '-mt-[11px]' : '-mb-[2px] -mt-[8px]'
          }`}
        >
          <div
            className={`absolute inset-x-0 h-[1.5px] ${
              edge === 'top' ? 'top-[2px]' : 'bottom-[2px]'
            }`}
            style={{ backgroundColor: wireColor }}
          />
          {Array.from({ length: 18 }, (_, i) => {
            const bulbColor = bulbPalette[i % bulbPalette.length];
            return (
              <span
                key={`${edge}-${i}`}
                className="festive-bulb relative inline-block w-[6px] h-[7px] rounded-full"
                style={{
                  backgroundColor: bulbColor,
                  boxShadow: `0 0 8px 2px ${bulbColor}`,
                  animationDuration: `${1.5 + (i % 4) * 0.3}s`,
                  animationDelay: `${-((i % 5) * 0.4)}s`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
