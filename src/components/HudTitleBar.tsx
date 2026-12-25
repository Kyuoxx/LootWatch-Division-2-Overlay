import React, { useEffect, useState } from 'react';
import { Pin, PinOff } from 'lucide-react';
import { startWindowDragging } from '../lib/tauriOverlay';
import {
  getHolidayGreeting,
  type HolidayThemeDefinition,
} from '../data/holidayThemes';

interface HudTitleBarProps {
  agentName?: string;
  isLoggedIn?: boolean;
  isOverlayVisible?: boolean;
  isPinned?: boolean;
  festiveTheme?: boolean;
  holidayTheme?: HolidayThemeDefinition | null;
  disableDrag?: boolean;
  onTogglePin?: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLElement>) => void;
}

export function getAgentTimeOfDayGreeting(
  date: Date = new Date(),
  recipient = 'Agent'
): string {
  const name = recipient.trim() || 'Agent';
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return `Good Morning, ${name}`;
  }
  if (hour >= 12 && hour < 18) {
    return `Good Afternoon, ${name} — Ready for Patrol`;
  }
  if (hour >= 18 && hour < 22) {
    return `Good Night to grind, ${name}`;
  }
  return `Late Night Grind, ${name} — Stay Sharp`;
}

export function getFestiveTimeOfDayGreeting(
  date: Date = new Date(),
  recipient = 'Agent'
): string {
  const name = recipient.trim() || 'Agent';
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return `Merry Christmas & Happy Hunting, ${name}`;
  }
  if (hour >= 12 && hour < 18) {
    return `Season's Greetings from the SHD, ${name}`;
  }
  if (hour >= 18 && hour < 22) {
    return `Cozy Night to Grind, ${name}`;
  }
  return `Silent Night, Deadly Agent — ${name}`;
}

function renderFormattedGreeting(text: string, highlightName: string): React.ReactNode {
  const idx = text.indexOf(highlightName);
  if (idx < 0 || !highlightName) {
    return text;
  }
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-[var(--accent-color)]">{highlightName}</span>
      {text.slice(idx + highlightName.length)}
    </>
  );
}

export function HudTitleBar({
  agentName,
  isLoggedIn = false,
  isOverlayVisible = true,
  isPinned = false,
  festiveTheme = false,
  holidayTheme = null,
  disableDrag = false,
  onTogglePin,
  onMouseDownDrag,
}: HudTitleBarProps) {
  const recipientName =
    isLoggedIn && agentName && agentName.trim().length > 0
      ? agentName.trim()
      : 'Agent';

  const computeGreeting = (d: Date) =>
    holidayTheme
      ? getHolidayGreeting(holidayTheme, d, recipientName)
      : festiveTheme
        ? getFestiveTimeOfDayGreeting(d, recipientName)
        : getAgentTimeOfDayGreeting(d, recipientName);

  const [greeting, setGreeting] = useState<string>(() =>
    computeGreeting(new Date())
  );

  useEffect(() => {
    setGreeting(computeGreeting(new Date()));
    if (!isOverlayVisible) return;
    const id = window.setInterval(() => {
      setGreeting(computeGreeting(new Date()));
    }, 60_000);
    return () => window.clearInterval(id);
  }, [isOverlayVisible, recipientName, festiveTheme, holidayTheme?.id]);

  const handlePointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disableDrag) return;
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) {
      return;
    }
    void startWindowDragging();
    onMouseDownDrag?.(e);
  };

  return (
    <header
      data-tauri-drag-region={!disableDrag ? '' : undefined}
      onMouseDown={handlePointerDown}
      className={`px-3.5 py-2.5 border-b border-white/10 select-none shrink-0 ${
        disableDrag ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Single Tactical Row: LOOTWATCH + By Kyuox on Left, Time-of-Day Greeting + Pin Toggle on Right */}
      <div
        data-tauri-drag-region
        className="flex items-center justify-between gap-2.5 min-w-0"
      >
        {/* Left Brand Block with subtle Festive / Holiday lights & accents */}
        <div
          data-tauri-drag-region
          className="relative leading-none shrink-0 pt-1.5"
        >
          {festiveTheme && (() => {
            const themeId = holidayTheme?.id || 'christmas';
            const c1 = holidayTheme?.colors.primary || '#DC2626';
            const c2 = holidayTheme?.colors.secondary || '#15803D';
            const c3 = holidayTheme?.colors.accent || '#F59E0B';

            if (themeId === 'christmas') {
              const palette = [c1, c3, c2, c1, c3, c2, c1];
              const bulbs = [
                { x: 14, y: 7 },
                { x: 34, y: 9.5 },
                { x: 56, y: 8 },
                { x: 76, y: 5.5 },
                { x: 96, y: 3.5 },
                { x: 118, y: 3 },
                { x: 138, y: 4.5 },
              ];
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-1 -left-1 w-[calc(100%+8px)] h-[16px] overflow-visible"
                >
                  <path
                    d="M 2 4 Q 38 12, 75 5 T 148 4"
                    fill="none"
                    stroke={holidayTheme?.wireColor || 'rgba(21, 128, 61, 0.72)'}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  {bulbs.map((b, i) => {
                    const color = palette[i % palette.length];
                    return (
                      <g key={i}>
                        <circle
                          cx={b.x}
                          cy={b.y + 1.8}
                          r={4.2}
                          fill={color}
                          opacity={0.28}
                          style={{
                            animation: `lwFestiveTwinkle ${1.9 + (i % 3) * 0.45}s ease-in-out ${i * 0.22}s infinite`,
                          }}
                        />
                        <ellipse
                          cx={b.x}
                          cy={b.y + 1.8}
                          rx={1.9}
                          ry={2.5}
                          fill={color}
                          stroke="rgba(255,255,255,0.4)"
                          strokeWidth="0.4"
                          style={{
                            animation: `lwFestiveTwinkle ${1.9 + (i % 3) * 0.45}s ease-in-out ${i * 0.22}s infinite`,
                          }}
                        />
                      </g>
                    );
                  })}
                </svg>
              );
            }

            if (themeId === 'halloween') {
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-2 -left-1 w-[calc(100%+8px)] h-[18px] overflow-visible"
                >
                  {[
                    { x: 10, y: 10, s: 0.9 },
                    { x: 138, y: 9.5, s: 1.0 },
                    { x: 76, y: 6.5, s: 0.72 },
                  ].map((p, i) => (
                    <g key={i} transform={`translate(${p.x}, ${p.y}) scale(${p.s})`}>
                      {/* Stem */}
                      <rect x="-1" y="-7.5" width="2" height="3" rx="0.6" fill="#3F6212" />
                      {/* Pumpkin body */}
                      <ellipse cx="-2.4" cy="-1.5" rx="3.4" ry="4" fill="#EA580C" />
                      <ellipse cx="2.4" cy="-1.5" rx="3.4" ry="4" fill="#EA580C" />
                      <ellipse cx="0" cy="-1.5" rx="3.2" ry="4.3" fill="#F97316" />
                      {/* Glowing jack-o'-lantern eyes & grin */}
                      <polygon
                        points="-2.6,-2.8 -1.2,-2.8 -1.9,-1.3"
                        fill="#FEF08A"
                        style={{ animation: `lwFestiveTwinkle ${1.8 + i * 0.35}s ease-in-out infinite` }}
                      />
                      <polygon
                        points="1.2,-2.8 2.6,-2.8 1.9,-1.3"
                        fill="#FEF08A"
                        style={{ animation: `lwFestiveTwinkle ${1.8 + i * 0.35}s ease-in-out infinite` }}
                      />
                      <path
                        d="M -2.5 0.6 Q 0 2.1, 2.5 0.6"
                        fill="none"
                        stroke="#FEF08A"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                      />
                    </g>
                  ))}
                </svg>
              );
            }

            if (themeId === 'independence') {
              const bursts = [
                { x: 18, y: 4, col: '#EF4444', r: 5.5, d: '0s' },
                { x: 132, y: 3, col: '#3B82F6', r: 6.2, d: '0.45s' },
                { x: 78, y: 2.5, col: '#F8FAFC', r: 4.8, d: '0.9s' },
              ];
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-2 -left-1 w-[calc(100%+8px)] h-[18px] overflow-visible"
                >
                  {bursts.map((b, bi) => (
                    <g
                      key={bi}
                      transform={`translate(${b.x}, ${b.y})`}
                      style={{ animation: `lwFestiveTwinkle 1.6s ease-in-out ${b.d} infinite` }}
                    >
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                        const rad = (deg * Math.PI) / 180;
                        const x2 = Math.cos(rad) * b.r;
                        const y2 = Math.sin(rad) * b.r;
                        return (
                          <line
                            key={deg}
                            x1={Math.cos(rad) * 1.4}
                            y1={Math.sin(rad) * 1.4}
                            x2={x2}
                            y2={y2}
                            stroke={b.col}
                            strokeWidth="1"
                            strokeLinecap="round"
                          />
                        );
                      })}
                      <circle cx="0" cy="0" r="1.2" fill="#FFFFFF" />
                    </g>
                  ))}
                </svg>
              );
            }

            if (themeId === 'valentines') {
              const hearts = [
                { x: 12, y: 6, s: 0.75, col: c1, d: '0s' },
                { x: 76, y: 3, s: 0.6, col: c3, d: '0.35s' },
                { x: 138, y: 5.5, s: 0.8, col: c2, d: '0.7s' },
              ];
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-2 -left-1 w-[calc(100%+8px)] h-[18px] overflow-visible"
                >
                  {hearts.map((h, i) => (
                    <path
                      key={i}
                      transform={`translate(${h.x}, ${h.y}) scale(${h.s})`}
                      d="M0 3 C -4 -0.5, -6 -4.5, -3 -6 C -1.2 -6.8, 0 -5.2, 0 -4 C 0 -5.2, 1.2 -6.8, 3 -6 C 6 -4.5, 4 -0.5, 0 3 Z"
                      fill={h.col}
                      style={{ animation: `lwFestiveTwinkle ${1.9 + i * 0.3}s ease-in-out ${h.d} infinite` }}
                    />
                  ))}
                </svg>
              );
            }

            if (themeId === 'new-year') {
              const stars = [
                { x: 10, y: 6, r: 4.5, col: c1, d: '0s' },
                { x: 46, y: 3, r: 3.2, col: c3, d: '0.3s' },
                { x: 96, y: 3.5, r: 3.8, col: c2, d: '0.55s' },
                { x: 136, y: 5, r: 4.8, col: c1, d: '0.2s' },
              ];
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-2 -left-1 w-[calc(100%+8px)] h-[18px] overflow-visible"
                >
                  {stars.map((s, i) => (
                    <path
                      key={i}
                      transform={`translate(${s.x}, ${s.y})`}
                      d={`M0 ${-s.r} L${s.r * 0.28} ${-s.r * 0.28} L${s.r} 0 L${s.r * 0.28} ${s.r * 0.28} L0 ${s.r} L${-s.r * 0.28} ${s.r * 0.28} L${-s.r} 0 L${-s.r * 0.28} ${-s.r * 0.28} Z`}
                      fill={s.col}
                      style={{ animation: `lwFestiveTwinkle ${1.6 + i * 0.3}s ease-in-out ${s.d} infinite` }}
                    />
                  ))}
                </svg>
              );
            }

            if (themeId === 'thanksgiving') {
              const leaves = [
                { x: 12, y: 6, rot: -22, col: '#D97706' },
                { x: 76, y: 3, rot: 14, col: '#B45309' },
                { x: 136, y: 5.5, rot: 28, col: '#F59E0B' },
              ];
              return (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 18"
                  className="pointer-events-none absolute -top-2 -left-1 w-[calc(100%+8px)] h-[18px] overflow-visible"
                >
                  {leaves.map((l, i) => (
                    <path
                      key={i}
                      transform={`translate(${l.x}, ${l.y}) rotate(${l.rot})`}
                      d="M0 -4.5 L1.5 -1.5 L4.5 -2 L2.2 0.8 L3.2 3.5 L0 2 L-3.2 3.5 L-2.2 0.8 L-4.5 -2 L-1.5 -1.5 Z"
                      fill={l.col}
                      stroke="#78350F"
                      strokeWidth="0.4"
                    />
                  ))}
                </svg>
              );
            }

            // Div 2 Anniversary: SHD tactical amber diamond beacons
            return (
              <svg
                aria-hidden="true"
                viewBox="0 0 150 18"
                className="pointer-events-none absolute -top-1.5 -left-1 w-[calc(100%+8px)] h-[16px] overflow-visible"
              >
                <line
                  x1="6"
                  y1="4"
                  x2="144"
                  y2="4"
                  stroke="#FF6B00"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {[14, 75, 136].map((x, i) => (
                  <polygon
                    key={i}
                    points={`${x},0.5 ${x + 3},4 ${x},7.5 ${x - 3},4`}
                    fill="#FF6B00"
                    style={{ animation: `lwFestiveTwinkle ${1.8 + i * 0.25}s ease-in-out infinite` }}
                  />
                ))}
              </svg>
            );
          })()}
          <div
            data-tauri-drag-region
            className={`text-[22px] tracking-[0.06em] text-white whitespace-nowrap leading-none ${
              festiveTheme ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.18)]' : ''
            }`}
            style={{
              fontFamily: '"Scenesa", var(--font-display), sans-serif',
              textShadow: festiveTheme
                ? `0 0 10px ${holidayTheme?.colors.primary || '#DC2626'}55`
                : undefined,
            }}
          >
            LOOTWATCH
          </div>
          <div
            data-tauri-drag-region
            className="text-[8.5px] font-medium tracking-[0.14em] uppercase text-slate-300/90 mt-0.5 whitespace-nowrap leading-none"
          >
            By Kyuox
          </div>
        </div>

        {/* Right Side: Bold Time-of-Day Personalized Greeting + Overlay Pin Toggle */}
        <div
          data-tauri-drag-region
          className="flex items-center justify-end gap-2 min-w-0 flex-1"
        >
          <div
            data-tauri-drag-region
            title={greeting}
            className="min-w-0 flex items-center justify-end gap-1.5 text-[14.5px] font-semibold tracking-tight text-white leading-tight truncate"
          >
            <span
              className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)] shrink-0"
              aria-hidden="true"
            />
            <span data-tauri-drag-region className="truncate">
              {renderFormattedGreeting(greeting, recipientName)}
            </span>
          </div>

          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              aria-pressed={isPinned}
              title={
                isPinned
                  ? 'Overlay Pinned (Auto-Hide OFF — click to unpin)'
                  : 'Pin Overlay Over Gameplay (Prevents Auto-Hide on Game Focus)'
              }
              aria-label={isPinned ? 'Unpin overlay' : 'Pin overlay'}
              className={`shrink-0 p-1.5 rounded border transition-colors ${
                isPinned
                  ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/60 text-[var(--accent-color)]'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {isPinned ? (
                <Pin className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <PinOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
