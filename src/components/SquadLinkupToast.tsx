import { useEffect, useState } from 'react';
import { formatCoopDuration } from '../lib/squadTracker';

export type SquadTierId = 'first' | 'regular' | 'buddies' | 'veteran';

export function getSquadTierMeta(sessions: number, minutes: number): {
  id: SquadTierId;
  badge: string;
  subtitle: string;
  borderClass: string;
  accentText: string;
} {
  if (sessions >= 15 || minutes >= 600) {
    return {
      id: 'veteran',
      badge: 'CORE SQUAD',
      subtitle: `${sessions}× · ${formatCoopDuration(minutes)} played together`,
      borderClass: 'border-amber-400/60 border-l-amber-400',
      accentText: 'text-amber-300',
    };
  }
  if (sessions >= 5 || minutes >= 120) {
    return {
      id: 'buddies',
      badge: 'FREQUENT SQUAD',
      subtitle: `${sessions}× · ${formatCoopDuration(minutes)} played together`,
      borderClass: 'border-[#FF6B00]/60 border-l-[#FF6B00]',
      accentText: 'text-[#FF9447]',
    };
  }
  if (sessions >= 1 || minutes > 0) {
    return {
      id: 'regular',
      badge: 'SQUAD',
      subtitle: `${sessions}× · ${formatCoopDuration(minutes)} played together`,
      borderClass: 'border-emerald-400/55 border-l-emerald-400',
      accentText: 'text-emerald-300',
    };
  }
  return {
    id: 'first',
    badge: 'FIRST SESSION',
    subtitle: 'First time playing together',
    borderClass: 'border-sky-400/55 border-l-sky-400',
    accentText: 'text-sky-300',
  };
}

export function SquadLinkupToast({
  friendName,
  sessions,
  minutes,
  onClose,
  autoFadeMs = 4500,
}: {
  friendName: string;
  sessions: number;
  minutes: number;
  onClose?: () => void;
  autoFadeMs?: number;
}) {
  const [exiting, setExiting] = useState(false);
  const tier = getSquadTierMeta(sessions, minutes);

  useEffect(() => {
    setExiting(false);
    const fadeTimer = window.setTimeout(() => setExiting(true), autoFadeMs);
    const closeTimer = window.setTimeout(() => onClose?.(), autoFadeMs + 280);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [friendName, sessions, minutes, autoFadeMs, onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onClose}
      className={`w-[340px] rounded-r-md border border-l-[3px] bg-[#0B0D12]/96 px-4 py-2.5 shadow-2xl cursor-pointer select-none space-y-0.5 ${
        tier.borderClass
      } ${exiting ? 'animate-reshade-out' : 'animate-reshade-in'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[9px] font-mono font-bold uppercase tracking-wider ${tier.accentText}`}>
          {tier.badge}
        </span>
      </div>
      <div className="text-[13.5px] font-bold text-white truncate">
        {friendName} is online
      </div>
      <div className="text-[10.5px] text-slate-300 truncate">
        {tier.subtitle}
      </div>
    </div>
  );
}
