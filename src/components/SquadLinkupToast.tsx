import { Users, Shield, Flame, Crown } from 'lucide-react';
import { formatCoopDuration } from '../lib/squadTracker';

export type SquadTierId = 'first' | 'regular' | 'buddies' | 'veteran';

export function getSquadTierMeta(sessions: number, minutes: number): {
  id: SquadTierId;
  badge: string;
  tagline: string;
  borderClass: string;
  accentText: string;
  glowBg: string;
  barClass: string;
} {
  if (sessions >= 15 || minutes >= 600) {
    return {
      id: 'veteran',
      badge: 'SHD LEGENDS',
      tagline: 'Unstoppable duo linked up!',
      borderClass: 'border-amber-400/75 border-l-amber-400',
      accentText: 'text-amber-300',
      glowBg: 'from-amber-400/18 to-transparent',
      barClass: 'bg-amber-400',
    };
  }
  if (sessions >= 5 || minutes >= 120) {
    return {
      id: 'buddies',
      badge: 'BATTLE BUDDIES',
      tagline: 'Back in formation — time to shred.',
      borderClass: 'border-[#FF6B00]/70 border-l-[#FF6B00]',
      accentText: 'text-[#FF9447]',
      glowBg: 'from-[#FF6B00]/18 to-transparent',
      barClass: 'bg-[#FF6B00]',
    };
  }
  if (sessions >= 1 || minutes > 0) {
    return {
      id: 'regular',
      badge: 'SQUAD LINK-UP',
      tagline: 'Dropped in together again.',
      borderClass: 'border-emerald-400/65 border-l-emerald-400',
      accentText: 'text-emerald-300',
      glowBg: 'from-emerald-400/16 to-transparent',
      barClass: 'bg-emerald-400',
    };
  }
  return {
    id: 'first',
    badge: 'FIRST LINK-UP',
    tagline: 'New squadmate active in Division 2!',
    borderClass: 'border-sky-400/65 border-l-sky-400',
    accentText: 'text-sky-300',
    glowBg: 'from-sky-400/16 to-transparent',
    barClass: 'bg-sky-400',
  };
}

function TierIcon({ id, className }: { id: SquadTierId; className: string }) {
  switch (id) {
    case 'veteran':
      return <Crown className={className} aria-hidden="true" />;
    case 'buddies':
      return <Flame className={className} aria-hidden="true" />;
    case 'regular':
      return <Shield className={className} aria-hidden="true" />;
    default:
      return <Users className={className} aria-hidden="true" />;
  }
}

export function SquadLinkupToast({
  friendName,
  sessions,
  minutes,
  onClose,
}: {
  friendName: string;
  sessions: number;
  minutes: number;
  onClose?: () => void;
}) {
  const tier = getSquadTierMeta(sessions, minutes);
  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onClose}
      className={`animate-reshade-in w-[380px] rounded-r-md border border-l-[4px] bg-[#0B0D12]/97 px-3.5 py-3 shadow-2xl relative overflow-hidden cursor-pointer select-none ${tier.borderClass}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r ${tier.glowBg}`}
      />
      <div className="relative flex items-center gap-3">
        <div className="w-10 h-10 rounded-md bg-white/[0.05] border border-white/12 flex items-center justify-center shrink-0">
          <TierIcon id={tier.id} className={`w-5 h-5 ${tier.accentText}`} />
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[9.5px] font-mono font-bold uppercase tracking-wider ${tier.accentText}`}>
              {tier.badge}
            </span>
            {minutes > 0 && (
              <span className="text-[9.5px] font-mono text-slate-300 shrink-0">
                {sessions}× · {formatCoopDuration(minutes)}
              </span>
            )}
          </div>
          <div className="text-[13.5px] font-bold text-white truncate">
            {friendName} linked up!
          </div>
          <div className="text-[10.5px] text-slate-300 truncate">
            {tier.tagline}
          </div>
        </div>
      </div>
      <div className={`mt-2 h-[2px] w-full rounded-full opacity-60 ${tier.barClass}`} />
    </div>
  );
}
