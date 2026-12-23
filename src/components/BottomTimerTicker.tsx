import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getDailyResetCountdown,
  getIncursionResetCountdown,
  getPolarLightEventCountdown,
  getWeeklyResetCountdown,
} from '../lib/resetTimers';

interface BottomTimerTickerProps {
  autoRefreshOnReset: boolean;
  onTimerResetRefresh: () => void;
  isActive?: boolean;
  staticMode?: boolean;
}

export function BottomTimerTicker({
  autoRefreshOnReset,
  onTimerResetRefresh,
  isActive = true,
  staticMode = false,
}: BottomTimerTickerProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [docVisible, setDocVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const nextTargetsRef = useRef<{
    daily: number;
    weekly: number;
    incursion: number;
  } | null>(null);

  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState === 'visible';
      setDocVisible(visible);
      if (visible) {
        setNowMs(Date.now());
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const isRunning = isActive && docVisible;

  // Completely stop the 1-second timer loop while the overlay is hidden (F9 / Tray)
  useEffect(() => {
    if (!isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const daily = useMemo(() => getDailyResetCountdown(now), [now]);
  const weekly = useMemo(() => getWeeklyResetCountdown(now), [now]);
  const incursion = useMemo(() => getIncursionResetCountdown(now), [now]);
  const polarLight = useMemo(() => getPolarLightEventCountdown(now), [now]);

  // Trigger a fresh ProtoTrack/DivGaming fetch whenever any reset boundary is crossed
  // (using targetUtcTimestamp comparison so waking from hidden/F9 never misses a reset)
  useEffect(() => {
    const prev = nextTargetsRef.current;
    if (!prev) {
      nextTargetsRef.current = {
        daily: daily.targetUtcTimestamp,
        weekly: weekly.targetUtcTimestamp,
        incursion: incursion.targetUtcTimestamp,
      };
      return;
    }

    const crossedReset =
      nowMs >= prev.daily || nowMs >= prev.weekly || nowMs >= prev.incursion;

    if (crossedReset) {
      nextTargetsRef.current = {
        daily: daily.targetUtcTimestamp,
        weekly: weekly.targetUtcTimestamp,
        incursion: incursion.targetUtcTimestamp,
      };
      if (autoRefreshOnReset && isRunning) {
        onTimerResetRefresh();
      }
    }
  }, [
    autoRefreshOnReset,
    isRunning,
    nowMs,
    daily.targetUtcTimestamp,
    weekly.targetUtcTimestamp,
    incursion.targetUtcTimestamp,
    onTimerResetRefresh,
  ]);

  // Zero-animation static timer bar mode for maximum FPS / zero compositor redraws
  if (staticMode) {
    return (
      <footer
        aria-label="Static UTC Reset Countdown Bar"
        className="relative w-full border-t border-white/12 bg-[#090B10] px-2.5 py-1.5 shrink-0 select-none"
      >
        <div className="flex items-center justify-between gap-1.5 font-mono text-[9.5px] tabular-nums tracking-tight whitespace-nowrap overflow-hidden">
          <span className="text-slate-300 truncate">
            DAILY{' '}
            <strong className="text-[var(--accent-color)] font-semibold">
              {daily.formatted}
            </strong>
          </span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">
            •
          </span>
          <span className="text-slate-300 truncate">
            WEEKLY{' '}
            <strong className="text-purple-300 font-semibold">
              {weekly.formatted}
            </strong>
          </span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">
            •
          </span>
          <span className="text-slate-300 truncate">
            INC{' '}
            <strong className="text-emerald-400 font-semibold">
              {incursion.formatted}
            </strong>
          </span>
          {!polarLight.ended && (
            <>
              <span className="text-slate-600 shrink-0" aria-hidden="true">
                •
              </span>
              <span className="text-cyan-200 truncate">
                POLAR{' '}
                <strong className="text-cyan-300 font-semibold">
                  {polarLight.days}d {String(polarLight.hours).padStart(2, '0')}h
                </strong>
              </span>
            </>
          )}
        </div>
      </footer>
    );
  }

  const renderSegment = (copyKey: string) => (
    <div
      key={copyKey}
      className="flex items-center gap-3 pr-6 whitespace-nowrap font-mono text-[10.5px] tabular-nums tracking-wide"
    >
      <span className="text-slate-300">
        DAILY ESCALATION ({daily.nextResetUtcLabel}):{' '}
        <strong className="text-[var(--accent-color)] font-semibold">
          {daily.formatted}
        </strong>
      </span>
      <span className="text-slate-600" aria-hidden="true">
        •
      </span>
      <span className="text-slate-300">
        WEEKLY CACHES ({weekly.nextResetUtcLabel}):{' '}
        <strong className="text-purple-300 font-semibold">
          {weekly.formatted}
        </strong>
      </span>
      <span className="text-slate-600" aria-hidden="true">
        •
      </span>
      <span className="text-slate-300">
        INCURSION RESET ({incursion.nextResetUtcLabel}):{' '}
        <strong className="text-emerald-400 font-semibold">
          {incursion.formatted}
        </strong>
      </span>
      <span className="text-slate-600" aria-hidden="true">
        •
      </span>
      {!polarLight.ended && (
        <>
          <span className="text-cyan-200/95">
            POLAR LIGHT EVENT ENDS:{' '}
            <strong className="text-cyan-300 font-semibold">
              {polarLight.formatted}
            </strong>
          </span>
          <span className="text-slate-600" aria-hidden="true">
            •
          </span>
        </>
      )}
    </div>
  );

  return (
    <footer
      aria-label="Live UTC Reset Countdown Ticker"
      className="lootwatch-ticker-viewport relative w-full overflow-hidden border-t border-white/12 bg-[#090B10] py-1.5 shrink-0 select-none"
    >
      {/* Subtle edge fade masks for clean news-ticker polish */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-5 z-10 bg-gradient-to-r from-[#090B10] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-5 z-10 bg-gradient-to-l from-[#090B10] to-transparent"
      />

      <div
        className={`lootwatch-ticker-track ${
          !isRunning ? 'lootwatch-ticker-paused' : ''
        }`}
      >
        {renderSegment('seg-a')}
        {renderSegment('seg-b')}
      </div>
    </footer>
  );
}


