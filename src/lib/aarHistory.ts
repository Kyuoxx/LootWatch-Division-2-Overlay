export interface AarHistoryEntry {
  mode: string;
  minutes: number;
}

export interface SavedAfterActionReport {
  id: string;
  endedAt: string; // ISO timestamp
  totalMinutes: number;
  closingLine: string;
  entries: AarHistoryEntry[];
}

export const AAR_HISTORY_KEY = 'lootwatch_aar_history_v1';
const MAX_SAVED_REPORTS = 25;

export function readAarHistory(): SavedAfterActionReport[] {
  try {
    const raw = localStorage.getItem(AAR_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is SavedAfterActionReport =>
        r &&
        typeof r.id === 'string' &&
        typeof r.endedAt === 'string' &&
        typeof r.totalMinutes === 'number' &&
        Array.isArray(r.entries)
    );
  } catch {
    return [];
  }
}

export function appendAarReport(report: {
  totalMinutes: number;
  closingLine: string;
  entries: AarHistoryEntry[];
}): SavedAfterActionReport[] {
  const entry: SavedAfterActionReport = {
    id: `${Date.now()}`,
    endedAt: new Date().toISOString(),
    totalMinutes: Math.max(1, Math.round(report.totalMinutes)),
    closingLine: report.closingLine || 'Session complete.',
    entries: report.entries,
  };
  const next = [entry, ...readAarHistory()].slice(0, MAX_SAVED_REPORTS);
  try {
    localStorage.setItem(AAR_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('lootwatch-aar-history-updated'));
  } catch {
    // ignore
  }
  return next;
}

export function clearAarHistory(): void {
  try {
    localStorage.removeItem(AAR_HISTORY_KEY);
    window.dispatchEvent(new Event('lootwatch-aar-history-updated'));
  } catch {
    // ignore
  }
}
