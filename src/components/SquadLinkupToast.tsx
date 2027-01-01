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
  customTitle,
  onClose,
  autoFadeMs = 7500,
  accentColor,
  secondaryAccentColor,
  baseColor,
  scale = 1,
}: {
  friendName: string;
  sessions: number;
  minutes: number;
  streakDays?: number;
  mode?: 'online' | 'squad' | 'reset' | 'recap';
  statusText?: string;
  customTitle?: string;
  onClose?: () => void;
  autoFadeMs?: number;
  accentColor?: string;
  secondaryAccentColor?: string;
  baseColor?: string;
  scale?: number;
}) {
  const [exiting, setExiting] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const accent = accentColor || 'var(--accent-color, #FF6B00)';
  const secondary = secondaryAccentColor || accent;
  const effectiveStreak = Math.max(0, streakDays ?? (sessions > 0 ? sessions : 0));
  const flame = getStreakFlameStyle(Math.max(1, effectiveStreak));

  useEffect(() => {
    setExiting(false);
    const fadeTimer = window.setTimeout(() => setExiting(true), autoFadeMs);
    const closeTimer = window.setTimeout(() => onCloseRef.current?.(), autoFadeMs + 380);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [autoFadeMs]);

  const title =
    customTitle ||
    (mode === 'online'
      ? `${friendName} is online`
      : mode === 'reset'
        ? friendName
        : mode === 'recap'
          ? friendName
          : `${friendName} joined squad`);
  const subtitle =
    mode === 'online' || mode === 'reset' || mode === 'recap'
      ? statusText || 'In The Division 2'
      : `${Math.max(1, effectiveStreak)}-day streak${minutes > 0 ? ` · ${formatCoopDuration(minutes)}` : ''}`;

  const showFlame = (mode === 'online' || mode === 'squad') && effectiveStreak > 0;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => onClose?.(), 340);
      }}
      style={{
        borderLeftColor: accent,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'bottom left',
        background: `linear-gradient(125deg, color-mix(in srgb, ${accent} 18%, ${baseColor || '#0B0D12'}) 0%, ${baseColor || '#0B0D12'} 56%, color-mix(in srgb, ${secondary} 14%, ${baseColor || '#0B0D12'}) 100%)`,
        boxShadow: `0 10px 28px rgba(0,0,0,0.6), -2px 0 14px ${accent}38, inset 0 1px 0 ${secondary}2E`,
      }}
      className={`w-[340px] ${mode === 'recap' ? 'min-h-[76px] py-2.5' : 'h-[66px]'} rounded-r-lg border border-white/15 border-l-[3.5px] px-4 cursor-pointer select-none flex items-center justify-between gap-3 ${
        exiting ? 'animate-squad-out' : 'animate-squad-in'
      }`}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="text-[13.5px] font-bold text-white truncate">{title}</div>
        <div className={`text-[10.5px] text-slate-300 font-mono ${mode === 'recap' ? 'leading-snug' : 'truncate'}`}>
          {subtitle}
        </div>
      </div>

      {showFlame && (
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
