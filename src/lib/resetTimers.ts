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

export function formatUtcClock(now: Date): string {
  return `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(
    now.getUTCSeconds()
  )} UTC`;
}
