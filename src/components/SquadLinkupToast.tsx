import { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { formatCoopDuration } from '../lib/squadTracker';

function getStreakFlameStyle(streakDays: number): {
  sizeClass: string;
  colorClass: string;
} {
  if (streakDays >= 30) {
    return {
      sizeClass: 'w-6 h-6',
      colorClass: 'text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]',
    };
  }
  if (streakDays >= 14) {
    return {
      sizeClass: 'w-5 h-5',
      colorClass: 'text-rose-400 drop-shadow-[0_0_7px_rgba(251,113,133,0.75)]',
    };
  }
  if (streakDays >= 7) {
    return {
      sizeClass: 'w-4 h-4',
      colorClass: 'text-[#FF6B00] drop-shadow-[0_0_6px_rgba(255,107,0,0.75)]',
    };
  }
  if (streakDays >= 3) {
    return {
      sizeClass: 'w-3.5 h-3.5',
      colorClass: 'text-orange-400',
    };
  }
  return {
    sizeClass: 'w-3 h-3',
    colorClass: 'text-amber-400',
  };
}

export function SquadLinkupToast({
  friendName,
  sessions,
  minutes,
  streakDays,
  mode = 'squad',
  statusText,
  onClose,
  autoFadeMs = 7500,
  accentColor,
}: {
  friendName: string;
  sessions: number;
  minutes: number;
  streakDays?: number;
  mode?: 'online' | 'squad';
  statusText?: string;
  onClose?: () => void;
  autoFadeMs?: number;
  accentColor?: string;
}) {
  const [exiting, setExiting] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const accent = accentColor || 'var(--accent-color, #FF6B00)';
  const effectiveStreak = Math.max(0, streakDays ?? (sessions > 0 ? sessions : 0));
  const flame = getStreakFlameStyle(Math.max(1, effectiveStreak));

  useEffect(() => {
    setExiting(false);
    const fadeTimer = window.setTimeout(() => setExiting(true), autoFadeMs);
    const closeTimer = window.setTimeout(() => onCloseRef.current?.(), autoFadeMs + 340);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [autoFadeMs]);

  const title =
    mode === 'online' ? `${friendName} is online` : `${friendName} joined squad`;
  const subtitle =
    mode === 'online'
      ? statusText || 'In The Division 2'
      : `${Math.max(1, effectiveStreak)}-day streak${minutes > 0 ? ` · ${formatCoopDuration(minutes)}` : ''}`;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => onClose?.(), 320);
      }}
      style={{ borderLeftColor: accent }}
      className={`w-[340px] h-[64px] rounded-r-md border border-white/15 border-l-[3px] bg-[#0B0D12]/96 px-4 shadow-2xl cursor-pointer select-none flex items-center justify-between gap-3 transition-transform duration-300 ease-out ${
        exiting ? 'animate-squad-out' : 'animate-squad-in'
      }`}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="text-[13.5px] font-bold text-white truncate">{title}</div>
        <div className="text-[10.5px] text-slate-300 truncate font-mono">{subtitle}</div>
      </div>

      {effectiveStreak > 0 && (
        <div
          className="flex items-center gap-1 shrink-0"
          title={`${effectiveStreak}-day co-op streak`}
        >
          <Flame className={`${flame.sizeClass} ${flame.colorClass}`} aria-hidden="true" />
          <span className="text-[11px] font-mono font-bold text-white tabular-nums">
            {effectiveStreak}d
          </span>
        </div>
      )}
    </div>
  );
}
