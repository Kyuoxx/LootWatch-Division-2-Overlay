import { getCurrentUtc08ResetCycleId } from '../lib/resetTimers';
import { supabase } from './supabase';

export type DailyLootMapGroup = 'dc' | 'nyc' | 'brooklyn' | 'central_park' | 'dz' | 'mode';

export interface DailyTargetedLootEntry {
  locationId: string;
  locationName: string;
  areaGroup: DailyLootMapGroup;
  targetLoot: string;
}

export interface DailyTargetedLootRecord {
  resetCycleId: string;
  entries: DailyTargetedLootEntry[];
  uploadedByUserId?: string;
  uploadedByName: string;
  uploadedAt: string;
  streakCount: number;
  confirmations: number;
}

export const TARGETED_LOOT_LOCATIONS: Array<{
  id: string;
  name: string;
  group: DailyLootMapGroup;
}> = [
  // Modes & Dark Zones
  { id: 'dz-east', name: 'DZ East', group: 'dz' },
  { id: 'dz-south', name: 'DZ South', group: 'dz' },
  { id: 'dz-west', name: 'DZ West', group: 'dz' },
  { id: 'countdown', name: 'Countdown (Choose)', group: 'mode' },
  { id: 'summit', name: 'The Summit (Choose)', group: 'mode' },
  // Washington D.C. Districts
  { id: 'dc-white-house', name: 'White House', group: 'dc' },
  { id: 'dc-downtown-west', name: 'Downtown West', group: 'dc' },
  { id: 'dc-downtown-east', name: 'Downtown East', group: 'dc' },
  { id: 'dc-federal-triangle', name: 'Federal Triangle', group: 'dc' },
  { id: 'dc-judiciary-square', name: 'Judiciary Square', group: 'dc' },
  { id: 'dc-foggy-bottom', name: 'Foggy Bottom', group: 'dc' },
  { id: 'dc-west-end', name: 'West End', group: 'dc' },
  { id: 'dc-constitution-hall', name: 'Constitution Hall', group: 'dc' },
  { id: 'dc-west-potomac-park', name: 'West Potomac Park', group: 'dc' },
  { id: 'dc-east-mall', name: 'East Mall', group: 'dc' },
  { id: 'dc-southwest', name: 'Southwest', group: 'dc' },
  // NYC / Lower Manhattan Districts
  { id: 'nyc-civic-center', name: 'Civic Center', group: 'nyc' },
  { id: 'nyc-two-bridges', name: 'Two Bridges', group: 'nyc' },
  { id: 'nyc-financial-district', name: 'Financial District', group: 'nyc' },
  { id: 'nyc-battery-park', name: 'Battery Park', group: 'nyc' },
  // Brooklyn (Battle for Brooklyn)
  { id: 'bk-dumbo', name: 'DUMBO', group: 'brooklyn' },
  { id: 'bk-brooklyn-heights', name: 'Brooklyn Heights', group: 'brooklyn' },
  { id: 'bk-downtown-brooklyn', name: 'Downtown Brooklyn', group: 'brooklyn' },
  { id: 'bk-red-hook', name: 'Red Hook', group: 'brooklyn' },
  // Central Park
  { id: 'cp-south', name: 'Central Park South', group: 'central_park' },
  { id: 'cp-mid', name: 'Central Park Mid (The Mall)', group: 'central_park' },
  { id: 'cp-reservoir', name: 'Central Park Reservoir', group: 'central_park' },
  { id: 'cp-north', name: 'Central Park North', group: 'central_park' },
];

export const TARGETED_LOOT_OPTIONS: string[] = [
  // Weapon Types
  'Assault Rifles',
  'SMGs',
  'LMGs',
  'Rifles',
  'Marksman Rifles',
  'Shotguns',
  'Pistols',
  // Gear Slots & Mods
  'Masks',
  'Backpacks',
  'Chest Pieces',
  'Gloves',
  'Holsters',
  'Kneepads',
  'Gear Mods',
  'Skill Mods',
  // Top Gear Sets
  "Striker's Battlegear",
  'Heartbreaker',
  'Hotshot',
  'Foundry Bulwark',
  'Future Initiative',
  'Eclipse Protocol',
  'Hunters Fury',
  'Negotiators Dilemma',
  'Aces & Eights',
  'Ongoing Directive',
  'Refactor',
  'Tipping Scales',
  'True Patriot',
  'Tip of the Spear',
  'Umbra Initiative',
  'Rigger',
  'Cavalier',
  'Aegis',
  'System Corruption',
  'Breaking Point',
  'Virtuoso',
  'Ortiz: Exuro',
  // Brand Sets
  'Providence Defense',
  'Grupo Sombra S.A.',
  'Ceska Vyroba s.r.o.',
  'Fenris Group AB',
  'Sokolov Concern',
  'Petrov Defense Group',
  'Overlord Armaments',
  'Gila Guard',
  'Belstone Armory',
  'Brazos de Arcabuz',
  'Empress International',
  'Hana-U Corporation',
  'China Light Industries',
  'Wyvern Wear',
  'Lengmo',
  'Palisade Steelworks',
  'Habsburg Guard',
  'Uzina Getica',
  'Murakami Industries',
  'Alps Summit Armament',
  'Airaldi Holdings',
  'Badger Tuff',
  '5.11 Tactical',
  'Douglas & Harding',
  'Richter & Kaiser GmbH',
  'Yaahl Gear',
  'Walker, Harris & Co.',
  'Electrique',
  'Shiny Monkey Gear',
  'Zwiadowka Sp. z o.o.',
  'Imminence Armaments',
  'Unit Alloys',
  'Golan Gear Ltd',
];

const LOCAL_LOOT_KEY = 'lootwatch_daily_targeted_loot_v1';
const LOCAL_STREAK_KEY = 'lootwatch_daily_loot_streak_v1';
const LOCAL_DISMISSED_KEY = 'lootwatch_daily_loot_prompt_dismissed_v1';

export function getPreviousCycleId(cycleId: string): string {
  const parts = cycleId.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
  return dt.toISOString().slice(0, 10);
}

export function isDailyPromptDismissed(): boolean {
  try {
    return localStorage.getItem(LOCAL_DISMISSED_KEY) === getCurrentUtc08ResetCycleId(new Date());
  } catch {
    return false;
  }
}

export function dismissDailyPromptForToday(): void {
  try {
    localStorage.setItem(LOCAL_DISMISSED_KEY, getCurrentUtc08ResetCycleId(new Date()));
  } catch {
    // ignore
  }
}

function readLocalDailyLoot(): DailyTargetedLootRecord | null {
  try {
    const raw = localStorage.getItem(LOCAL_LOOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyTargetedLootRecord;
    if (parsed.resetCycleId !== getCurrentUtc08ResetCycleId(new Date())) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveLocalDailyLoot(record: DailyTargetedLootRecord): void {
  try {
    localStorage.setItem(LOCAL_LOOT_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
}

function computeAndSaveLocalStreak(username: string, cycleId: string): number {
  try {
    const raw = localStorage.getItem(LOCAL_STREAK_KEY);
    const prev = raw ? (JSON.parse(raw) as { lastCycle?: string; streak?: number }) : {};
    if (prev.lastCycle === cycleId) {
      return Math.max(1, prev.streak ?? 1);
    }
    const yesterday = getPreviousCycleId(cycleId);
    const nextStreak = prev.lastCycle === yesterday ? (prev.streak ?? 0) + 1 : 1;
    localStorage.setItem(
      LOCAL_STREAK_KEY,
      JSON.stringify({ username, lastCycle: cycleId, streak: nextStreak })
    );
    return nextStreak;
  } catch {
    return 1;
  }
}

export async function fetchTodayTargetedLoot(): Promise<DailyTargetedLootRecord | null> {
  const cycleId = getCurrentUtc08ResetCycleId(new Date());
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('daily_targeted_loot')
        .select('*')
        .eq('reset_cycle_id', cycleId)
        .maybeSingle();
      if (!error && data) {
        const rec: DailyTargetedLootRecord = {
          resetCycleId: String(data.reset_cycle_id),
          entries: Array.isArray(data.entries) ? (data.entries as DailyTargetedLootEntry[]) : [],
          uploadedByUserId: data.uploaded_by_user_id ? String(data.uploaded_by_user_id) : undefined,
          uploadedByName: String(data.uploaded_by_name || 'Agent'),
          uploadedAt: String(data.uploaded_at || new Date().toISOString()),
          streakCount: Number(data.streak_count || 1),
          confirmations: Number(data.confirmations || 0),
        };
        saveLocalDailyLoot(rec);
        return rec;
      }
    } catch {
      // Fall back to local cache if table isn't migrated yet
    }
  }
  return readLocalDailyLoot();
}

export async function publishTodayTargetedLoot(params: {
  entries: DailyTargetedLootEntry[];
  userId?: string;
  username: string;
}): Promise<{ ok: boolean; record: DailyTargetedLootRecord; cloudSynced: boolean; error?: string }> {
  const cycleId = getCurrentUtc08ResetCycleId(new Date());
  const cleanEntries = params.entries.filter((e) => e.targetLoot.trim().length > 0);
  let streakCount = computeAndSaveLocalStreak(params.username, cycleId);
  let cloudSynced = false;
  let errorMsg: string | undefined;

  if (supabase && params.userId && params.userId !== 'local-agent') {
    try {
      // Check if someone already claimed first upload today
      const { data: existing } = await supabase
        .from('daily_targeted_loot')
        .select('reset_cycle_id, uploaded_by_user_id, streak_count')
        .eq('reset_cycle_id', cycleId)
        .maybeSingle();

      const hasDcEntries = cleanEntries.some(
        (e) => e.areaGroup === 'dc' || e.areaGroup === 'dz'
      );

      if (!existing && hasDcEntries) {
        // First Washington D.C. upload of the day — increment this user's flame streak!
        const { data: stRow } = await supabase
          .from('targeted_loot_streaks')
          .select('current_streak, longest_streak, last_first_upload_cycle')
          .eq('user_id', params.userId)
          .maybeSingle();
        const yesterday = getPreviousCycleId(cycleId);
        const cur =
          stRow?.last_first_upload_cycle === yesterday
            ? Number(stRow.current_streak || 0) + 1
            : 1;
        const longest = Math.max(cur, Number(stRow?.longest_streak || 0));
        streakCount = cur;
        await supabase.from('targeted_loot_streaks').upsert(
          {
            user_id: params.userId,
            username: params.username,
            current_streak: cur,
            longest_streak: longest,
            last_first_upload_cycle: cycleId,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      } else if (existing) {
        streakCount = Number(existing.streak_count || streakCount);
      }

      const { error } = await supabase.from('daily_targeted_loot').upsert(
        {
          reset_cycle_id: cycleId,
          entries: cleanEntries,
          uploaded_by_user_id: params.userId,
          uploaded_by_name: params.username,
          uploaded_at: new Date().toISOString(),
          streak_count: streakCount,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'reset_cycle_id' }
      );
      if (error) {
        errorMsg = error.message;
      } else {
        cloudSynced = true;
      }
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Cloud sync unavailable';
    }
  }

  const record: DailyTargetedLootRecord = {
    resetCycleId: cycleId,
    entries: cleanEntries,
    uploadedByUserId: params.userId,
    uploadedByName: params.username,
    uploadedAt: new Date().toISOString(),
    streakCount,
    confirmations: 0,
  };
  saveLocalDailyLoot(record);
  return { ok: true, record, cloudSynced, error: errorMsg };
}

export async function scanTargetedLootScreenshot(
  dataUrl: string
): Promise<{ ok: boolean; matches: Record<string, string>; count: number; error?: string }> {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { ok: false, matches: {}, count: 0, error: 'Invalid screenshot format.' };
  }
  const [, mimeType, imageBase64] = match;

  if (!supabase) {
    return {
      ok: false,
      matches: {},
      count: 0,
      error: 'Cloud scanning is not configured yet.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('scan-targeted-loot', {
      body: { imageBase64, mimeType },
    });
    if (error) {
      return {
        ok: false,
        matches: {},
        count: 0,
        error:
          'Auto-scan Edge Function is not deployed yet — deploy supabase/functions/scan-targeted-loot with GEMINI_API_KEY, or pick zones manually below.',
      };
    }
    const rawEntries = Array.isArray(data?.entries)
      ? (data.entries as Array<{ locationName?: string; targetLoot?: string }>)
      : [];
    const matches: Record<string, string> = {};
    for (const item of rawEntries) {
      const locName = (item.locationName ?? '').trim().toLowerCase();
      const loot = (item.targetLoot ?? '').trim();
      if (!locName || !loot) continue;
      const found = TARGETED_LOOT_LOCATIONS.find(
        (l) => l.name.toLowerCase() === locName || locName.includes(l.name.toLowerCase())
      );
      if (found) {
        matches[found.id] = loot;
      }
    }
    return {
      ok: true,
      matches,
      count: Object.keys(matches).length,
    };
  } catch (err) {
    return {
      ok: false,
      matches: {},
      count: 0,
      error: err instanceof Error ? err.message : 'Screenshot scan failed.',
    };
  }
}

export function subscribeDailyTargetedLoot(
  onUpdate: (record: DailyTargetedLootRecord | null) => void
): () => void {
  if (!supabase) return () => {};
  const client = supabase;
  const channelName = `daily-targeted-loot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const channel = client
    .channel(channelName)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'daily_targeted_loot' },
      () => {
        void fetchTodayTargetedLoot().then((rec) => onUpdate(rec));
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
