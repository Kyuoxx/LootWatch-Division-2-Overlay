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
        {/* Left Brand Block */}
        <div data-tauri-drag-region className="flex items-center gap-2 shrink-0">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="var(--accent-color)"
              strokeWidth="2.3"
              strokeDasharray="42 14"
            />
            <circle cx="12" cy="12" r="3.2" fill="var(--accent-color)" />
          </svg>

          <div data-tauri-drag-region className="leading-none">
            <div
              data-tauri-drag-region
              className="text-[19px] font-bold tracking-wider text-white whitespace-nowrap leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              LOOTWATCH
            </div>
            <div
              data-tauri-drag-region
              className="text-[10.5px] font-medium text-slate-300 mt-0.5 whitespace-nowrap leading-none"
            >
              By Kyuox
            </div>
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
