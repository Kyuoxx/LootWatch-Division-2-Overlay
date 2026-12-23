import { fetchExternalUrl, isTauriRuntime } from '../lib/tauriOverlay';
import {
  getStaticCatalogKeys,
  mergeLiveCatalogItems,
} from '../data';
import type {
  CatalogCategory,
  CatalogStat,
  DivisionCatalogItem,
} from '../types/lootwatch';

const DIVGAMING_ORIGIN = 'https://divgaming.com';
const LIVE_CATALOG_CACHE_KEY = 'lootwatch_divgaming_live_catalog_v1';
/** 6-hour automatic refresh interval */
const REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000;

export const DIVGAMING_OPEN_DATA_FILES = [
  'weapons.json',
  'gear.json',
  'exotics.json',
  'named.json',
  'gearsets.json',
  'brands.json',
  'talents.json',
  'skills.json',
] as const;

type OpenDataFile = (typeof DIVGAMING_OPEN_DATA_FILES)[number];

interface CachedLiveCatalog {
  fetchedAt: number;
  items: DivisionCatalogItem[];
  sourceFilesOk: number;
}

export interface LiveCatalogSyncResult {
  mergedCount: number;
  totalLiveItems: number;
  sourceFilesOk: number;
  usedCache: boolean;
  lastSyncedAt: string | null;
}

function normalizeKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function slugifyId(prefix: string, name: string): string {
  const slug = normalizeKey(name).replace(/\s+/g, '-').slice(0, 48);
  return `live-${prefix}-${slug || Math.random().toString(36).slice(2, 8)}`;
}

async function fetchOpenDataText(url: string, apiKey?: string): Promise<string> {
  if (isTauriRuntime()) {
    return fetchExternalUrl(url, apiKey);
  }
  const proxyUrl = url.startsWith(DIVGAMING_ORIGIN)
    ? `/__proxy/divgaming${url.slice(DIVGAMING_ORIGIN.length)}`
    : url;

  const headers: Record<string, string> = {};
  if (apiKey?.trim()) {
    headers['x-api-key'] = apiKey.trim();
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

  const res = await fetch(proxyUrl, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const text = await res.text();
  // Guard against SPA HTML fallback returning index.html on missing proxy route
  if (text.trim().startsWith('<')) {
    throw new Error(`Non-JSON response for ${url}`);
  }
  return text;
}

function mapFileAndRecordToCategory(
  file: OpenDataFile,
  rec: Record<string, unknown>
): CatalogCategory {
  const rarityStr = String(rec.rarity ?? rec.tier ?? rec.quality ?? '').toLowerCase();
  const typeStr = String(rec.category ?? rec.type ?? '').toLowerCase();

  if (file === 'exotics.json' || rarityStr.includes('exotic') || typeStr === 'exotic') {
    return 'exotic';
  }
  if (file === 'gearsets.json' || rarityStr.includes('gear set') || typeStr.includes('gearset')) {
    return 'gear_set';
  }
  if (file === 'brands.json' || typeStr.includes('brand')) {
    return 'brand';
  }
  if (file === 'talents.json' || typeStr.includes('talent')) {
    return 'talent';
  }
  if (file === 'skills.json' || typeStr.includes('skill')) {
    return 'skill';
  }
  if (file === 'named.json' || rarityStr.includes('named')) {
    const isWeapon =
      typeStr.includes('weapon') ||
      typeStr.includes('rifle') ||
      typeStr.includes('smg') ||
      typeStr.includes('lmg') ||
      typeStr.includes('shotgun') ||
      typeStr.includes('pistol') ||
      typeStr.includes('marksman') ||
      Boolean(rec.weapon_type ?? rec.rpm);
    return isWeapon ? 'weapon' : 'named_gear';
  }
  if (file === 'weapons.json') return 'weapon';
  return 'named_gear';
}

function mapCategoryToRarity(
  category: CatalogCategory,
  rawRarity: string
): DivisionCatalogItem['rarity'] {
  const r = rawRarity.toLowerCase();
  if (r.includes('exotic') || category === 'exotic') return 'Exotic';
  if (r.includes('gear set') || category === 'gear_set') return 'Gear Set';
  if (r.includes('named') || category === 'named_gear') return 'Named';
  if (category === 'talent') return 'Talent';
  if (category === 'skill') return 'Skill';
  return 'High-End';
}

function extractStatsList(raw: unknown): CatalogStat[] | undefined {
  if (!raw) return undefined;
  if (Array.isArray(raw)) {
    const out: CatalogStat[] = [];
    for (const entry of raw) {
      if (typeof entry === 'string' && entry.trim()) {
        out.push({ label: 'Bonus', value: entry.trim() });
      } else if (entry && typeof entry === 'object') {
        const rec = entry as Record<string, unknown>;
        const label = String(rec.label ?? rec.name ?? rec.pieces ?? rec.key ?? '').trim();
        const value = String(rec.value ?? rec.bonus ?? rec.effect ?? rec.stat ?? '').trim();
        if (label && value) out.push({ label, value });
      }
    }
    return out.length > 0 ? out : undefined;
  }
  if (typeof raw === 'object') {
    const out: CatalogStat[] = [];
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v === null || v === undefined || typeof v === 'object') continue;
      const val = String(v).trim();
      if (val) out.push({ label: k.replace(/_/g, ' '), value: val });
    }
    return out.length > 0 ? out : undefined;
  }
  return undefined;
}

function extractItemsArray(parsed: unknown): Record<string, unknown>[] {
  if (Array.isArray(parsed)) {
    return parsed.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
  }
  if (parsed && typeof parsed === 'object') {
    const rec = parsed as Record<string, unknown>;
    for (const key of ['items', 'data', 'results', 'records', 'weapons', 'gear', 'exotics', 'named', 'gearsets', 'brands', 'talents', 'skills']) {
      if (Array.isArray(rec[key])) {
        return (rec[key] as unknown[]).filter(
          (x): x is Record<string, unknown> => Boolean(x && typeof x === 'object')
        );
      }
    }
  }
  return [];
}

function normalizeLiveItem(
  file: OpenDataFile,
  rec: Record<string, unknown>
): DivisionCatalogItem | null {
  const name = String(rec.name ?? rec.title ?? rec.item_name ?? '').trim();
  if (!name || name.length < 2) return null;

  const category = mapFileAndRecordToCategory(file, rec);
  const rawRarity = String(rec.rarity ?? rec.tier ?? rec.quality ?? '');
  const rarity = mapCategoryToRarity(category, rawRarity);
  const rawId = String(rec.id ?? rec.slug ?? '').trim();
  const id = rawId ? `live-${rawId.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}` : slugifyId(category, name);

  const subtype = String(
    rec.subtype ?? rec.weapon_type ?? rec.archetype ?? rec.type ?? rec.slot ?? rarity
  ).trim();
  const slot = rec.slot ? String(rec.slot).trim() : undefined;
  const talentName = rec.talent_name
    ? String(rec.talent_name).trim()
    : typeof rec.talent === 'string'
      ? rec.talent.trim()
      : rec.talent && typeof rec.talent === 'object'
        ? String((rec.talent as Record<string, unknown>).name ?? '').trim() || undefined
        : undefined;
  const perfectName = rec.perfect_name ? String(rec.perfect_name).trim() : undefined;

  const description = String(
    rec.description ??
      rec.summary ??
      rec.effect ??
      rec.talent_description ??
      `${rarity} ${subtype} synced automatically from DivGaming Open Data.`
  ).trim();

  const obtainGuide = String(
    rec.obtain_guide ?? rec.obtain ?? rec.source ?? 'Targeted Loot, Seasonal Rewards, or Open World drops.'
  ).trim();

  const dropLocations: string[] = Array.isArray(rec.drop_locations)
    ? rec.drop_locations.map((x) => String(x).trim()).filter(Boolean)
    : rec.source
      ? [String(rec.source).trim()]
      : ['Targeted Loot'];

  const stats = extractStatsList(rec.stats);
  const bonusTiers = extractStatsList(rec.bonus_tiers ?? rec.bonuses ?? rec.set_bonuses);

  const tags = Array.from(
    new Set(
      [
        'live-sync',
        category,
        rarity.toLowerCase(),
        subtype.toLowerCase(),
        ...(Array.isArray(rec.tags) ? rec.tags.map((t) => String(t).toLowerCase()) : []),
      ].filter(Boolean)
    )
  );

  return {
    id,
    name,
    category,
    subtype,
    slot,
    rarity,
    stats,
    talentName: talentName || undefined,
    perfectName: perfectName || undefined,
    bonusTiers,
    description,
    obtainGuide,
    dropLocations,
    exclusiveTag: rec.exclusive_tag ? String(rec.exclusive_tag).trim() : undefined,
    tags,
  };
}

function readCachedLiveCatalog(): CachedLiveCatalog | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LIVE_CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedLiveCatalog>;
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !Array.isArray(parsed.items)) {
      return null;
    }
    return {
      fetchedAt: parsed.fetchedAt,
      items: parsed.items as DivisionCatalogItem[],
      sourceFilesOk: typeof parsed.sourceFilesOk === 'number' ? parsed.sourceFilesOk : 0,
    };
  } catch {
    return null;
  }
}

function writeCachedLiveCatalog(payload: CachedLiveCatalog): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LIVE_CATALOG_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

/**
 * Hydrates any previously cached live DivGaming items immediately on module load
 * so newly synced seasonal gear appears instantly before network refresh completes.
 */
export function hydrateCachedLiveCatalog(): number {
  const cached = readCachedLiveCatalog();
  if (!cached || cached.items.length === 0) return 0;
  return mergeLiveCatalogItems(cached.items);
}

/**
 * Automatically fetches live Division 2 item feeds from DivGaming Open Data
 * via Rust `fetch_external_url`, diffs against the static catalog, caches for 6h,
 * and merges newly added items into `FULL_DIVISION2_CATALOG` immediately.
 */
export async function syncDivGamingCatalog(options?: {
  forceRefresh?: boolean;
  apiKey?: string;
}): Promise<LiveCatalogSyncResult> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const apiKey = options?.apiKey;

  const cached = readCachedLiveCatalog();
  const isFresh = cached && Date.now() - cached.fetchedAt < REFRESH_INTERVAL_MS;

  if (cached && cached.items.length > 0) {
    mergeLiveCatalogItems(cached.items);
  }

  if (isFresh && !forceRefresh) {
    return {
      mergedCount: cached.items.length,
      totalLiveItems: cached.items.length,
      sourceFilesOk: cached.sourceFilesOk,
      usedCache: true,
      lastSyncedAt: new Date(cached.fetchedAt).toLocaleTimeString(),
    };
  }

  const staticKeys = getStaticCatalogKeys();
  const discoveredByNormName = new Map<string, DivisionCatalogItem>();
  let sourceFilesOk = 0;

  const candidateBases = [
    `${DIVGAMING_ORIGIN}/data`,
    `${DIVGAMING_ORIGIN}/api/v1/data`,
    `${DIVGAMING_ORIGIN}/division-2/data`,
  ];

  // Probe the first working base path quickly with weapons.json so offline/404 doesn't spam 24 requests
  let activeBase: string | null = null;
  for (const base of candidateBases) {
    try {
      const text = await fetchOpenDataText(`${base}/weapons.json`, apiKey);
      const parsed = JSON.parse(text);
      const records = extractItemsArray(parsed);
      if (records.length > 0) {
        activeBase = base;
        sourceFilesOk += 1;
        for (const rec of records) {
          const item = normalizeLiveItem('weapons.json', rec);
          if (!item) continue;
          const nKey = normalizeKey(item.name);
          const idKey = item.id.toLowerCase();
          if (staticKeys.names.has(nKey) || staticKeys.ids.has(idKey)) continue;
          discoveredByNormName.set(nKey, item);
        }
        break;
      }
    } catch {
      // Try next open data path silently
    }
  }

  if (activeBase) {
    const remainingFiles = DIVGAMING_OPEN_DATA_FILES.filter((f) => f !== 'weapons.json');
    const results = await Promise.allSettled(
      remainingFiles.map(async (file) => {
        const text = await fetchOpenDataText(`${activeBase}/${file}`, apiKey);
        const parsed = JSON.parse(text);
        return { file, records: extractItemsArray(parsed) };
      })
    );

    for (const res of results) {
      if (res.status !== 'fulfilled') continue;
      sourceFilesOk += 1;
      for (const rec of res.value.records) {
        const item = normalizeLiveItem(res.value.file, rec);
        if (!item) continue;
        const nKey = normalizeKey(item.name);
        const idKey = item.id.toLowerCase();
        if (staticKeys.names.has(nKey) || staticKeys.ids.has(idKey)) continue;
        if (!discoveredByNormName.has(nKey)) {
          discoveredByNormName.set(nKey, item);
        }
      }
    }
  }

  const newItems = Array.from(discoveredByNormName.values());
  if (sourceFilesOk > 0) {
    const now = Date.now();
    writeCachedLiveCatalog({
      fetchedAt: now,
      items: newItems,
      sourceFilesOk,
    });
    const mergedCount = mergeLiveCatalogItems(newItems);
    return {
      mergedCount,
      totalLiveItems: newItems.length,
      sourceFilesOk,
      usedCache: false,
      lastSyncedAt: new Date(now).toLocaleTimeString(),
    };
  }

  // Fallback gracefully to previously cached items if offline or endpoint unreachable
  return {
    mergedCount: cached?.items.length ?? 0,
    totalLiveItems: cached?.items.length ?? 0,
    sourceFilesOk: 0,
    usedCache: Boolean(cached),
    lastSyncedAt: cached ? new Date(cached.fetchedAt).toLocaleTimeString() : null,
  };
}
