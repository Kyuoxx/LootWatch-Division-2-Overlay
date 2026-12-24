import { fetchExternalUrl, isTauriRuntime } from '../lib/tauriOverlay';
import { BUNDLED_WEEKLY_VENDORS } from '../data/modsVendors';
import { FULL_DIVISION2_CATALOG } from '../data';
import type {
  CatalogCategory,
  DivGamingCommunityBuild,
  DivGamingNewsArticle,
  DivGamingSeasonTrack,
  FeedSyncStatus,
  ProtoTrackCache,
  ProtoTrackMission,
  VendorEntry,
} from '../types/lootwatch';

export interface ProtoTrackPayload {
  missions: ProtoTrackMission[];
  caches: ProtoTrackCache[];
  status: FeedSyncStatus;
}

export interface DivGamingPayload {
  seasonTrack: DivGamingSeasonTrack;
  communityBuilds: DivGamingCommunityBuild[];
  news: DivGamingNewsArticle[];
  vendors: VendorEntry[];
  vendorUsedFallback: boolean;
  vendorsUpdatedAt: string;
  status: FeedSyncStatus;
}

const PROTOTRACK_BASE_URL = 'https://prototrack.gg';
const PROTOTRACK_ENDPOINTS = [
  'https://prototrack.gg/target-loot/target-loot.php?view=escalation',
  'https://prototrack.gg/target-loot/target-loot-current.txt',
  'https://prototrack.gg/target-loot/target-loot.php',
];

const DIVGAMING_BASE_URL = 'https://divgaming.com';
const DIVGAMING_NEWS_ENDPOINTS = [
  'https://divgaming.com/division-2/news/',
  'https://divgaming.com/feed/',
  'https://divgaming.com/rss',
];
const STEAM_API_BASE_URL = 'https://api.steampowered.com';
const STEAM_COMM_BASE_URL = 'https://steamcommunity.com';
const STEAM_NEWS_ENDPOINT =
  'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=2221490&count=20&maxlength=450&feeds=steam_community_announcements';
const STEAM_RSS_ENDPOINT = 'https://steamcommunity.com/games/2221490/rss';
const DIVGAMING_BUILDS_ENDPOINTS = [
  'https://divgaming.com/api/v1/builds?limit=50',
  'https://divgaming.com/api/v1/builds',
];
const RUBEN_BASE_URL = 'https://rubenalamina.mx';
const RUBEN_VENDOR_ENDPOINTS = {
  weapons: 'https://rubenalamina.mx/division/weapons.json',
  gear: 'https://rubenalamina.mx/division/gear.json',
  mods: 'https://rubenalamina.mx/division/mods.json',
  page: 'https://rubenalamina.mx/the-division-weekly-vendor-reset/',
} as const;

// Faction lookup used ONLY when a live scraped mission row omits a faction icon alt attribute
const MISSION_FACTION_LOOKUP: Record<string, string> = {
  'lincoln memorial': 'True Sons',
  'capitol building': 'True Sons',
  'district union arena': 'Hyenas',
  'roosevelt island': 'Outcasts',
  'tidal basin': 'Black Tusk',
  'manning national zoo': 'Outcasts',
  'jefferson trade center': 'Hyenas',
  'jefferson plaza': 'True Sons',
  'grand washington hotel': 'Hyenas',
  'american history museum': 'True Sons',
  'air & space museum': 'True Sons',
  'space administration hq': 'True Sons',
  'viewpoint museum': 'True Sons',
  'bank headquarters': 'Hyenas',
  'dcd headquarters': 'Outcasts',
  'federal emergency bunker': 'Outcasts',
  'potomac event center': 'Outcasts',
  'camp white oak': 'Black Tusk',
  'the pentagon': 'Black Tusk',
  'darpa research labs': 'Black Tusk',
  'coney island ballpark': 'Cleaners',
  'coney island amusement park': 'Black Tusk',
  'wall street': 'Rikers',
  'the tombs': 'Rikers',
  'pathway park': 'Cleaners',
  'stranded tanker': 'Cleaners',
  'liberty island': 'Black Tusk',
};

const FALLBACK_SEASON_TRACK: DivGamingSeasonTrack = {
  seasonName: 'Year 8 · Season 4.1 (TUY8S4.1 · Polar Light Event)',
  activeEvent: 'Polar Light Event & Central Park Updates',
  eventWindow: 'Weekly Reset: Tuesdays 08:00 UTC',
  milestones: [
    { level: 'Tier 35', reward: 'Named Item Cache (DZ Pool Eligible)', type: 'Cache' },
    { level: 'Tier 65', reward: 'Exotic Cache + 3x Exotic Components', type: 'Exotic' },
    { level: 'Tier 90', reward: 'Seasonal Exotic Blueprint & Recalibration', type: 'Exotic' },
    { level: 'Tier 100', reward: 'Seasonal Masterwork Uniform & Patch', type: 'Cosmetic' },
  ],
};

const FALLBACK_COMMUNITY_BUILDS: DivGamingCommunityBuild[] = [
  {
    id: 'dg-build-1',
    title: "All-Red Striker's Countdown Shredder",
    author: 'DivGaming Meta',
    role: 'DPS',
    specialization: 'Gunner',
    primaryWeapon: "St. Elmo's Engine / Lefty",
    gearSummary: "4pc Striker's · Coyote's Mask · Ceska Obliterate Chest",
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes: 'Build 100 stacks on Hunters with Lefty, proc Sledgehammer, melt with Elmo.',
  },
  {
    id: 'dg-build-2',
    title: 'Hotshot Determined One-Shot Marksman',
    author: 'DivGaming Meta',
    role: 'DPS',
    specialization: 'Sharpshooter',
    primaryWeapon: 'White Death / SR-1 (Determined)',
    gearSummary: '4pc Hotshot · Chainkiller Chest · Airaldi Vigilance Backpack',
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes: 'One headshot chains infinite guaranteed headshots across Heroic control points.',
  },
  {
    id: 'dg-build-3',
    title: 'Legendary Refactor Skill-Leech',
    author: 'DivGaming Community',
    role: 'Skill',
    specialization: 'Technician',
    primaryWeapon: 'Capacitor / Test Subject',
    gearSummary: '4pc Refactor · Waveform or Hana-U · Empress Kinetic Momentum',
    coreRed: 0,
    coreBlue: 1,
    coreYellow: 6,
    notes: 'Assault Turret + Striker Drone constantly heal the entire squad through Legendary waves.',
  },
];

function inferCategory(targetLoot: string): CatalogCategory {
  const lower = targetLoot.toLowerCase();
  if (lower.includes('mod')) return 'gear_mod';
  if (
    lower.includes('striker') ||
    lower.includes('heartbreaker') ||
    lower.includes('eclipse') ||
    lower.includes('hotshot') ||
    lower.includes('refactor') ||
    lower.includes('hunter') ||
    lower.includes('foundry') ||
    lower.includes('ongoing') ||
    lower.includes('negotiator') ||
    lower.includes('future') ||
    lower.includes('umbra') ||
    lower.includes('virtuoso') ||
    lower.includes('measured assembly') ||
    lower.includes('breaking point') ||
    lower.includes('aegis') ||
    lower.includes('cavalier') ||
    lower.includes('system corruption') ||
    lower.includes('true patriot') ||
    lower.includes('hard wired') ||
    lower.includes('aces') ||
    lower.includes('tip of the spear') ||
    lower.includes('rigger') ||
    lower.includes('ortiz')
  ) {
    return 'gear_set';
  }
  if (
    lower.includes('rifle') ||
    lower.includes('smg') ||
    lower.includes('submachine') ||
    lower.includes('shotgun') ||
    lower.includes('lmg') ||
    lower.includes('light machine') ||
    lower.includes('pistol') ||
    lower.includes('marksman')
  ) {
    return 'weapon';
  }
  return 'brand';
}

function normalizeProtoIcon(src?: string | null): string | undefined {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (!trimmed || trimmed.startsWith('data:')) return undefined;
  if (trimmed.startsWith('https://prototrack.gg')) return trimmed;
  if (trimmed.startsWith('//prototrack.gg')) return `https:${trimmed}`;
  if (trimmed.startsWith('/')) return `${PROTOTRACK_BASE_URL}${trimmed}`;
  if (!trimmed.startsWith('http')) {
    return `${PROTOTRACK_BASE_URL}/target-loot/${trimmed.replace(/^\.\//, '')}`;
  }
  return undefined;
}

function normalizeDivGamingUrl(href?: string | null): string {
  if (!href) return `${DIVGAMING_BASE_URL}/division-2/news/`;
  const trimmed = href.trim();
  if (!trimmed) return `${DIVGAMING_BASE_URL}/division-2/news/`;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('/')) return `${DIVGAMING_BASE_URL}${trimmed}`;
  return `${DIVGAMING_BASE_URL}/${trimmed}`;
}

function buildDiagnosticSnippet(raw: string, maxLen = 1400): string {
  const cleaned = raw.replace(/\r\n/g, '\n').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen)}\n… (${cleaned.length.toLocaleString()} bytes total)`;
}

function formatHourMinute(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatSyncTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Fetches external URL text through Rust `fetch_external_url` in the Windows Tauri desktop app,
 * or through Vite's local dev proxy (`/__proxy/...`) during browser preview so both runtimes
 * receive real, live ProtoTrack.gg and DivGaming payloads without CORS blocks.
 */
async function fetchLiveText(url: string, apiKey?: string): Promise<string> {
  if (isTauriRuntime()) {
    return fetchExternalUrl(url, apiKey);
  }

  let proxyUrl: string | null = null;
  if (url.startsWith(PROTOTRACK_BASE_URL)) {
    proxyUrl = `/__proxy/prototrack${url.slice(PROTOTRACK_BASE_URL.length)}`;
  } else if (url.startsWith(DIVGAMING_BASE_URL)) {
    proxyUrl = `/__proxy/divgaming${url.slice(DIVGAMING_BASE_URL.length)}`;
  } else if (url.startsWith(RUBEN_BASE_URL)) {
    proxyUrl = `/__proxy/rubenalamina${url.slice(RUBEN_BASE_URL.length)}`;
  } else if (url.startsWith(STEAM_API_BASE_URL)) {
    proxyUrl = `/__proxy/steamapi${url.slice(STEAM_API_BASE_URL.length)}`;
  } else if (url.startsWith(STEAM_COMM_BASE_URL)) {
    proxyUrl = `/__proxy/steam${url.slice(STEAM_COMM_BASE_URL.length)}`;
  }

  const target = proxyUrl ?? url;
  const headers: Record<string, string> = {};
  if (apiKey?.trim()) {
    headers['x-api-key'] = apiKey.trim();
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

  const res = await fetch(target, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const text = await res.text();
  // Guard against SPA fallback returning index.html when proxy is unavailable in static preview
  if (
    proxyUrl &&
    text.includes('<title>LootWatch') &&
    text.includes('/src/main.tsx')
  ) {
    throw new Error(`Dev proxy unavailable for ${url}`);
  }
  return text;
}

interface ParsedProtoTrackResult {
  missions: ProtoTrackMission[];
  caches: ProtoTrackCache[];
  siteUpdatedText?: string;
  lootDateText?: string;
  diagnosticExcerpt: string;
}

/**
 * Extracts cleanly spaced `lastSeen` & `appearances` values from ProtoTrack's `.tl-history`
 * blocks (`<div><span>Appearances</span><strong>16 times</strong></div><div><span>Last seen</span><strong class="tl-last-seen">19 days ago</strong></div>`)
 * so text never concatenates without spaces.
 */
function parseProtoHistoryElement(el: Element | null): {
  lastSeen?: string;
  appearances?: string;
} {
  if (!el) return {};

  const directLastSeen = el
    .querySelector('.tl-last-seen')
    ?.textContent?.replace(/\s+/g, ' ')
    .trim();

  let appearances: string | undefined;
  let lastSeen = directLastSeen || undefined;

  const entries = Array.from(el.querySelectorAll('div, span'));
  for (const node of entries) {
    if (node.tagName.toLowerCase() !== 'div') continue;
    const label = (node.querySelector('span')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    const val = (node.querySelector('strong')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!val) continue;
    if (label.includes('last seen') && !lastSeen) {
      lastSeen = val;
    } else if (label.includes('appearance') && !appearances) {
      appearances = val;
    }
  }

  if (!lastSeen) {
    const fallbackText = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const lastSeenMatch = fallbackText.match(/last\s*seen\s*:?\s*(.+)$/i);
    if (lastSeenMatch?.[1]) {
      lastSeen = lastSeenMatch[1].trim();
    }
  }

  return { lastSeen, appearances };
}

/**
 * Layer 1: Exact DOM parser for ProtoTrack.gg `target-loot.php?view=escalation`.
 * Reads `section.tl-mission-overview tbody tr` directly for exact mission names,
 * faction icon alt labels, target loot brand/gear set/weapon names & icons, plus
 * `.tl-vendor-grid .tl-vendor-card` and `.tl-schematic-caches .tl-schematic-row`.
 */
function cleanProtoLabel(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/,\s*(show|click)\b.*$/i, '')
    .trim();
}

function isEscalationCacheEntry(missionName: string, targetLoot: string): boolean {
  return /\b(cache|requisition|schematic|blueprint)s?\b/i.test(`${missionName} ${targetLoot}`);
}

function isSchematicEntry(missionName: string, targetLoot: string): boolean {
  return /\b(schematic|blueprint)s?\b/i.test(`${missionName} ${targetLoot}`);
}

function buildEscalationCacheName(missionName: string, targetLoot: string): string {
  if (/\b(cache|requisition|schematic|blueprint)s?\b/i.test(targetLoot)) return targetLoot;
  if (/\b(cache|requisition|schematic|blueprint)s?\b/i.test(missionName)) {
    return `${missionName}: ${targetLoot}`;
  }
  return targetLoot;
}

function parseProtoTrackEscalationHtml(raw: string): ParsedProtoTrackResult | null {
  if (typeof DOMParser === 'undefined') return null;

  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const missions: ProtoTrackMission[] = [];
  const caches: ProtoTrackCache[] = [];
  const seenMissions = new Set<string>();

  // Extract ProtoTrack's own "Last updated" & "Loot date" metadata bar
  let siteUpdatedText: string | undefined;
  let lootDateText: string | undefined;
  const infoItems = Array.from(doc.querySelectorAll('.loot-info-bar .info-item'));
  for (const item of infoItems) {
    const label = (item.querySelector('span')?.textContent ?? '').trim().toLowerCase();
    const val = (item.querySelector('strong')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!val) continue;
    if (label.includes('last updated')) siteUpdatedText = val;
    if (label.includes('loot date')) lootDateText = val;
  }

  // Parse Escalation Mission rows directly from the overview table
  const missionRows = Array.from(
    doc.querySelectorAll(
      'section.tl-mission-overview tbody tr, .tl-mission-overview tbody tr, table.tl-table tbody tr'
    )
  );

  for (const [idx, row] of missionRows.entries()) {
    const missionCell =
      row.querySelector('td[data-label="Mission"]') ?? row.querySelector('td:first-child');
    const lootCell =
      row.querySelector('td[data-label="Target Loot"]') ??
      row.querySelector('td:nth-child(2)');
    const historyCell =
      row.querySelector('td[data-label="Loot History"]') ??
      row.querySelector('td:nth-child(3)');

    if (!missionCell || !lootCell) continue;

    const missionName = cleanProtoLabel(
      missionCell.querySelector('.tl-mission span')?.textContent ??
        missionCell.querySelector('.tl-mission')?.textContent ??
        missionCell.textContent ??
        ''
    );

    const lootImg = lootCell.querySelector('.tl-loot img, img');
    const targetLoot = cleanProtoLabel(
      lootCell.querySelector('.tl-loot span')?.textContent ??
        lootImg?.getAttribute('data-loot') ??
        lootImg?.getAttribute('alt') ??
        lootCell.textContent ??
        ''
    );

    if (!missionName || !targetLoot) continue;
    const dedupeKey = missionName.toLowerCase();
    if (seenMissions.has(dedupeKey)) continue;
    seenMissions.add(dedupeKey);

    const factionImg = missionCell.querySelector('img.tl-faction-icon, img');
    const rawFaction = (
      factionImg?.getAttribute('alt') ??
      factionImg?.getAttribute('title') ??
      ''
    )
      .replace(/\s*faction\s*$/i, '')
      .trim();
    const faction =
      rawFaction || MISSION_FACTION_LOOKUP[dedupeKey] || 'Escalation Faction';

    const iconUrl = normalizeProtoIcon(lootImg?.getAttribute('src'));
    const parsedHistory = parseProtoHistoryElement(historyCell);

    if (isEscalationCacheEntry(missionName, targetLoot)) {
      const cacheName = buildEscalationCacheName(missionName, targetLoot);
      const isSchematic = isSchematicEntry(missionName, targetLoot);
      caches.push({
        id: `pt-esc-${isSchematic ? 'schematic' : 'cache'}-${idx}-${dedupeKey.replace(/\W+/g, '-')}`,
        name: cacheName,
        vendor: isSchematic ? 'Escalation Schematic' : 'Escalation Requisition',
        contents: isSchematic
          ? `Escalation schematic / blueprint drop (${targetLoot}).`
          : `Daily Escalation Requisition pool (${targetLoot}).`,
        cost: isSchematic ? 'Schematic' : 'Daily Vendor',
        resetCycle: 'Daily',
        iconUrl,
        lastSeen: parsedHistory.lastSeen || lootDateText || 'Daily Rotation',
        appearances: parsedHistory.appearances,
      });
      continue;
    }

    missions.push({
      id: `pt-esc-${idx}-${dedupeKey.replace(/\W+/g, '-')}`,
      missionName,
      faction,
      targetLoot,
      targetCategory: inferCategory(targetLoot),
      iconUrl,
      difficulty: `Escalation Mission ${missions.length + 1}${
        lootDateText ? ` · ${lootDateText}` : ''
      }`,
      rewardNote: parsedHistory.lastSeen
        ? `Last Seen: ${parsedHistory.lastSeen}`
        : lootDateText
          ? `Last Seen: ${lootDateText}`
          : 'Daily Escalation Rotation',
      lastSeen: parsedHistory.lastSeen || lootDateText || 'Current Rotation',
      appearances: parsedHistory.appearances,
    });
  }

  // Parse Escalation Requisition Vendor Caches (Prototype Gear / Weapon Caches)
  const vendorCards = Array.from(
    doc.querySelectorAll('.tl-vendor-grid article.tl-vendor-card, .tl-vendor-card')
  );
  for (const [idx, card] of vendorCards.entries()) {
    const cacheType = cleanProtoLabel(
      card.querySelector('.tl-cache-type')?.textContent ?? ''
    );
    const lootImg = card.querySelector('.tl-loot img, img');
    const lootName = cleanProtoLabel(
      card.querySelector('.tl-loot span')?.textContent ??
        lootImg?.getAttribute('data-loot') ??
        lootImg?.getAttribute('alt') ??
        ''
    );
    const parsedHistory = parseProtoHistoryElement(card.querySelector('.tl-history'));

    if (!cacheType && !lootName) continue;
    caches.push({
      id: `pt-vendor-cache-${idx}`,
      name: cacheType ? `${cacheType}: ${lootName}` : lootName,
      vendor: 'Escalation Vendor Cache',
      contents: `Daily Escalation Requisition targeted pool (${lootName || cacheType}).`,
      cost: 'Daily Vendor',
      resetCycle: 'Daily',
      iconUrl: normalizeProtoIcon(lootImg?.getAttribute('src')),
      lastSeen: parsedHistory.lastSeen || lootDateText || 'Daily Rotation',
      appearances: parsedHistory.appearances,
    });
  }

  // Parse Schematic Caches (Talent Schematics & Attribute Schematics)
  const schematicGroups = Array.from(
    doc.querySelectorAll('.tl-schematic-caches .tl-schematic-group, .tl-schematic-group')
  );
  for (const [gIdx, group] of schematicGroups.entries()) {
    const groupTitle =
      cleanProtoLabel(group.querySelector('h4, h3')?.textContent ?? '') ||
      'Schematic Cache';
    const rows = Array.from(group.querySelectorAll('li.tl-schematic-row, li'));
    for (const [rIdx, row] of rows.entries()) {
      const img = row.querySelector('.tl-loot img, img');
      const name = cleanProtoLabel(
        row.querySelector('.tl-loot span')?.textContent ??
          img?.getAttribute('data-loot') ??
          img?.getAttribute('alt') ??
          ''
      );
      const parsedHistory = parseProtoHistoryElement(row.querySelector('.tl-history'));
      if (!name) continue;
      caches.push({
        id: `pt-schematic-${gIdx}-${rIdx}`,
        name,
        vendor: groupTitle,
        contents: `${groupTitle} active in current Escalation rotation.`,
        cost: 'Schematic',
        resetCycle: 'Daily',
        iconUrl: normalizeProtoIcon(img?.getAttribute('src')),
        lastSeen: parsedHistory.lastSeen || lootDateText || 'Daily Rotation',
        appearances: parsedHistory.appearances,
      });
    }
  }

  if (missions.length === 0 && caches.length === 0) return null;

  const overviewEl = doc.querySelector('section.tl-mission-overview');
  const excerptSource = overviewEl ? overviewEl.outerHTML : raw;

  return {
    missions,
    caches,
    siteUpdatedText,
    lootDateText,
    diagnosticExcerpt: buildDiagnosticSnippet(excerptSource),
  };
}

/**
 * Layer 2: Exact parser for ProtoTrack.gg's official `target-loot-current.txt` plain-text feed.
 */
function parseProtoTrackCurrentTxt(raw: string): ParsedProtoTrackResult | null {
  const lines = raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0 || raw.trim().startsWith('<')) return null;

  const missions: ProtoTrackMission[] = [];
  const caches: ProtoTrackCache[] = [];
  let section: '' | 'missions' | 'vendors' | 'talent' | 'attribute' = '';
  let siteUpdatedText: string | undefined;
  let lootDateText: string | undefined;

  for (const line of lines) {
    if (/^Date:/i.test(line)) {
      lootDateText = line.replace(/^Date:\s*/i, '').trim();
      continue;
    }
    if (/^Last updated:/i.test(line)) {
      siteUpdatedText = line.replace(/^Last updated:\s*/i, '').trim();
      continue;
    }
    if (/^Missions:/i.test(line)) {
      section = 'missions';
      continue;
    }
    if (/^Vendor Caches:/i.test(line)) {
      section = 'vendors';
      continue;
    }
    if (/^Talent Schematics:/i.test(line)) {
      section = 'talent';
      continue;
    }
    if (/^Attribute Schematics:/i.test(line)) {
      section = 'attribute';
      continue;
    }

    if (!line.startsWith('-')) continue;
    const itemText = line.replace(/^-\s*/, '').trim();
    if (!itemText) continue;

    if (section === 'missions') {
      const colonIdx = itemText.indexOf(':');
      if (colonIdx <= 0) continue;
      const missionName = cleanProtoLabel(itemText.slice(0, colonIdx));
      const targetLoot = cleanProtoLabel(itemText.slice(colonIdx + 1));
      if (!missionName || !targetLoot) continue;
      const key = missionName.toLowerCase();
      if (isEscalationCacheEntry(missionName, targetLoot)) {
        const isSchematic = isSchematicEntry(missionName, targetLoot);
        caches.push({
          id: `pt-txt-esc-${isSchematic ? 'schematic' : 'cache'}-${caches.length}-${key.replace(/\W+/g, '-')}`,
          name: buildEscalationCacheName(missionName, targetLoot),
          vendor: isSchematic ? 'Escalation Schematic' : 'Escalation Requisition',
          contents: isSchematic
            ? `Escalation schematic / blueprint drop (${targetLoot}).`
            : `Daily Escalation Requisition pool (${targetLoot}).`,
          cost: isSchematic ? 'Schematic' : 'Daily Vendor',
          resetCycle: 'Daily',
          lastSeen: lootDateText || 'Daily Rotation',
        });
        continue;
      }
      missions.push({
        id: `pt-txt-${missions.length}-${key.replace(/\W+/g, '-')}`,
        missionName,
        faction: MISSION_FACTION_LOOKUP[key] || 'Escalation Faction',
        targetLoot,
        targetCategory: inferCategory(targetLoot),
        difficulty: `Escalation Mission ${missions.length + 1}${
          lootDateText ? ` · ${lootDateText}` : ''
        }`,
        rewardNote: lootDateText ? `Last Seen: ${lootDateText}` : 'Daily Escalation Rotation',
        lastSeen: lootDateText || 'Daily Rotation',
      });
    } else if (section === 'vendors') {
      const colonIdx = itemText.indexOf(':');
      const label = cleanProtoLabel(
        colonIdx > 0 ? itemText.slice(0, colonIdx) : 'Vendor Cache'
      );
      const loot = cleanProtoLabel(
        colonIdx > 0 ? itemText.slice(colonIdx + 1) : itemText
      );
      caches.push({
        id: `pt-txt-vendor-${caches.length}`,
        name: `Prototype ${label} Cache: ${loot}`,
        vendor: 'Escalation Vendor Cache',
        contents: `Daily targeted Escalation pool: ${loot}.`,
        cost: 'Daily Vendor',
        resetCycle: 'Daily',
        lastSeen: lootDateText || 'Daily Rotation',
      });
    } else if (section === 'talent' || section === 'attribute') {
      const vendorLabel =
        section === 'talent' ? 'Talent Schematics' : 'Attribute Schematics';
      caches.push({
        id: `pt-txt-schem-${caches.length}`,
        name: cleanProtoLabel(itemText),
        vendor: vendorLabel,
        contents: `${vendorLabel} active in current Escalation rotation.`,
        cost: 'Schematic',
        resetCycle: 'Daily',
        lastSeen: lootDateText || 'Daily Rotation',
      });
    }
  }

  if (missions.length === 0 && caches.length === 0) return null;

  return {
    missions,
    caches,
    siteUpdatedText,
    lootDateText,
    diagnosticExcerpt: buildDiagnosticSnippet(raw),
  };
}

/**
 * Layer 3: JSON parser if ProtoTrack ever returns structured JSON directly.
 */
function parseProtoTrackJson(raw: string): ParsedProtoTrackResult | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;

  try {
    const data = JSON.parse(trimmed) as unknown;
    const missions: ProtoTrackMission[] = [];
    const caches: ProtoTrackCache[] = [];

    const visit = (node: unknown) => {
      if (Array.isArray(node)) {
        for (const entry of node) {
          if (entry && typeof entry === 'object') {
            const rec = entry as Record<string, unknown>;
            const missionName = cleanProtoLabel(
              String(rec.missionName ?? rec.mission ?? rec.location ?? '')
            );
            const targetLoot = cleanProtoLabel(
              String(rec.targetLoot ?? rec.target_loot ?? rec.loot ?? '')
            );
            if (missionName && targetLoot) {
              const key = missionName.toLowerCase();
              const iconUrl = normalizeProtoIcon(
                String(rec.iconUrl ?? rec.icon_url ?? rec.icon ?? '')
              );
              if (isEscalationCacheEntry(missionName, targetLoot)) {
                const isSchematic = isSchematicEntry(missionName, targetLoot);
                caches.push({
                  id: `pt-json-${isSchematic ? 'schematic' : 'cache'}-${caches.length}-${key.replace(/\W+/g, '-')}`,
                  name: buildEscalationCacheName(missionName, targetLoot),
                  vendor: isSchematic ? 'Escalation Schematic' : 'Escalation Requisition',
                  contents: isSchematic
                    ? `Escalation schematic / blueprint drop (${targetLoot}).`
                    : `Daily Escalation Requisition pool (${targetLoot}).`,
                  cost: isSchematic ? 'Schematic' : 'Daily Vendor',
                  resetCycle: 'Daily',
                  iconUrl,
                  lastSeen: 'Daily Rotation',
                });
                continue;
              }
              missions.push({
                id: `pt-json-${missions.length}-${key.replace(/\W+/g, '-')}`,
                missionName,
                faction: String(
                  rec.faction ?? MISSION_FACTION_LOOKUP[key] ?? 'Escalation Faction'
                ),
                targetLoot,
                targetCategory: inferCategory(targetLoot),
                iconUrl,
                difficulty: `Escalation Mission ${missions.length + 1}`,
                rewardNote: 'ProtoTrack.gg Live JSON',
              });
            }
          }
        }
      } else if (node && typeof node === 'object') {
        const obj = node as Record<string, unknown>;
        for (const k of ['escalation', 'missions', 'escalationMissions', 'targetedLoot']) {
          if (Array.isArray(obj[k])) visit(obj[k]);
        }
      }
    };

    visit(data);
    if (missions.length === 0 && caches.length === 0) return null;
    return {
      missions,
      caches,
      diagnosticExcerpt: buildDiagnosticSnippet(raw),
    };
  } catch {
    return null;
  }
}

function parseProtoTrackResponse(raw: string): ParsedProtoTrackResult | null {
  return (
    parseProtoTrackEscalationHtml(raw) ??
    parseProtoTrackCurrentTxt(raw) ??
    parseProtoTrackJson(raw)
  );
}

// =========================================================================
// DIVGAMING LIVE NEWS PARSERS (HTML SHD WIRE + RSS + JSON)
// =========================================================================

function inferNewsCategory(
  title: string,
  summary: string,
  sourceType?: string
): DivGamingNewsArticle['category'] {
  const combined = `${title} ${summary}`.toLowerCase();
  if (
    combined.includes('patch') ||
    combined.includes('title update') ||
    /\btu\s?\d+(?:\.\d+)?\b/i.test(combined) ||
    combined.includes('maintenance') ||
    combined.includes('hotfix') ||
    combined.includes('bug fix') ||
    combined.includes('known issue') ||
    combined.includes('balance') ||
    combined.includes('pts') ||
    combined.includes('changelog') ||
    combined.includes('release notes') ||
    combined.includes('server restart') ||
    combined.includes('downtime')
  ) {
    return 'Patch Notes';
  }
  if (
    combined.includes('targeted loot') ||
    combined.includes('escalation') ||
    combined.includes('vendor')
  ) {
    return 'Targeted Loot';
  }
  if (
    combined.includes('event') ||
    combined.includes('season') ||
    combined.includes('fest') ||
    combined.includes('apparel') ||
    combined.includes('manhunt') ||
    combined.includes('expedition') ||
    combined.includes('global')
  ) {
    return 'Event';
  }
  if (sourceType === 'official') return 'SHD Wire';
  return 'SHD Wire';
}

function formatRelativeNewsDate(timestampMs?: number, rawText?: string): string {
  if (!timestampMs || !Number.isFinite(timestampMs)) {
    return rawText?.trim() || 'Recent';
  }

  const nowMs = Date.now();
  const diffMs = nowMs - timestampMs;
  const dateObj = new Date(timestampMs);
  const shortDate = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (diffMs < 0) {
    return shortDate;
  }

  const mins = Math.floor(diffMs / 60_000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago · ${shortDate}`;

  return shortDate;
}

/**
 * Parses live Division 2 stories from `https://divgaming.com/division-2/news/` (`#wire-grid a.wire-story`).
 */
function parseDivGamingNewsHtml(html: string): DivGamingNewsArticle[] {
  if (typeof DOMParser === 'undefined') return [];

  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const storyNodes = Array.from(
      doc.querySelectorAll('#wire-grid a.wire-story, a.wire-story')
    );
    if (storyNodes.length === 0) return [];

    const articles: DivGamingNewsArticle[] = [];
    const seen = new Set<string>();

    for (const [idx, node] of storyNodes.entries()) {
      const title = (
        node.querySelector('h3, h2, .wire-story-title')?.textContent ?? ''
      )
        .replace(/\s+/g, ' ')
        .trim();
      if (!title) continue;

      const href = normalizeDivGamingUrl(node.getAttribute('href'));
      const dedupeKey = `${title.toLowerCase()}::${href.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const summary = (
        node.querySelector('.wire-story-summary, p')?.textContent ?? ''
      )
        .replace(/\s+/g, ' ')
        .trim();
      const sourceName =
        (node.querySelector('.wire-source-name')?.textContent ?? '')
          .replace(/\s+/g, ' ')
          .trim() || 'DivGaming';
      const sourceType = node.getAttribute('data-source-type') ?? undefined;

      const timeEl = node.querySelector('time.wire-published, time');
      const isoAttr =
        timeEl?.getAttribute('datetime')?.trim() ||
        node.getAttribute('data-day')?.trim() ||
        '';
      const rawDateText = (timeEl?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const parsedMs = isoAttr
        ? Date.parse(isoAttr)
        : rawDateText
          ? Date.parse(rawDateText)
          : NaN;
      const publishedAtMs = Number.isFinite(parsedMs) ? parsedMs : undefined;

      articles.push({
        id: `dg-wire-${idx}-${title.toLowerCase().replace(/\W+/g, '-').slice(0, 32)}`,
        title,
        date: formatRelativeNewsDate(publishedAtMs, rawDateText),
        publishedAtMs,
        sourceName,
        category: inferNewsCategory(title, summary, sourceType),
        summary: summary || 'Open full Division 2 article in your browser.',
        url: href,
      });
    }

    return articles;
  } catch {
    return [];
  }
}

/**
 * Parses RSS / Atom XML feeds if returned by DivGaming.
 */
function parseDivGamingRss(xmlText: string): DivGamingNewsArticle[] {
  if (typeof DOMParser === 'undefined') return [];

  try {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) return [];
    const items = Array.from(doc.querySelectorAll('item, entry'));
    if (items.length === 0) return [];

    return items.slice(0, 25).map((item, idx) => {
      const title =
        item.querySelector('title')?.textContent?.trim() || 'Division 2 Update';
      const pubDate =
        item.querySelector('pubDate, published, updated')?.textContent?.trim() || '';
      const linkEl = item.querySelector('link');
      const link = normalizeDivGamingUrl(
        linkEl?.getAttribute('href') || linkEl?.textContent?.trim()
      );
      const rawDesc =
        item.querySelector('description, summary, content')?.textContent?.trim() || '';
      const cleanDesc = rawDesc.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);

      const parsedMs = pubDate ? Date.parse(pubDate) : NaN;
      const publishedAtMs = Number.isFinite(parsedMs) ? parsedMs : undefined;

      return {
        id: `dg-rss-${idx}`,
        title,
        date: formatRelativeNewsDate(publishedAtMs, pubDate),
        publishedAtMs,
        sourceName: 'DivGaming RSS',
        category: inferNewsCategory(title, cleanDesc),
        summary: cleanDesc || 'Read full SHD Wire briefing in your browser.',
        url: link,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Parses JSON news arrays if returned by an API endpoint.
 */
function parseDivGamingNewsJson(raw: string): DivGamingNewsArticle[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) return [];
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object'
        ? ((parsed as Record<string, unknown>).items ??
            (parsed as Record<string, unknown>).articles ??
            (parsed as Record<string, unknown>).stories ??
            [])
        : [];
    if (!Array.isArray(list)) return [];

    const articles: DivGamingNewsArticle[] = [];
    for (const [idx, item] of list.entries()) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const title = String(rec.title ?? rec.headline ?? '').trim();
      if (!title) continue;
      const summary = String(rec.summary ?? rec.description ?? rec.excerpt ?? '')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      const rawDate = String(
        rec.publishedAt ?? rec.published_at ?? rec.pubDate ?? rec.date ?? ''
      ).trim();
      const parsedMs = rawDate ? Date.parse(rawDate) : NaN;
      const publishedAtMs = Number.isFinite(parsedMs) ? parsedMs : undefined;
      const url = normalizeDivGamingUrl(String(rec.url ?? rec.link ?? ''));
      const sourceName = String(rec.source ?? rec.sourceName ?? 'DivGaming').trim();

      articles.push({
        id: `dg-json-${idx}`,
        title,
        date: formatRelativeNewsDate(publishedAtMs, rawDate),
        publishedAtMs,
        sourceName,
        category: inferNewsCategory(title, summary),
        summary: summary || 'Read full Division 2 briefing in your browser.',
        url,
      });
    }
    return articles;
  } catch {
    return [];
  }
}

function cleanSteamSummaryText(raw: string): string {
  return raw
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, ' ')
    .replace(/\[url=[^\]]*\]/gi, '')
    .replace(/\[\/?url\]/gi, '')
    .replace(/\[\/?[a-z0-9*_= -]+\]/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 240);
}

function parseSteamNewsJson(raw: string): DivGamingNewsArticle[] {
  try {
    const parsed = JSON.parse(raw) as {
      appnews?: {
        newsitems?: Array<{
          gid?: string;
          title?: string;
          url?: string;
          author?: string;
          contents?: string;
          feedlabel?: string;
          feedname?: string;
          date?: number;
        }>;
      };
    };
    const items = parsed?.appnews?.newsitems;
    if (!Array.isArray(items) || items.length === 0) return [];

    const hasCyrillic = (text: string) => /[\u0400-\u04FF]/.test(text);

    return items
      .filter((item) => {
        const title = item?.title?.trim();
        if (!title) return false;
        // Strictly prefer official English community announcements and drop third-party foreign spam
        if (item.feedname && item.feedname !== 'steam_community_announcements') {
          return false;
        }
        if (hasCyrillic(title)) return false;
        return true;
      })
      .map((item, idx) => {
        const title = item.title!.replace(/\s+/g, ' ').trim();
        const summary = cleanSteamSummaryText(item.contents ?? '');
        const publishedAtMs =
          typeof item.date === 'number' && Number.isFinite(item.date)
            ? item.date * 1000
            : undefined;
        return {
          id: `steam-news-${item.gid ?? idx}`,
          title,
          date: formatRelativeNewsDate(publishedAtMs),
          publishedAtMs,
          sourceName: 'Official · Steam',
          category: inferNewsCategory(title, summary, 'official'),
          summary: summary || 'Official Tom Clancy’s The Division 2 announcement.',
          url: item.url?.trim() || 'https://steamcommunity.com/app/2221490/allnews/',
        };
      });
  } catch {
    return [];
  }
}

async function fetchOfficialDivisionNews(): Promise<DivGamingNewsArticle[]> {
  try {
    const rawJson = await fetchLiveText(STEAM_NEWS_ENDPOINT);
    const items = parseSteamNewsJson(rawJson);
    if (items.length > 0) return items;
  } catch {
    // fall through to RSS
  }

  try {
    const rssXml = await fetchLiveText(STEAM_RSS_ENDPOINT);
    return parseDivGamingRss(rssXml).map((item) => ({
      ...item,
      sourceName: 'Official Steam Wire',
      category: inferNewsCategory(item.title, item.summary, 'official'),
    }));
  } catch {
    return [];
  }
}

function sortAndDedupeNews(articles: DivGamingNewsArticle[]): DivGamingNewsArticle[] {
  const deduped: DivGamingNewsArticle[] = [];
  const seenTitleUrl = new Set<string>();
  const seenNormalizedTitle = new Set<string>();
  for (const a of articles) {
    const urlKey = `${a.title.toLowerCase()}::${(a.url ?? '').toLowerCase()}`;
    const normTitle = a.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seenTitleUrl.has(urlKey) || (normTitle && seenNormalizedTitle.has(normTitle))) {
      continue;
    }
    seenTitleUrl.add(urlKey);
    if (normTitle) seenNormalizedTitle.add(normTitle);
    deduped.push(a);
  }
  return deduped.sort((a, b) => (b.publishedAtMs ?? 0) - (a.publishedAtMs ?? 0));
}

const DEFAULT_DIVGAMING_API_KEY = 'dgk_07mzZyWA79gBNuquAH_h3Q6J7fiYigyI';

export function getEffectiveDivGamingApiKey(override?: string): string {
  if (override?.trim()) return override.trim();
  const envKey = (import.meta.env.VITE_DIVGAMING_API_KEY as string | undefined)?.trim() ?? '';
  const candidate =
    envKey &&
    !envKey.includes('your-divgaming-api-key') &&
    !envKey.includes('YOUR_ACTUAL_DIVGAMING_API_KEY_HERE')
      ? envKey
      : DEFAULT_DIVGAMING_API_KEY;
  if (
    !candidate ||
    candidate.includes('your-divgaming-api-key') ||
    candidate.includes('YOUR_ACTUAL_DIVGAMING_API_KEY_HERE')
  ) {
    return '';
  }
  return candidate;
}

/**
 * Fetches LIVE ProtoTrack.gg Escalation Missions & Escalation Requisition Caches.
 * NEVER substitutes fake/mock mission names if a selector misses — records the exact raw HTML
 * snippet on `status.rawSnippet` for Developer Settings inspection instead.
 */
export async function fetchProtoTrackFeed(): Promise<ProtoTrackPayload> {
  let lastErr = '';
  let lastRawSnippet = '';
  let lastEndpoint = PROTOTRACK_ENDPOINTS[0];

  for (const endpoint of PROTOTRACK_ENDPOINTS) {
    lastEndpoint = endpoint;
    try {
      const payload = await fetchLiveText(endpoint);
      lastRawSnippet = buildDiagnosticSnippet(payload);
      const parsed = parseProtoTrackResponse(payload);

      if (parsed && parsed.missions.length > 0) {
        const syncedNow = new Date();
        const hhmm = formatHourMinute(syncedNow);
        const siteStamp = parsed.siteUpdatedText
          ? ` (ProtoTrack updated ${parsed.siteUpdatedText})`
          : '';
        return {
          missions: parsed.missions,
          caches: parsed.caches,
          status: {
            source: 'prototrack',
            live: true,
            label: `Updated from prototrack.gg at ${hhmm}`,
            lastSyncedAt: formatSyncTime(syncedNow),
            sourceUrl: endpoint,
            rawSnippet: parsed.diagnosticExcerpt,
            detail: `Parsed ${parsed.missions.length} live Escalation missions & ${parsed.caches.length} Escalation caches from ${endpoint}${siteStamp}.`,
          },
        };
      }

      lastErr = `Fetched ${payload.length.toLocaleString()} bytes from ${endpoint}, but Escalation table selector matched 0 missions. Inspect raw HTML snippet below.`;
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
    }
  }

  // Strictly NO fake/mock mission substitution when live scraping fails
  return {
    missions: [],
    caches: [],
    status: {
      source: 'prototrack',
      live: false,
      label: 'prototrack.gg • Sync Failed (No Mock Data)',
      lastSyncedAt: formatSyncTime(new Date()),
      sourceUrl: lastEndpoint,
      rawSnippet: lastRawSnippet || undefined,
      detail:
        lastErr ||
        'Could not fetch or parse live Escalation missions from prototrack.gg.',
    },
  };
}

/**
 * Fetches LIVE, up-to-date Division 2 News from DivGaming (`divgaming.com/division-2/news/`
 * plus RSS/JSON support), sorted strictly newest-first with real publication ages.
 * Zero hardcoded placeholder news articles.
 */
export async function fetchDivGamingFeeds(
  apiKeyOverride?: string
): Promise<DivGamingPayload> {
  const apiKey = getEffectiveDivGamingApiKey(apiKeyOverride);

  let parsedNews: DivGamingNewsArticle[] = [];
  let newsSourceUrl = DIVGAMING_NEWS_ENDPOINTS[0];
  let newsRawSnippet = '';
  let newsError = '';

  const [divGamingArticles, officialNewsArticles] = await Promise.all([
    (async () => {
      for (const endpoint of DIVGAMING_NEWS_ENDPOINTS) {
        try {
          const text = await fetchLiveText(endpoint, apiKey);
          newsRawSnippet = buildDiagnosticSnippet(text);
          const articles =
            parseDivGamingNewsHtml(text).length > 0
              ? parseDivGamingNewsHtml(text)
              : parseDivGamingRss(text).length > 0
                ? parseDivGamingRss(text)
                : parseDivGamingNewsJson(text);

          if (articles.length > 0) {
            newsSourceUrl = endpoint;
            return articles;
          }
          newsError = `Fetched ${text.length.toLocaleString()} bytes from ${endpoint}, but found 0 news articles.`;
        } catch (err) {
          newsError = err instanceof Error ? err.message : String(err);
        }
      }
      return [] as DivGamingNewsArticle[];
    })(),
    fetchOfficialDivisionNews(),
  ]);

  parsedNews = sortAndDedupeNews([...divGamingArticles, ...officialNewsArticles]);

  // Fetch live popular seasonal Community Builds from DivGaming API (`divgaming.com/api/v1/builds`)
  let communityBuilds: DivGamingCommunityBuild[] = FALLBACK_COMMUNITY_BUILDS;
  let liveBuildsCount = 0;
  for (const buildEndpoint of DIVGAMING_BUILDS_ENDPOINTS) {
    try {
      const buildsRaw = await fetchLiveText(buildEndpoint, apiKey);
      const parsedBuilds = await parseDivGamingCommunityBuildsJson(buildsRaw);
      if (parsedBuilds.length > 0) {
        communityBuilds = parsedBuilds;
        liveBuildsCount = parsedBuilds.length;
        break;
      }
    } catch {
      // Try next builds endpoint or fall back safely
    }
  }

  // Live Weekly Vendors & Cassie Mendoza inventory (live JSON feeds + page modified_time with safe fallback)
  let vendorUsedFallback = true;
  let vendors: VendorEntry[] = BUNDLED_WEEKLY_VENDORS;
  let vendorsUpdatedAt = 'Offline Weekly Catalog';
  try {
    const liveVendorResult = await fetchLiveWeeklyVendors();
    if (liveVendorResult.vendors.length > 0) {
      vendors = liveVendorResult.vendors;
      vendorUsedFallback = false;
      vendorsUpdatedAt = liveVendorResult.updatedAtText;
    }
  } catch {
    vendorUsedFallback = true;
  }

  const syncedNow = new Date();
  const hhmm = formatHourMinute(syncedNow);
  const liveNewsOk = parsedNews.length > 0;

  return {
    seasonTrack: FALLBACK_SEASON_TRACK,
    communityBuilds,
    news: parsedNews,
    vendors,
    vendorUsedFallback,
    vendorsUpdatedAt,
    status: {
      source: 'divgaming',
      live: liveNewsOk || liveBuildsCount > 0,
      label: liveNewsOk
        ? `Updated live at ${hhmm}`
        : liveBuildsCount > 0
          ? `Community Builds synced at ${hhmm}`
          : 'divgaming.com • News Sync Failed',
      lastSyncedAt: formatSyncTime(syncedNow),
      sourceUrl: newsSourceUrl,
      rawSnippet: newsRawSnippet || undefined,
      detail: liveNewsOk
        ? `Loaded ${parsedNews.length} live Division 2 stories (${divGamingArticles.length} DivGaming + ${officialNewsArticles.length} Official) & ${liveBuildsCount || communityBuilds.length} builds.`
        : newsError || 'Could not load live Division 2 news.',
    },
  };
}

// =========================================================================
// DIVGAMING LIVE COMMUNITY BUILDS PARSER + `#b=1z.` DEFLATE-RAW DECODER
// =========================================================================

const CATALOG_COMPACT_LOOKUP: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const item of FULL_DIVISION2_CATALOG) {
    const compact = item.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (compact && !map.has(compact)) {
      map.set(compact, item.name);
    }
  }
  return map;
})();

function humanizeDivGamingSlug(rawSlug?: string | null): string | undefined {
  if (!rawSlug) return undefined;
  const trimmed = rawSlug.trim();
  if (!trimmed) return undefined;

  // Strip DivGaming prefixes like `g:`, `x:`, `n:`, `b:`
  const unprefixed = trimmed.replace(/^[gxnbws]:/i, '').trim();
  if (!unprefixed) return undefined;

  const compactKey = unprefixed.toLowerCase().replace(/[^a-z0-9]/g, '');
  const catalogMatch = CATALOG_COMPACT_LOOKUP.get(compactKey);
  if (catalogMatch) return catalogMatch;

  // Handle common DivGaming compact gear-set/brand slugs
  const knownAliases: Record<string, string> = {
    foundrybulwark: 'Foundry Bulwark',
    strikersbattlegear: "Striker's Battlegear",
    strikers: "Striker's Battlegear",
    huntersfury: "Hunter's Fury",
    heartbreaker: 'Heartbreaker',
    eclipseprotocol: 'Eclipse Protocol',
    futureinitiative: 'Future Initiative',
    negotiatorsdilemma: "Negotiator's Dilemma",
    ongoingdirective: 'Ongoing Directive',
    umbraintiative: 'Umbra Initiative',
    umbrainitiative: 'Umbra Initiative',
    systemcorruption: 'System Corruption',
    truepatriot: 'True Patriot',
    hardwired: 'Hard Wired',
    breakingpoint: 'Breaking Point',
    measuredassembly: 'Measured Assembly',
    apexprotocol: 'Apex Protocol',
    ceskavyroba: 'Ceska Vyroba s.r.o.',
    gruposombra: 'Grupo Sombra S.A.',
    providencedefense: 'Providence Defense',
    fenrisgroup: 'Fenris Group AB',
    sokolovconcern: 'Sokolov Concern',
    petrovdefensegroup: 'Petrov Defense Group',
    walkerharris: 'Walker, Harris & Co.',
    hanalu: 'Hana-U Corporation',
    hanau: 'Hana-U Corporation',
    empressinternational: 'Empress International',
    belstonearmory: 'Belstone Armory',
    gila: 'Gila Guard',
    gilaguard: 'Gila Guard',
    uzinagetica: 'Uzina Getica',
    lengmo: 'Lengmo',
    palisadesteelworks: 'Palisade Steelworks',
    brazosdearcabuz: 'Brazos de Arcabuz',
    ninjabikemessengerbackpack: 'NinjaBike Messenger Backpack',
    coyotesmask: "Coyote's Mask",
    momento: 'Memento',
    memento: 'Memento',
    stelmosengine: "St. Elmo's Engine",
    ouroboros: 'Ouroboros',
    pestilence: 'Pestilence',
    scorpio: 'Scorpio',
    lexington: 'Lexington',
  };
  if (knownAliases[compactKey]) return knownAliases[compactKey];

  return unprefixed
    .replace(/-s-/g, "'s ")
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function humanizeSkillNode(node: unknown): string | undefined {
  if (!node || typeof node !== 'object') return undefined;
  const rec = node as Record<string, unknown>;
  const variant = typeof rec.v === 'string' ? rec.v.trim() : '';
  const family = typeof rec.s === 'string' ? rec.s.trim() : '';
  if (!variant && !family) return undefined;
  const cleanVariant = variant ? humanizeDivGamingSlug(variant) ?? variant : '';
  const cleanFamily = family ? humanizeDivGamingSlug(family) ?? family : '';
  if (
    cleanVariant &&
    cleanFamily &&
    cleanVariant.toLowerCase() !== cleanFamily.toLowerCase()
  ) {
    return `${cleanVariant} ${cleanFamily}`;
  }
  return cleanVariant || cleanFamily || undefined;
}

interface DecodedDivGamingBuildPayload {
  sp?: string;
  g?: Record<string, { s?: string; c?: string; a?: string; b?: string; m?: string }>;
  w?: {
    primary?: { n?: string };
    secondary?: { n?: string };
    sidearm?: { n?: string };
  };
  k?: {
    skill1?: { s?: string; v?: string };
    skill2?: { s?: string; v?: string };
  };
}

async function decodeDivGamingBuildUrl(
  buildUrl?: string
): Promise<DecodedDivGamingBuildPayload | null> {
  if (!buildUrl || typeof DecompressionStream === 'undefined') return null;
  const hashIdx = buildUrl.indexOf('#b=1z.');
  if (hashIdx < 0) return null;

  const b64url = buildUrl.slice(hashIdx + 6).split('&')[0]?.trim();
  if (!b64url) return null;

  try {
    const standardB64 = b64url
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(b64url.length / 4) * 4, '=');
    const binary = atob(standardB64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    const stream = new Blob([bytes])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    const text = await new Response(stream).text();
    const parsed = JSON.parse(text) as DecodedDivGamingBuildPayload;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeBuildRole(
  roles: unknown,
  coreRed: number,
  coreBlue: number,
  coreYellow: number
): DivGamingCommunityBuild['role'] {
  const arr = Array.isArray(roles)
    ? roles.map((r) => String(r).toLowerCase())
    : typeof roles === 'string'
      ? [roles.toLowerCase()]
      : [];
  if (arr.some((r) => r.includes('healer') || r.includes('medic'))) return 'Healer';
  if (arr.some((r) => r.includes('tank'))) return 'Tank';
  if (arr.some((r) => r.includes('skill') || r.includes('status'))) return 'Skill';
  if (arr.some((r) => r.includes('hybrid') || r.includes('support'))) return 'Hybrid';
  if (arr.some((r) => r.includes('dps') || r.includes('damage'))) return 'DPS';
  if (coreYellow >= 4) return 'Skill';
  if (coreBlue >= 4) return 'Tank';
  if (coreRed >= 4) return 'DPS';
  return 'Hybrid';
}

function summarizeDecodedGearPieces(pieces: Array<string | undefined>): string {
  const counts = new Map<string, number>();
  const order: string[] = [];
  for (const raw of pieces) {
    const name = raw?.trim();
    if (!name) continue;
    if (!counts.has(name)) order.push(name);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return order
    .map((name) => {
      const c = counts.get(name) ?? 1;
      return c > 1 ? `${c}pc ${name}` : name;
    })
    .join(' · ');
}

async function parseDivGamingCommunityBuildsJson(
  raw: string
): Promise<DivGamingCommunityBuild[]> {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return [];

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    const items = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object'
        ? (((parsed as Record<string, unknown>).data as Record<string, unknown> | undefined)
            ?.items ??
            (parsed as Record<string, unknown>).items ??
            (parsed as Record<string, unknown>).builds ??
            [])
        : [];
    if (!Array.isArray(items) || items.length === 0) return [];

    const enriched = await Promise.all(
      items.slice(0, 50).map(async (entry, idx) => {
        if (!entry || typeof entry !== 'object') return null;
        const rec = entry as Record<string, unknown>;
        const title = String(rec.title ?? rec.name ?? '').trim();
        if (!title) return null;

        const author = String(
          rec.creator ?? rec.author ?? 'DivGaming Community'
        ).trim();
        const summary = String(rec.summary ?? rec.notes ?? rec.description ?? '').trim();
        const activities = Array.isArray(rec.activities)
          ? rec.activities.map((a) => String(a).trim()).filter(Boolean)
          : [];
        const buildUrl =
          typeof rec.buildUrl === 'string'
            ? rec.buildUrl
            : typeof rec.url === 'string'
              ? rec.url
              : undefined;
        const videoUrl = typeof rec.video === 'string' ? rec.video : undefined;
        const updatedAt = String(
          rec.reviewedAt ?? rec.updatedAt ?? rec.createdAt ?? ''
        ).trim();
        const rawVotes = Number(
          rec.upvotes ?? rec.votes ?? rec.likes ?? rec.score ?? rec.popularity ?? 0
        );
        const votes = Number.isFinite(rawVotes) && rawVotes > 0 ? rawVotes : undefined;

        const decoded = await decodeDivGamingBuildUrl(buildUrl);

        let coreRed = 0;
        let coreBlue = 0;
        let coreYellow = 0;

        const slots = decoded?.g ?? {};
        const slotOrder: Array<'mask' | 'chest' | 'holster' | 'backpack' | 'gloves' | 'kneepads'> = [
          'mask',
          'chest',
          'holster',
          'backpack',
          'gloves',
          'kneepads',
        ];

        const resolvedSlots: Record<string, string | undefined> = {};
        for (const slotKey of slotOrder) {
          const slotData = slots[slotKey];
          if (!slotData) continue;
          resolvedSlots[slotKey] = humanizeDivGamingSlug(slotData.s);
          const core = (slotData.c ?? '').toLowerCase();
          if (core.includes('weapon') || core === 'red') coreRed += 1;
          else if (core.includes('armor') || core === 'blue') coreBlue += 1;
          else if (core.includes('skill') || core === 'yellow') coreYellow += 1;
        }

        // Handle NinjaBike Messenger Backpack / Memento triple-core exotics cleanly
        const bpLower = (resolvedSlots.backpack ?? '').toLowerCase();
        if (bpLower.includes('ninjabike') || bpLower.includes('memento')) {
          // Ensure each core type gets at least +1 if the slot only counted one core
          const sum = coreRed + coreBlue + coreYellow;
          if (sum <= 6) {
            coreRed = Math.max(coreRed, 1);
            coreBlue = Math.max(coreBlue, 1);
            coreYellow = Math.max(coreYellow, 1);
          }
        }

        if (coreRed + coreBlue + coreYellow === 0) {
          const rolesStr = JSON.stringify(rec.roles ?? []).toLowerCase();
          if (rolesStr.includes('tank')) coreBlue = 6;
          else if (rolesStr.includes('skill') || rolesStr.includes('healer')) coreYellow = 6;
          else if (rolesStr.includes('hybrid')) {
            coreRed = 3;
            coreBlue = 2;
            coreYellow = 1;
          } else {
            coreRed = 6;
          }
        }

        const specialization =
          decoded?.sp?.trim() ||
          (typeof rec.specialization === 'string' && rec.specialization.trim()) ||
          'Gunner';
        const primaryWeapon =
          humanizeDivGamingSlug(decoded?.w?.primary?.n) ||
          (typeof rec.primaryWeapon === 'string' && rec.primaryWeapon.trim()) ||
          'Primary Weapon';
        const secondaryWeapon = humanizeDivGamingSlug(decoded?.w?.secondary?.n);
        const sidearm = humanizeDivGamingSlug(decoded?.w?.sidearm?.n);
        const skill1 = humanizeSkillNode(decoded?.k?.skill1);
        const skill2 = humanizeSkillNode(decoded?.k?.skill2);

        const gearSummary =
          summarizeDecodedGearPieces([
            resolvedSlots.mask,
            resolvedSlots.chest,
            resolvedSlots.holster,
            resolvedSlots.backpack,
            resolvedSlots.gloves,
            resolvedSlots.kneepads,
          ]) ||
          summary.slice(0, 140) ||
          'DivGaming Seasonal Reviewed Loadout';

        const keyItems = Array.from(
          new Set(
            [
              primaryWeapon,
              resolvedSlots.mask,
              resolvedSlots.chest,
              resolvedSlots.backpack,
              resolvedSlots.gloves,
              resolvedSlots.holster,
              resolvedSlots.kneepads,
            ].filter((x): x is string => Boolean(x))
          )
        ).slice(0, 4);

        const role = normalizeBuildRole(rec.roles, coreRed, coreBlue, coreYellow);
        const updatedMs = updatedAt ? Date.parse(updatedAt) : 0;
        const seasonalBoost = activities.some((a) =>
          /escalation|excalation|legendary|incursion|raid|countdown/i.test(a)
        )
          ? 25
          : 0;
        const metaScore =
          (votes ?? 0) * 100 +
          seasonalBoost * 1_000_000_000 +
          (Number.isFinite(updatedMs) ? updatedMs : 0) -
          idx * 1000;

        const build: DivGamingCommunityBuild = {
          id: String(rec.id ?? `dg-live-build-${idx}`),
          title,
          author,
          role,
          specialization,
          primaryWeapon,
          secondaryWeapon,
          sidearm,
          mask: resolvedSlots.mask,
          chest: resolvedSlots.chest,
          holster: resolvedSlots.holster,
          backpack: resolvedSlots.backpack,
          gloves: resolvedSlots.gloves,
          kneepads: resolvedSlots.kneepads,
          skill1,
          skill2,
          gearSummary,
          keyItems,
          coreRed,
          coreBlue,
          coreYellow,
          notes: summary || `Reviewed seasonal build by ${author} on DivGaming.com.`,
          activities,
          votes,
          updatedAt: updatedAt || undefined,
          buildUrl,
          videoUrl,
        };

        return {
          metaScore,
          build,
        };
      })
    );

    const valid = enriched.filter(
      (x): x is { metaScore: number; build: DivGamingCommunityBuild } => x !== null
    );
    valid.sort((a, b) => b.metaScore - a.metaScore);

    return valid.map((entry, idx) => ({
      ...entry.build,
      rank: idx + 1,
    }));
  } catch {
    return [];
  }
}

// =========================================================================
// LIVE WEEKLY DIVISION 2 VENDOR FEED PARSER (weapons.json / gear.json / mods.json)
// =========================================================================

interface RubenVendorMeta {
  id: string;
  vendorName: string;
  location: string;
  currency: string;
  defaultPrice: string;
  order: number;
}

const VENDOR_META_LOOKUP: Record<string, RubenVendorMeta> = {
  'white house': {
    id: 'td2_vendor_white_house',
    vendorName: 'White House Vendor',
    location: 'Base of Operations — Main Entrance Lobby (D.C.)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 1,
  },
  countdown: {
    id: 'td2_vendor_countdown',
    vendorName: 'Countdown Requisition Vendor',
    location: 'White House South Lawn — Helipad Terminal (D.C.)',
    currency: 'Countdown Requisition',
    defaultPrice: 'CD Credits',
    order: 2,
  },
  clan: {
    id: 'td2_vendor_clan',
    vendorName: 'Clan Vendor',
    location: 'White House East Wing — Clan Quarters (D.C.)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 3,
  },
  haven: {
    id: 'td2_vendor_haven',
    vendorName: 'Haven Vendor (Marco)',
    location: 'Haven Settlement — Lower Manhattan (NYC)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 4,
  },
  benitez: {
    id: 'td2_vendor_benitez',
    vendorName: 'Roy Benitez (Haven)',
    location: 'Haven Settlement — Tactical Quartermaster (NYC)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 5,
  },
  'the bridge': {
    id: 'td2_vendor_the_bridge',
    vendorName: 'The Bridge Vendor',
    location: 'The Bridge Settlement — Brooklyn',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 6,
  },
  'the castle': {
    id: 'td2_vendor_castle',
    vendorName: 'The Castle Settlement Vendor',
    location: 'East Mall — Castle Settlement Courtyard (D.C.)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 7,
  },
  'the theater': {
    id: 'td2_vendor_theater',
    vendorName: 'The Theater Settlement Vendor',
    location: 'Downtown East — Theater Settlement (D.C.)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 8,
  },
  'the campus': {
    id: 'td2_vendor_campus',
    vendorName: 'The Campus Settlement Vendor',
    location: 'Downtown West — Campus Settlement (D.C.)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 9,
  },
  'dz east': {
    id: 'td2_vendor_dz_east',
    vendorName: 'DZ East Checkpoint Vendor',
    location: 'Dark Zone East — Main Gate Checkpoint (D.C.)',
    currency: 'DZ Resources',
    defaultPrice: 'DZ Resources',
    order: 10,
  },
  'dz south': {
    id: 'td2_vendor_dz_south',
    vendorName: 'DZ South Checkpoint Vendor',
    location: 'Dark Zone South — Main Gate Checkpoint (D.C.)',
    currency: 'DZ Resources',
    defaultPrice: 'DZ Resources',
    order: 11,
  },
  'dz west': {
    id: 'td2_vendor_dz_west',
    vendorName: 'DZ West Checkpoint Vendor',
    location: 'Dark Zone West — Main Gate Checkpoint (D.C.)',
    currency: 'DZ Resources',
    defaultPrice: 'DZ Resources',
    order: 12,
  },
  cassie: {
    id: 'td2_vendor_cassie_mendoza',
    vendorName: 'Cassie Mendoza (Gunrunner)',
    location: 'Secret Location — Find The Snitch in Washington, D.C. (56h Cycle)',
    currency: 'E-Credits',
    defaultPrice: 'E-Credits',
    order: 13,
  },
};

function stripVendorHtml(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<br\s*\/?>/gi, ' · ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s*·\s*·\s*/g, ' · ')
    .replace(/\s+/g, ' ')
    .replace(/^·\s*|\s*·$/g, '')
    .trim();
}

function mapRubenRarity(
  rawRarity: unknown,
  itemType: 'weapon' | 'gear' | 'mod'
): VendorEntry['items'][number]['rarity'] {
  if (itemType === 'mod') return 'Mod';
  const lower = String(rawRarity ?? '').toLowerCase();
  if (lower.includes('exotic')) return 'Exotic';
  if (lower.includes('named')) return 'Named';
  if (lower.includes('gs') || lower.includes('gear-set') || lower.includes('gearset')) {
    return 'Gear Set';
  }
  return 'High-End';
}

const RARITY_SORT_WEIGHT: Record<VendorEntry['items'][number]['rarity'], number> = {
  Exotic: 0,
  Named: 1,
  'Gear Set': 2,
  'High-End': 3,
  Mod: 4,
};

function resolveVendorMeta(rawVendor: string): RubenVendorMeta {
  const key = rawVendor.trim().toLowerCase();
  if (VENDOR_META_LOOKUP[key]) return VENDOR_META_LOOKUP[key];
  const slug = key.replace(/[^a-z0-9]+/g, '_') || 'vendor';
  return {
    id: `td2_vendor_${slug}`,
    vendorName: rawVendor.trim(),
    location: `${rawVendor.trim()} Vendor`,
    currency: key.includes('dz') ? 'DZ Resources' : 'E-Credits',
    defaultPrice: key.includes('dz') ? 'DZ Resources' : 'E-Credits',
    order: 50,
  };
}

function computeCurrentWeeklyResetLabel(): string {
  const now = new Date();
  const day = now.getUTCDay();
  const daysSinceTue = (day - 2 + 7) % 7;
  const candidate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysSinceTue, 8, 0, 0)
  );
  if (candidate.getTime() > now.getTime()) {
    candidate.setUTCDate(candidate.getUTCDate() - 7);
  }
  return candidate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }) + ' · 08:00 UTC';
}

function extractVendorUpdatedTimestamp(pageHtml?: string): string {
  if (pageHtml) {
    const metaMatch = pageHtml.match(
      /<meta[^>]+property=["']article:modified_time["'][^>]+content=["']([^"']+)["']/i
    );
    const iso = metaMatch?.[1]?.trim();
    if (iso) {
      const parsedMs = Date.parse(iso);
      if (Number.isFinite(parsedMs)) {
        const d = new Date(parsedMs);
        const datePart = d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        const timePart = d.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        return `${datePart} · ${timePart}`;
      }
    }

    const lastUpdatedMatch = pageHtml.match(/Last updated:\s*([^<\n]+)/i);
    if (lastUpdatedMatch?.[1]) {
      return lastUpdatedMatch[1].replace(/\s+/g, ' ').trim();
    }
  }
  return `Tue Reset (${computeCurrentWeeklyResetLabel()})`;
}

async function fetchLiveWeeklyVendors(): Promise<{
  vendors: VendorEntry[];
  updatedAtText: string;
}> {
  const [weaponsRes, gearRes, modsRes, pageRes] = await Promise.allSettled([
    fetchLiveText(RUBEN_VENDOR_ENDPOINTS.weapons),
    fetchLiveText(RUBEN_VENDOR_ENDPOINTS.gear),
    fetchLiveText(RUBEN_VENDOR_ENDPOINTS.mods),
    fetchLiveText(RUBEN_VENDOR_ENDPOINTS.page),
  ]);

  const parseArray = (res: PromiseSettledResult<string>): Record<string, unknown>[] => {
    if (res.status !== 'fulfilled') return [];
    try {
      const parsed = JSON.parse(res.value) as unknown;
      return Array.isArray(parsed)
        ? (parsed.filter((x) => x && typeof x === 'object') as Record<string, unknown>[])
        : [];
    } catch {
      return [];
    }
  };

  const weapons = parseArray(weaponsRes);
  const gear = parseArray(gearRes);
  const mods = parseArray(modsRes);
  const pageHtml = pageRes.status === 'fulfilled' ? pageRes.value : undefined;

  if (weapons.length === 0 && gear.length === 0 && mods.length === 0) {
    return { vendors: [], updatedAtText: 'Offline Weekly Catalog' };
  }

  const updatedAtText = extractVendorUpdatedTimestamp(pageHtml);

  const byVendor = new Map<string, { meta: RubenVendorMeta; entry: VendorEntry }>();
  const ensureVendor = (rawVendor: string): VendorEntry => {
    const meta = resolveVendorMeta(rawVendor);
    let bucket = byVendor.get(meta.id);
    if (!bucket) {
      bucket = {
        meta,
        entry: {
          id: meta.id,
          vendorName: meta.vendorName,
          location: meta.location,
          currency: meta.currency,
          items: [],
        },
      };
      byVendor.set(meta.id, bucket);
    }
    return bucket.entry;
  };

  // Parse Weapons
  for (const [idx, rec] of weapons.entries()) {
    const rawVendor = String(rec.vendor ?? '').trim();
    const name = stripVendorHtml(rec.name);
    if (!rawVendor || !name) continue;

    const entry = ensureVendor(rawVendor);
    const meta = resolveVendorMeta(rawVendor);
    const rarity = mapRubenRarity(rec.rarity, 'weapon');
    const attrs = [rec.attribute1, rec.attribute2, rec.attribute3]
      .map(stripVendorHtml)
      .filter(Boolean);
    const rpm = stripVendorHtml(rec.rpm);
    const mag = stripVendorHtml(rec.mag);
    const talent = stripVendorHtml(rec.talent);
    const metaTail = [rpm ? `${rpm} RPM` : '', mag ? `${mag} Mag` : ''].filter(Boolean);
    const rolls = [...attrs, ...metaTail].join(' · ') || 'Lv.40 Weekly Weapon Roll';

    entry.items.push({
      id: `live-w-${meta.id}-${idx}`,
      name,
      rarity,
      slot: 'Weapon',
      rolls,
      talent: talent || undefined,
      price: meta.defaultPrice,
      highlight: rarity === 'Exotic' || rarity === 'Named',
    });
  }

  // Parse Gear & Armor
  for (const [idx, rec] of gear.entries()) {
    const rawVendor = String(rec.vendor ?? '').trim();
    const name = stripVendorHtml(rec.name);
    if (!rawVendor || !name) continue;

    const entry = ensureVendor(rawVendor);
    const meta = resolveVendorMeta(rawVendor);
    const rarity = mapRubenRarity(rec.rarity, 'gear');
    const brand = stripVendorHtml(rec.brand);
    const slotName = stripVendorHtml(rec.slot);
    const core = stripVendorHtml(rec.core);
    const attrs = stripVendorHtml(rec.attributes);
    const talent = stripVendorHtml(rec.talents);
    const slotLabel = [slotName, brand && brand.toLowerCase() !== name.toLowerCase() ? brand : '']
      .filter(Boolean)
      .join(' · ') || 'Armor';
    const rolls = [core, attrs].filter(Boolean).join(' · ') || 'Lv.40 Weekly Gear Roll';

    entry.items.push({
      id: `live-g-${meta.id}-${idx}`,
      name,
      rarity,
      slot: slotLabel,
      rolls,
      talent: talent || undefined,
      price: meta.defaultPrice,
      highlight: rarity === 'Exotic' || rarity === 'Named' || rarity === 'Gear Set',
    });
  }

  // Parse Mods
  for (const [idx, rec] of mods.entries()) {
    const rawVendor = String(rec.vendor ?? '').trim();
    const name = stripVendorHtml(rec.name);
    if (!rawVendor || !name) continue;

    const entry = ensureVendor(rawVendor);
    const meta = resolveVendorMeta(rawVendor);
    const attrs = stripVendorHtml(rec.attributes);
    const modKind = String(rec.rarity ?? '')
      .replace(/^header-/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();

    entry.items.push({
      id: `live-m-${meta.id}-${idx}`,
      name,
      rarity: 'Mod',
      slot: modKind ? `${modKind} Mod` : 'Gear / Skill Mod',
      rolls: attrs || 'Lv.40 Mod Roll',
      price: meta.defaultPrice,
      highlight: false,
    });
  }

  // Sort items inside each vendor (Exotic -> Named -> Gear Set -> High-End -> Mod)
  const ordered = Array.from(byVendor.values())
    .sort((a, b) => a.meta.order - b.meta.order)
    .map((bucket) => ({
      ...bucket.entry,
      items: bucket.entry.items.sort(
        (a, b) => RARITY_SORT_WEIGHT[a.rarity] - RARITY_SORT_WEIGHT[b.rarity]
      ),
    }))
    .filter((v) => v.items.length > 0);

  // Append Danny Weaver (Textiles) cache catalog if not provided by the JSON feed
  const hasDanny = ordered.some((v) => v.vendorName.toLowerCase().includes('danny'));
  if (!hasDanny) {
    const bundledDanny = BUNDLED_WEEKLY_VENDORS.find((v) =>
      v.vendorName.toLowerCase().includes('danny')
    );
    if (bundledDanny) {
      ordered.push(bundledDanny);
    }
  }

  return {
    vendors: ordered,
    updatedAtText,
  };
}
