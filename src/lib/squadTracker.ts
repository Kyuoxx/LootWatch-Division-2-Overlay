// Local co-op squadmate tracker.
// Automatically logs when you and an accepted friend are playing The Division 2 at the same time
// so LootWatch can highlight your most-played squadmates.

const SQUAD_STATS_KEY = 'lootwatch_coop_squad_stats_v2';

export interface SquadmateCoopStat {
  friendUserId: string;
  displayName: string;
  sessions: number;
  minutes: number;
  streakDays?: number;
  lastStreakDay?: string;
  lastPlayedAt: string;
}

function getIsoDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function loadSquadStats(): Record<string, SquadmateCoopStat> {
  try {
    const raw = localStorage.getItem(SQUAD_STATS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, SquadmateCoopStat>;
  } catch {
    return {};
  }
}

export function saveSquadStats(stats: Record<string, SquadmateCoopStat>): void {
  try {
    localStorage.setItem(SQUAD_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function recordCoopTick(
  activeFriends: Array<{ friendUserId: string; displayName: string }>,
  deltaMinutes = 1
): Record<string, SquadmateCoopStat> {
  if (!activeFriends.length) return loadSquadStats();
  const stats = loadSquadStats();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const today = getIsoDay(now);
  const yesterday = getIsoDay(now - 86_400_000);

  for (const f of activeFriends) {
    const prev = stats[f.friendUserId];
    const prevMs = prev?.lastPlayedAt ? Date.parse(prev.lastPlayedAt) : 0;
    const isNewSession = !prev || now - prevMs > 30 * 60_000;
    const prevStreak = prev?.streakDays ?? 0;
    const nextStreak =
      prev?.lastStreakDay === today
        ? Math.max(1, prevStreak)
        : prev?.lastStreakDay === yesterday
          ? prevStreak + 1
          : 1;
    stats[f.friendUserId] = {
      friendUserId: f.friendUserId,
      displayName: f.displayName,
      sessions: (prev?.sessions ?? 0) + (isNewSession ? 1 : 0),
      minutes: (prev?.minutes ?? 0) + deltaMinutes,
      streakDays: nextStreak,
      lastStreakDay: today,
      lastPlayedAt: nowIso,
    };
  }

  saveSquadStats(stats);
  return stats;
}

export function formatCoopDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
