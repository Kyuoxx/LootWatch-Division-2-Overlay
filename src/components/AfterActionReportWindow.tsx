import { useEffect, useRef, useState } from 'react';

export interface AfterActionTimesheetEntry {
  mode: string;
  minutes: number;
}

export interface AfterActionReportPayload {
  totalMinutes: number;
  closingLine: string;
  entries: AfterActionTimesheetEntry[];
}

function formatDuration(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h > 0 && r > 0) return `${h}h ${r}m`;
  if (h > 0) return `${h}h`;
  return `${Math.max(1, r)}m`;
}

export function AfterActionReportWindow({
  payload,
  accentColor,
  secondaryAccentColor,
  baseColor,
  autoFadeMs = 9000,
  onClose,
}: {
  payload: AfterActionReportPayload;
  accentColor?: string;
  secondaryAccentColor?: string;
  baseColor?: string;
  autoFadeMs?: number;
  onClose?: () => void;
}) {
  const [exiting, setExiting] = useState(false);
  const [progressPct, setProgressPct] = useState(100);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const accent = accentColor || 'var(--accent-color, #FF6B00)';
  const secondary = secondaryAccentColor || accent;

  useEffect(() => {
    setExiting(false);
    setProgressPct(100);
    const raf = window.requestAnimationFrame(() => {
      window.setTimeout(() => setProgressPct(0), 30);
    });
    const fadeTimer = window.setTimeout(() => setExiting(true), autoFadeMs);
    const closeTimer = window.setTimeout(() => onCloseRef.current?.(), autoFadeMs + 380);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [autoFadeMs, payload]);

  const sortedEntries = [...(payload.entries || [])]
    .filter((e) => e.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 6);
  const maxMins = Math.max(1, ...sortedEntries.map((e) => e.minutes));

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => onClose?.(), 340);
      }}
      style={{
        borderTopColor: accent,
        background: `linear-gradient(155deg, color-mix(in srgb, ${accent} 18%, ${baseColor || '#0B0D12'}) 0%, ${baseColor || '#0B0D12'} 52%, color-mix(in srgb, ${secondary} 14%, ${baseColor || '#0B0D12'}) 100%)`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.75), 0 -2px 24px ${accent}33`,
      }}
      className={`w-[444px] max-h-[264px] rounded-xl border border-white/15 border-t-[3px] px-5 pt-4 pb-3 flex flex-col justify-between gap-3 cursor-pointer select-none overflow-hidden relative ${
        exiting ? 'animate-squad-out' : 'animate-squad-in'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="text-[9.5px] font-bold tracking-[0.16em] uppercase text-slate-300">
            <span className="lw-brand-font">LOOTWATCH</span> · After Action Report
          </div>
          <div className="text-[12px] font-medium text-slate-400 truncate">
            {payload.closingLine || 'Session complete.'}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[8.5px] font-mono uppercase tracking-wider text-slate-400">
            Total Time
          </div>
          <div
            className="text-[20px] font-bold font-mono tabular-nums leading-tight"
            style={{ color: accent }}
          >
            {formatDuration(payload.totalMinutes)}
          </div>
        </div>
      </div>

      {/* Full Timesheet */}
      <div className="space-y-1.5 min-h-0 overflow-hidden">
        <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 border-b border-white/10 pb-1 flex items-center justify-between">
          <span>Activity Timesheet</span>
          <span>Duration</span>
        </div>
        {sortedEntries.length === 0 ? (
          <div className="text-[11px] text-slate-400 py-2 font-mono">
            No specific modes logged this session.
          </div>
        ) : (
          <div className="space-y-1.5">
            {sortedEntries.map((entry) => {
              const pct = Math.max(8, Math.round((entry.minutes / maxMins) * 100));
              return (
                <div key={entry.mode} className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-100 font-medium truncate">
                      {entry.mode}
                    </span>
                    <span className="text-slate-300 font-mono tabular-nums shrink-0">
                      {formatDuration(entry.minutes)}
                    </span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${accent}, ${secondary})`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle 9s Auto-Fade Progress Bar */}
      <div className="h-[2px] w-full rounded-full bg-white/10 overflow-hidden -mb-1">
        <div
          className="h-full rounded-full"
          style={{
            width: `${progressPct}%`,
            backgroundColor: accent,
            transition: progressPct === 0 ? `width ${autoFadeMs}ms linear` : 'none',
          }}
        />
      </div>
    </div>
  );
}
