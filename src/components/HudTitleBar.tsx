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
          {festiveTheme && (
            <svg
              aria-hidden="true"
              viewBox="0 0 150 18"
              className="pointer-events-none absolute -top-1 -left-1 w-[calc(100%+8px)] h-[16px] overflow-visible"
            >
              {/* Delicate draped wire matching active holiday theme */}
              <path
                d="M 2 4 Q 38 12, 75 5 T 148 4"
                fill="none"
                stroke={holidayTheme?.wireColor || 'rgba(21, 128, 61, 0.72)'}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {(() => {
                const c1 = holidayTheme?.colors.primary || '#DC2626';
                const c2 = holidayTheme?.colors.secondary || '#15803D';
                const c3 = holidayTheme?.colors.accent || '#F59E0B';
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
                return bulbs.map((b, i) => {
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
                });
              })()}
            </svg>
          )}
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
