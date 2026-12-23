export interface ResetCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  formatted: string;
  progressPercent: number;
  nextResetUtcLabel: string;
  targetUtcTimestamp: number;
}

const DAILY_CYCLE_MS = 24 * 60 * 60 * 1000;
const WEEKLY_CYCLE_MS = 7 * 24 * 60 * 60 * 1000;

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

/**
 * Pure Date.UTC countdown to the next Daily Reset at 08:00:00 UTC (24-hour cycle).
 */
export function getDailyResetCountdown(now: Date): ResetCountdown {
  const nowMs = now.getTime();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();

  let targetMs = Date.UTC(year, month, day, 8, 0, 0, 0);
  if (targetMs <= nowMs) {
    targetMs = Date.UTC(year, month, day + 1, 8, 0, 0, 0);
  }

  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const elapsedMs = DAILY_CYCLE_MS - diffMs;
  const progressPercent = Math.min(100, Math.max(0, (elapsedMs / DAILY_CYCLE_MS) * 100));

  const targetDate = new Date(targetMs);

  return {
    days: 0,
    hours,
    minutes,
    seconds,
    totalSeconds,
    formatted: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
    progressPercent,
    targetUtcTimestamp: targetMs,
    nextResetUtcLabel: `${pad2(targetDate.getUTCHours())}:${pad2(targetDate.getUTCMinutes())} UTC`,
  };
}

/**
 * Pure Date.UTC countdown strictly to the next Tuesday at 08:00:00 UTC (full 7-day cycle).
 * Weekday indices in UTC: Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6.
 * After Tuesday 08:00:00 UTC passes, immediately rolls forward by 7 full days (~6d 23:59:59).
 */
export function getWeeklyResetCountdown(now: Date): ResetCountdown {
  const nowMs = now.getTime();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  const utcWeekday = now.getUTCDay();

  // Exact weekday offset to Tuesday (2) in UTC
  const TUESDAY = 2;
  const daysOffset = (TUESDAY - utcWeekday + 7) % 7;

  let targetMs = Date.UTC(year, month, day + daysOffset, 8, 0, 0, 0);
  if (targetMs <= nowMs) {
    targetMs = Date.UTC(year, month, day + daysOffset + 7, 8, 0, 0, 0);
  }

  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const elapsedMs = WEEKLY_CYCLE_MS - diffMs;
  const progressPercent = Math.min(100, Math.max(0, (elapsedMs / WEEKLY_CYCLE_MS) * 100));

  const targetDate = new Date(targetMs);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    formatted: `${days}d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
    progressPercent,
    targetUtcTimestamp: targetMs,
    nextResetUtcLabel: `TUE ${pad2(targetDate.getUTCHours())}:${pad2(targetDate.getUTCMinutes())} UTC`,
  };
}

/**
 * Pure Date.UTC countdown for The Division 2 Incursion weekly exotic chest reset
 * (Paradise Lost & Broken Rain), which resets every Monday at 00:00:00 UTC (7-day cycle).
 */
export function getIncursionResetCountdown(now: Date): ResetCountdown {
  const nowMs = now.getTime();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  const utcWeekday = now.getUTCDay();

  // Exact weekday offset to Monday (1) in UTC
  const MONDAY = 1;
  const daysOffset = (MONDAY - utcWeekday + 7) % 7;

  let targetMs = Date.UTC(year, month, day + daysOffset, 0, 0, 0, 0);
  if (targetMs <= nowMs) {
    targetMs = Date.UTC(year, month, day + daysOffset + 7, 0, 0, 0, 0);
  }

  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const elapsedMs = WEEKLY_CYCLE_MS - diffMs;
  const progressPercent = Math.min(100, Math.max(0, (elapsedMs / WEEKLY_CYCLE_MS) * 100));

  const targetDate = new Date(targetMs);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    formatted: `${days}d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
    progressPercent,
    targetUtcTimestamp: targetMs,
    nextResetUtcLabel: `MON ${pad2(targetDate.getUTCHours())}:${pad2(targetDate.getUTCMinutes())} UTC`,
  };
}

/**
 * Returns deterministic UTC rotation index (changes daily at 08:00:00 UTC).
 */
export function getUtcLootRotationDay(now: Date): number {
  const shifted = now.getTime() - 8 * 60 * 60 * 1000;
  return Math.floor(shifted / DAILY_CYCLE_MS);
}

/**
 * Returns the active daily 08:00:00 UTC cycle identifier (e.g. "2026-12-23") calculated
 * from the most recent 08:00 UTC boundary (12:00 AM PST / 3:00 AM EST).
 */
export function getCurrentUtc08ResetCycleId(now: Date): string {
  const shifted = new Date(now.getTime() - 8 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = pad2(shifted.getUTCMonth() + 1);
  const d = pad2(shifted.getUTCDate());
  return `${y}-${m}-${d}`;
}

export function formatUtcClock(now: Date): string {
  return `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(
    now.getUTCSeconds()
  )} UTC`;
}

/** Polar Light Event end timestamp: January 7, 2027 at 08:00:00 UTC. */
export const POLAR_LIGHT_END_UTC_MS = Date.UTC(2027, 0, 7, 8, 0, 0, 0);

export interface PolarLightCountdown {
  ended: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  formatted: string;
  targetUtcTimestamp: number;
}

/**
 * Pure Date.UTC countdown until Polar Light Event ends (2027-01-07T08:00:00Z).
 */
export function getPolarLightEventCountdown(now: Date): PolarLightCountdown {
  const diffMs = POLAR_LIGHT_END_UTC_MS - now.getTime();
  if (diffMs <= 0) {
    return {
      ended: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      formatted: '00d 00h 00m 00s',
      targetUtcTimestamp: POLAR_LIGHT_END_UTC_MS,
    };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    ended: false,
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    formatted: `${pad2(days)}d ${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`,
    targetUtcTimestamp: POLAR_LIGHT_END_UTC_MS,
  };
}

