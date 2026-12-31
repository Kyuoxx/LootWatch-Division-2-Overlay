import { WEAPONS_EXOTICS_CATALOG } from './weaponsExotics';
import { GEAR_CATALOG } from './gearCatalog';
import { TALENTS_SKILLS_SPECS_CATALOG } from './talentsSkillsSpecs';
import { MODS_CATALOG, BUNDLED_WEEKLY_VENDORS } from './modsVendors';
import type {
  CatalogCategory,
  DivisionCatalogItem,
  ModAttributeColor,
  ProtoTrackCache,
  ProtoTrackMission,
} from '../types/lootwatch';

const STATIC_CATALOG_ITEMS: DivisionCatalogItem[] = [
  ...WEAPONS_EXOTICS_CATALOG,
  ...GEAR_CATALOG,
  ...MODS_CATALOG,
  ...TALENTS_SKILLS_SPECS_CATALOG,
];

export const FULL_DIVISION2_CATALOG: DivisionCatalogItem[] = [
  ...STATIC_CATALOG_ITEMS,
];

export { BUNDLED_WEEKLY_VENDORS };

function normalizeSearchText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

let catalogVersion = 0;
const catalogListeners = new Set<() => void>();
const staticCatalogIds = new Set(STATIC_CATALOG_ITEMS.map((i) => i.id.toLowerCase()));
const staticCatalogNames = new Set(STATIC_CATALOG_ITEMS.map((i) => normalizeSearchText(i.name)));

export function getStaticCatalogKeys(): { ids: Set<string>; names: Set<string> } {
  return { ids: staticCatalogIds, names: staticCatalogNames };
}

export function getCatalogVersion(): number {
  return catalogVersion;
}

export function subscribeCatalogUpdates(listener: () => void): () => void {
  catalogListeners.add(listener);
  return () => {
    catalogListeners.delete(listener);
  };
}

/**
 * Merges newly discovered live DivGaming Open Data items into FULL_DIVISION2_CATALOG
 * in place (preserving curated static items) and notifies subscribed UI views.
 */
export function mergeLiveCatalogItems(liveItems: DivisionCatalogItem[]): number {
  if (!Array.isArray(liveItems) || liveItems.length === 0) return 0;

  const existingIds = new Set(FULL_DIVISION2_CATALOG.map((i) => i.id.toLowerCase()));
  const existingNames = new Set(
    FULL_DIVISION2_CATALOG.map((i) => normalizeSearchText(i.name))
  );

  let added = 0;
  for (const item of liveItems) {
    const idKey = item.id.toLowerCase();
    const nameKey = normalizeSearchText(item.name);
    if (!nameKey || existingIds.has(idKey) || existingNames.has(nameKey)) continue;
    FULL_DIVISION2_CATALOG.push(item);
    existingIds.add(idKey);
    existingNames.add(nameKey);
    added += 1;
  }

  if (added > 0) {
    catalogVersion += 1;
    for (const listener of catalogListeners) {
      try {
        listener();
      } catch {
        // ignore subscriber errors
      }
    }
  }
  return added;
}

/**
 * Searches the full Division 2 catalog (693 items ported from LootWatch Android)
 * and strictly ranks exact searched items ABOVE matching talents.
 */
export function searchDivision2Catalog(
  query: string,
  category: 'all' | CatalogCategory,
  modColor: 'all' | ModAttributeColor
): DivisionCatalogItem[] {
  const qRaw = query.trim().toLowerCase();
  const qNorm = normalizeSearchText(query);

  const filtered = FULL_DIVISION2_CATALOG.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (modColor !== 'all' && item.modColor !== modColor) return false;
    if (!qNorm) return true;

    const nameNorm = normalizeSearchText(item.name);
    return (
      nameNorm.includes(qNorm) ||
      item.name.toLowerCase().includes(qRaw) ||
      item.subtype.toLowerCase().includes(qRaw) ||
      (item.talentName?.toLowerCase().includes(qRaw) ?? false) ||
      (item.perfectName?.toLowerCase().includes(qRaw) ?? false) ||
      (item.perfectItems?.some((p) => normalizeSearchText(p).includes(qNorm)) ?? false) ||
      item.description.toLowerCase().includes(qRaw) ||
      item.obtainGuide.toLowerCase().includes(qRaw) ||
      item.tags.some((t) => t.toLowerCase().includes(qRaw))
    );
  });

  if (!qNorm) {
    return [...filtered].sort((a, b) => {
      const aTalent = a.category === 'talent' ? 1 : 0;
      const bTalent = b.category === 'talent' ? 1 : 0;
      return aTalent - bTalent;
    });
  }

  const scoreItem = (item: DivisionCatalogItem): number => {
    const name = normalizeSearchText(item.name);
    const isTalent = item.category === 'talent';
    let score = 0;

    if (name === qNorm) score += 1000;
    else if (name.startsWith(qNorm)) score += 600;
    else if (name.includes(qNorm)) score += 350;
    else if (item.talentName && normalizeSearchText(item.talentName).includes(qNorm)) score += 180;
    else if (item.perfectName && normalizeSearchText(item.perfectName).includes(qNorm)) score += 170;
    else if (item.tags.some((t) => t.toLowerCase() === qRaw)) score += 160;
    else score += 60;

    // Exact searched items always rank ABOVE matching talents
    if (!isTalent) {
      score += 500;
    }

    return score;
  };

  return [...filtered].sort((a, b) => scoreItem(b) - scoreItem(a));
}

export function findCatalogItemByNameOrId(
  itemId?: string,
  itemName?: string
): DivisionCatalogItem | undefined {
  if (itemId) {
    const byId = FULL_DIVISION2_CATALOG.find(
      (i) => i.id.toLowerCase() === itemId.toLowerCase()
    );
    if (byId) return byId;
  }
  if (itemName) {
    const target = normalizeSearchText(itemName);
    return FULL_DIVISION2_CATALOG.find(
      (i) => normalizeSearchText(i.name) === target
    );
  }
  return undefined;
}

const TARGET_LOOT_ALIAS_MAP: Record<string, string> = {
  'walker harris': 'Walker, Harris & Co.',
  'ceska': 'Ceska Vyroba s.r.o.',
  'grupo sombra': 'Grupo Sombra S.A.',
  'grupo': 'Grupo Sombra S.A.',
  'hana u': 'Hana-U Corporation',
  'empress': 'Empress International',
  'fenris': 'Fenris Group AB',
  'sokolov': 'Sokolov Concern',
  'badger tuff': 'Badger Tuff',
  'overlord': 'Overlord Armaments',
  'petrov': 'Petrov Defense Group',
  'providence': 'Providence Defense',
  'airaldi': 'Airaldi Holdings',
  'alps': 'Alps Summit Armament',
  'china light': 'China Light Industries',
  'douglas harding': 'Douglas & Harding',
  'gila': 'Gila Guard',
  'golan': 'Golan Gear Ltd',
  'murakami': 'Murakami Industries',
  'richter kaiser': 'Richter & Kaiser GmbH',
  'wyvern': 'Wyvern Wear',
  'yaahl': 'Yaahl Gear',
  'belstone': 'Belstone Armory',
  'brazos': 'Brazos de Arcabuz',
  'electrique': 'Electrique',
  'habsburg': 'Habsburg Guard',
  'lengmo': 'Lengmo',
  'palisade': 'Palisade Steelworks',
  'zwiadowka': 'Zwiadowka Sp. z o.o.',
  'shiny monkey': 'Shiny Monkey Gear',
  'uzina': 'Uzina Getica',
  'striker': "Striker's Battlegear",
  'strikers': "Striker's Battlegear",
  'heartbreaker': 'Heartbreaker',
  'hunters fury': "Hunter's Fury",
  'negotiators dilemma': "Negotiator's Dilemma",
  'true patriot': 'True Patriot',
  'ongoing directive': 'Ongoing Directive',
  'eclipse protocol': 'Eclipse Protocol',
  'future initiative': 'Future Initiative',
  'foundry bulwark': 'Foundry Bulwark',
  'hard wired': 'Hard Wired',
  'aces eights': 'Aces & Eights',
  'tip of the spear': 'Tip of the Spear',
  'rigger': 'Rigger',
  'umbra initiative': 'Umbra Initiative',
  'hotshot': 'Hotshot',
  'cavalier': 'Cavalier',
  'ortiz exuro': 'Ortiz: Exuro',
  'aegis': 'Aegis',
  'breaking point': 'Breaking Point',
  'virtuoso': 'Virtuoso',
  'refactor': 'Refactor',
  'system corruption': 'System Corruption',
};

function inferRarityFromCategory(
  category: CatalogCategory
): DivisionCatalogItem['rarity'] {
  switch (category) {
    case 'exotic':
      return 'Exotic';
    case 'named_gear':
      return 'Named';
    case 'gear_set':
      return 'Gear Set';
    case 'gear_mod':
      return 'Gear Mod';
    case 'weapon_mod':
      return 'Weapon Mod';
    case 'skill_mod':
      return 'Skill Mod';
    case 'talent':
      return 'Talent';
    case 'cache':
      return 'Prototype Cache';
    default:
      return 'High-End';
  }
}

function findBestTargetLootCatalogMatch(
  targetLoot: string
): DivisionCatalogItem | undefined {
  const norm = normalizeSearchText(targetLoot);
  if (!norm) return undefined;

  const exact = findCatalogItemByNameOrId(undefined, targetLoot);
  if (exact) return exact;

  const alias = TARGET_LOOT_ALIAS_MAP[norm];
  if (alias) {
    const byAlias = findCatalogItemByNameOrId(undefined, alias);
    if (byAlias) return byAlias;
  }

  // Match prefix/containment on brand sets, gear sets, exotics, and named items
  const armorOrSpecial = FULL_DIVISION2_CATALOG.filter(
    (item) =>
      item.category === 'gear_set' ||
      item.category === 'brand' ||
      item.category === 'exotic' ||
      item.category === 'named_gear'
  );
  const byPartial = armorOrSpecial.find((item) => {
    const itemNorm = normalizeSearchText(item.name);
    return itemNorm.startsWith(norm) || norm.startsWith(itemNorm);
  });
  if (byPartial) return byPartial;

  // Match generic weapon class (e.g. "Assault Rifles" -> representative AR if singularized)
  const singular = norm.replace(/s$/, '');
  const bySubtype = FULL_DIVISION2_CATALOG.find((item) => {
    if (item.category !== 'weapon') return false;
    const subNorm = normalizeSearchText(item.subtype);
    return subNorm === norm || subNorm === singular;
  });
  if (bySubtype) return bySubtype;

  return undefined;
}

export function resolveCatalogItemForTargetLoot(
  mission: ProtoTrackMission
): DivisionCatalogItem {
  const cleanLastSeen = (mission.lastSeen || 'Current Rotation').replace(
    /^last\s*seen\s*:?\s*/i,
    ''
  );
  const missionLine = `Escalation Targeted Loot: ${mission.missionName} (${mission.faction}) · ${mission.difficulty}`;
  const rotationLine = `Last Seen: ${cleanLastSeen}`;
  const matched = findBestTargetLootCatalogMatch(mission.targetLoot);

  if (matched) {
    // If matched a specific gun for a generic class like "Assault Rifles", clarify title/subtype cleanly
    const isGenericWeaponClass =
      matched.category === 'weapon' &&
      normalizeSearchText(matched.name) !== normalizeSearchText(mission.targetLoot);

    if (!isGenericWeaponClass) {
      return {
        ...matched,
        iconUrl: mission.iconUrl || matched.iconUrl,
        obtainGuide: `${missionLine} · ${rotationLine}. ${matched.obtainGuide}`,
        dropLocations: [
          `${mission.missionName} — Escalation Targeted Loot (${cleanLastSeen})`,
          ...matched.dropLocations.filter(
            (loc) => !loc.toLowerCase().includes(mission.missionName.toLowerCase())
          ),
        ],
      };
    }
  }

  const rarity = inferRarityFromCategory(mission.targetCategory);
  const category = mission.targetCategory;
  const isWeaponClass = category === 'weapon';
  const isArmorPool =
    category === 'brand' || category === 'gear_set' || category === 'named_gear';

  return {
    id: `escalation-${mission.id}`,
    name: mission.targetLoot,
    category,
    subtype: isWeaponClass
      ? mission.targetLoot.replace(/s$/, '')
      : isArmorPool
        ? 'Targeted Armor Pool'
        : 'Escalation Targeted Loot',
    slot: isWeaponClass ? 'Weapon' : isArmorPool ? 'All 6 Gear Slots' : 'Targeted Pool',
    rarity,
    modColor: mission.modColor,
    maxLv40Roll: isWeaponClass
      ? 'Weapon Damage +15% · Core + Minor Attributes'
      : isArmorPool
        ? 'Core Attribute Max Roll · High-End / Brand Pool'
        : 'Level 40 High-End Targeted Drop Pool',
    stats: [
      { label: 'Mission', value: mission.missionName },
      { label: 'Faction', value: mission.faction },
      { label: 'Difficulty', value: mission.difficulty },
      { label: 'Last Seen', value: cleanLastSeen },
    ],
    description: `${mission.targetLoot} is currently the active Escalation Targeted Loot drop inside ${mission.missionName} (${mission.faction}). Farming elites, named bosses, and mission completion rewards significantly boosts drops in this pool.`,
    obtainGuide: `${missionLine} · ${rotationLine}.`,
    dropLocations: [
      `${mission.missionName} (${mission.faction}) — Active Escalation Mission`,
      'The Summit (Personal Targeted Loot Selection)',
      'Countdown (Targeted Loot Selection)',
    ],
    iconUrl: mission.iconUrl,
    tags: [
      'escalation',
      'targeted-loot',
      mission.missionName.toLowerCase(),
      mission.faction.toLowerCase(),
    ],
  };
}

export function resolveCatalogItemForCache(
  cache: ProtoTrackCache
): DivisionCatalogItem {
  const cleanLastSeen = (cache.lastSeen || `${cache.resetCycle} Rotation`).replace(
    /^last\s*seen\s*:?\s*/i,
    ''
  );
  const matched = findCatalogItemByNameOrId(cache.id, cache.name);
  if (matched) {
    return {
      ...matched,
      iconUrl: cache.iconUrl || matched.iconUrl,
      description: cache.contents || matched.description,
      obtainGuide: `${cache.vendor} · ${cache.cost} · ${cache.resetCycle} Reset (${cleanLastSeen}).`,
      dropLocations: [
        `${cache.vendor} — ${cache.cost} (${cleanLastSeen})`,
        ...matched.dropLocations,
      ],
    };
  }

  return {
    id: `escalation-cache-${cache.id}`,
    name: cache.name,
    category: 'cache',
    subtype: `${cache.resetCycle} Requisition Cache`,
    slot: 'Cache / Vendor',
    rarity: 'Prototype Cache',
    maxLv40Roll: cache.cost,
    stats: [
      { label: 'Cost', value: cache.cost },
      { label: 'Vendor', value: cache.vendor },
      { label: 'Reset Cycle', value: cache.resetCycle },
      { label: 'Last Seen', value: cleanLastSeen },
    ],
    description:
      cache.contents ||
      'Escalation Requisition Cache available from the active vendor rotation.',
    obtainGuide: `Purchased from ${cache.vendor} for ${cache.cost} (${cache.resetCycle} rotation · Last Seen: ${cleanLastSeen}).`,
    dropLocations: [
      `${cache.vendor} (${cache.cost})`,
      `Escalation Requisition Pool · ${cache.resetCycle} Reset`,
    ],
    iconUrl: cache.iconUrl,
    tags: ['cache', 'escalation', cache.resetCycle.toLowerCase()],
  };
}

export const FAVORITE_ACTIVITY_OPTIONS = [
  'Open World',
  'Countdown',
  'Dark Zone',
  'Incursion / Raid',
  'Legendary',
  'Conflict / PvP',
  'Escalation Missions',
  'The Summit (Floor 100)',
];

export const CHANGELOG_RELEASES = [
  {
    version: 'v1.2.1 — Stay Alive in System Tray (Always Catches Every Game Launch)',
    date: '2026-12-31',
    highlights: [
      'Permanent Game-Launch Fix: Changed default "When The Division 2 Closes" behavior to hide silently to the system tray (just like RivaTuner/Discord) instead of quitting the app.',
      'Existing installs automatically migrate once (settings v4) so LootWatch always catches your 2nd, 3rd, and every future Division 2 launch of the day without rebooting or reopening manually.',
      'Session Recap toast still fires smoothly every time Division 2 closes.',
    ],
  },
  {
    version: 'v1.2.0 — Session Recap, Reset Warnings, Bigger Banner, Free Roaming & Security Hardening',
    date: '2026-12-31',
    highlights: [
      'End-of-Session Recap Toast: When closing The Division 2, shows a clean 9-second recap toast with total playtime, real modes played, and a crisp closing line ("Session complete.", "Logged for today.", "Long session logged.", or "Endgame run logged.").',
      'Smart 10-Minute Reset Warnings: Automatic bottom-left theme-matched toast 10 minutes before Daily Reset and Weekly Vendor / Incursion Cache Reset.',
      'Bigger LOOTWATCH Active Banner & Smoother Toasts: Enlarged LOOTWATCH Active to 420×78 with theme glow shadow and upgraded all toast slide/fade animations.',
      'Free Roaming, Live Profile Preview & Zero Warnings: Renamed "In Open World" to "Free Roaming", added a live banner preview in Customize Profile, paused OCR while alt-tabbed (eliminating the last Rust warning), added per-tab Error Boundaries, and revoked anonymous execute access on admin_set_profile_app_tag in Supabase.',
    ],
  },
  {
    version: 'v1.1.7 — Difficulty, Squad Count (X/4), Central Park Guardians Hunt & Activity Lookup',
    date: '2026-12-31',
    highlights: [
      'Clean Line 1 on Discord & Friends: Displays segmented mode and difficulty together on Line 1 (e.g. In Open World • Heroic, Guardians Hunt • Normal, Control Point • Legendary, Bounty • Challenging).',
      'Live Line 2 Squad Count: Shows Solo or In Squad (2/4) – (4/4) on Discord by counting distinct accepted friends visible on screen (plus group HUD fallback), with 2-scan confirmation.',
      'Built-In Activity Lookup & Central Park DLC: Maps Strongholds, Missions, Control Points (including Echoes of Central Park DLC), Guardians Hunt, and Bounties to clean activity types without displaying raw target names.',
      'Smarter Most Played Tracking: Pauses immediately while AFK or in menus, groups playtime by base mode, and excludes Open World so real activities win your Most Played badge.',
    ],
  },
  {
    version: 'v1.1.6 — Mode-Only Activity Tracking, Live AFK & Auto-Cleanup',
    date: '2026-12-31',
    highlights: [
      'Real Modes Only (Works on Any Custom HUD): Local Windows OCR now scans full-frame text for major modes (Escalation, Incursion, Raid, Dark Zone, Countdown, The Summit, Descent, Conflict, Open World) with strict multi-word matching and 2-scan confirmation.',
      'Freezes During Menus & Live AFK: Opening Inventory, Map, or Projects keeps showing what you are actually playing instead of "In Menus". Shows live AFK after 5+ min unchanged screen without logging it to Recent Activities.',
      'Auto-Cleanup of Recent Activities: Automatically removes old leftover menu, AFK, "In Game", and "Playing The Division 2" spam entries on startup.',
      'Wake/Reconnect Sync & Deduped Friend Toasts: Automatically re-syncs presence and friends after sleep or network reconnect, and prevents duplicate or dropped friend-online toasts.',
    ],
  },
  {
    version: 'v1.1.5 — Local Windows OCR Activity Detection (Zero API Limits)',
    date: '2026-12-31',
    highlights: [
      '100% Local Windows OCR: Replaced the Gemini Edge Function presence scanner with built-in Windows 10/11 OCR running locally in Rust. Zero API keys, zero outside cost, zero rate limits, and zero screenshots leaving your PC.',
      'Smart AFK & Mode Detection: Automatically detects Main Menu, Inventory, Map, Projects, Matchmaking, Dark Zone (East/South/West), The Summit, Countdown, Descent, Raids, Incursions, Conflict PvP, Free Roam regions, and AFK (5+ min unchanged screen).',
      'Clean Background Tray Startup: Keeps the overlay silently hidden in the system tray ready for F9 when Division 2 launches, and reliably triggers the LOOTWATCH Active banner once per game session.',
    ],
  },
  {
    version: 'v1.1.4 — Live Presence, Auto Activity Scanner, Toasts & Startup Fix',
    date: '2026-12-31',
    highlights: [
      'Live Supabase Realtime & Heartbeat: Enabled Realtime on profiles, friendships, shared builds, wishlist, and builds. Added a 2-minute presence heartbeat and 45s friends refresh so online friends never flip to Offline mid-session.',
      'Automatic Activity Scanner: Automatically scans in-game status 15s after Division 2 launches and every 2 minutes to update Discord Rich Presence, friend status, and activity minutes.',
      'Reliable Notifications: Friend Online / Joined Squad toasts now trigger reliably once per session when a friend launches Division 2, and the LOOTWATCH Active banner always appears once the game window is live.',
      'Rock-Solid Startup & Updates: NSIS installer now cleans up legacy dead VBS watcher keys and re-pins Windows Startup to the exact installed exe on every update.',
    ],
  },
  {
    version: 'v1.1.3 — Native Toasts, Official Icons, 10x Maps & Friends Polish',
    date: '2026-12-29',
    highlights: [
      'Official Division 2 Icons: Added official PNG icons for Firewall, Česká Výroba, Walker Harris, Edelweiss GPz, Core Strength, and Ortiz: Reficere, and mapped all skill variants, specializations, and targeted loot pools to real PNGs.',
      'Native In-Game Notifications: Smooth slide-down LOOTWATCH Active banner (triggers when actually in-game) and transparent bottom-left Friend Online / Joined Squad toasts (up to 6 stacked, independent dismiss timers, day-streak flame).',
      'Clean Settings & 10x Maps: Grouped Settings into clear categories (Updates, Overlay & Controls, Discord, Customization, Advanced), added Ubisoft Connect lock/edit toggle & Sign Out confirmation, boosted Maps zoom to 10x with an Icon Size slider.',
      'Friends, Profile & Expanded Windows: Streamlined profile customization, added co-op play streaks and builds exchanged delete button, styled 8-bit Arcade button, synced Dec 25 weapon stats, and unified expanded window headers to plain #0A0C12.',
    ],
  },
  {
    version: 'v1.1.2 — Spearfall Visuals, Sharper Loot Scanner & Clean Discord Status',
    date: '2026-12-26',
    highlights: [
      'Spearfall Winter & SHD Banner Styling: Upgraded the Year 8 Season 4 · Spearfall Season Track banner with an icy winter frost & White Tusk look, and styled Daily Targeted Loot with a sharp SHD Orange ember accent.',
      'Sharper Daily Targeted Loot Capture: Increased silent game screenshot capture resolution to 1920px so floating district loot icons stay crisp and easy for the scanner to read.',
      'Cleaner Discord Rich Presence: Removed the redundant "Playing The Division 2" and "Using LootWatch Overlay" lines — Discord now shows just the clean game title and session timer (or real detected activity/menu/AFK).',
      'New "Scan Status" Button in Settings: One-click free-tier status detection right inside Live Activity to update Discord with your real in-game menu, map, mission, or Dark Zone.',
    ],
  },
  {
    version: 'v1.1.1 — Daily Targeted Loot Capture, Flame Streaks & Smoother Overlay',
    date: '2026-12-26',
    highlights: [
      'Community Daily Targeted Loot & Growing Flame Streaks: Washington D.C. (+ Dark Zones) leads the new Daily Targeted Loot section with a daily reset notification (12:00 AM PST / 08:00 UTC), "Uploaded by <Name>" tagline, and a flame streak badge that grows bigger and brighter the more consecutive days you upload first. Quick swap pills let you view or upload Central Park, New York City, and Brooklyn.',
      'One-Click Silent Game Screenshot Capture: Click "Capture & Auto-Log Map" inside the uploader to silently grab The Division 2 window with zero monitor picker or browser dialog, preview the map, and review/adjust any zone before publishing.',
      'Cleaner Collapsible Happening Now Layout: Escalation Targeted Loot is now a collapsible pullout with Caches & Schematics tucked neatly inside its own sub-list, and Daily Targeted Loot right underneath.',
      'Faster Startup & Instant Search Tab: Lazy-loaded Walkthroughs, collapsed secondary Search category groups by default (cutting initial mount from ~1,500+ rows to ~30 rows), and restored WebView2 hardware compositing to fix grey/blank screens.',
      'Working Auto-Launch Toggle & Taskbar Fix: Reconnected the "Auto-Launch When The Division 2 Starts" switch cleanly to Windows Startup (--wait-for-game, zero VBS scripts), fixed minimized/taskbar resize locking, and replaced choppy window-shrinking animations with a clean 120ms opacity fade.',
      'Unified Side-Panel Chrome: Walkthrough Guide, Build Breakdown, and Item Details now share the exact same crisp header bar, and Exotic walkthroughs properly display "Exotic Guide".',
    ],
  },
  {
    version: 'v1.1.0 — Season Track, Exotic Guides, Zone Focus Maps & Defender-Clean Startup',
    date: '2026-12-25',
    highlights: [
      'Year 8 Season 4 (Spearfall) Season Track & Live Roadmap: New clickable banner at the top of Happening Now showing active events (3× SHD XP Boost, Polar Light Event, Holiday Projects), live countdowns, and Season End date. Click to expand the full timeline of Ongoing, Upcoming, and Title Update milestones.',
      'New Exotics Walkthroughs Tab: Added a dedicated Exotics tab inside Walkthroughs with 13 complete step-by-step quest, project, expedition, Summit, Descent, Raid, Incursion, and Legendary guides (Nemesis, Chatterbox, Liberty, Dodge City, Ridgeway’s Pride, Diamondback, Capacitor, Regulus, Bighorn, Ouroboros, Eagle Bearer, Ravenous, and Vindicator).',
      'Zone Focus & Centered Labels on Maps: Added an All Zones dropdown to filter, highlight, and smoothly zoom straight onto any D.C. or NYC zone so you can clear collectibles zone by zone. Zone name pills now sit on their true polygon centers and scale cleanly without overlapping.',
      'Organized Misc / Off-Map Pullout List: Cleaned up raw markdown formatting and grouped off-map collectibles into collapsible area/mission lists (Manning National Zoo, Camp White Oak, Pentagon & DARPA Labs, Kenly College, Potomac Event Center, Detention Center, Dark Zone Edge, and more) with done/total counters.',
      'Cleaner Map Toolbar: Removed the non-working Wider button and confusing Reset button so the map controls stay crisp and focused.',
      'Accurate Discord & AFK Status: Removed the stale hardcoded "Washington D.C." fallback so Discord status honestly shows Playing The Division 2, In Main Menu, or concise AFK status (AFK • Main Menu / AFK • In Game / AFK • <map>) without "Away From Keyboard" clutter.',
      'Defender-Clean Auto-Launch (--wait-for-game): Start with Windows now launches LootWatch silently into the system tray and automatically opens the overlay when The Division 2 starts — zero VBS scripts, zero hidden PowerShell, zero Windows Defender false positives during updates.',
    ],
  },
  {
    version: 'v1.0.6 — Aligned Maps, Zone Borders, Festive Logo & Cleaner Friends',
    date: '2026-12-25',
    highlights: [
      'Exact D.C. & NYC Interactive Maps: Refreshed both tactical maps with official high-clarity Web Mercator tiles from division2map.com so every landmark, Control Point, Safe House, Hunter, and Dark Zone lines up accurately on its exact street.',
      'Crisp District & Dark Zone Borders: Added real vector zone boundary outlines, subtle Dark Zone orange shading, and centered district names underneath your blips at every zoom level.',
      'Organized Misc / Off-Map Pullout List: Collectibles outside the main city zones (Manning National Zoo, Camp White Oak, Pentagon & DARPA Labs, Kenly College, and border misc) are now tucked into a clean collapsible Misc / Off-Map list with search, check-off sync, and an optional Show on Map toggle.',
      'Smarter Map Pin Sizing & Colors: Pins now scale down cleanly when zoomed out with hundreds of markers active, reveal icons automatically as you zoom in or hover, draw selected/hovered markers on top, and use distinct tactical colors for every category.',
      'Holiday-Specific Logo Decorations: Turning on Festive Theme now decorates the LOOTWATCH logo with unique seasonal art for every holiday — twinkling string lights for Christmas, glowing pumpkins for Halloween, fireworks for 4th of July, hearts for Valentine’s Day, sparkles for New Year’s, autumn leaves for Thanksgiving, and SHD beacons for Div 2 Anniversary.',
      'Cleaner Friends List & New Shared Builds Tab: Moved build sharing and exchanged builds out of the Friends list into a dedicated Shared Builds tab at the bottom of the drawer, expanded profile borders around your name, and added a compact showcase when clicking a friend.',
      'Accurate In-Game Presence & Recent Activities: Live status and auto-logged Recent Activities now strictly reflect when The Division 2 is actually running (muted grey when offline or just browsing the app, green only when in game).',
      'Set-Bonus Search & Walkthrough Upgrades: Searching for brand or gear set perks (like Explosive Damage) now finds every matching set and item, Raids & Incursions are combined into one tab, and Secret Hunter guides include inline step screenshots with expandable zoom.',
      'Windows Defender & Installer Hygiene: Removed the legacy background VBScript/WMI watcher and installer script hooks to eliminate Windows Defender false-positive warnings while keeping zero-FPS-impact performance.',
    ],
  },
  {
    version: 'v1.0.5 — New LW Identity, 3D Weapon Views, Set Synergy & Community Builds',
    date: '2026-12-24',
    highlights: [
      'New LOOTWATCH Branding & Icon: Updated the header logo to the Scenesa font (without the old circle emblem) and refreshed the Windows EXE, taskbar, and tray icons with the new Division Orange LW monogram.',
      'True Rarity-Colored Icons & 3D Weapon Models: Weapons, armor, brands, gear sets, skills, and talents display authentic Division 2 icons matched automatically to their rarity color (including Prototype Purple). Opening any weapon in Item Details shows a crisp 3D preview at the top.',
      'Full Brand & Gear Set Breakdowns: Every Brand Set and Gear Set now lists its full 1–4 piece bonuses and talent descriptions, Best Weapons, Core Fit (with Crosshair, Shield, and Battery icons), and Meta Grade (S/A/B/C) popularity ratings for Brand Sets.',
      'Best Used With & Attribute Grading: Item Details now include a Best Used With synergy list above Recommended Builds, plus S+ to C grades on every rerollable attribute tailored to that item’s role.',
      'Community Builds First: Opening Builds now lands straight on the Community tab with Spec, Role, and Core filters plus 5 additional curated endgame meta builds. Clicking any build item opens its full details directly (no hover pop-ups).',
      'Cleaner Search & Weapon Dropdowns: The All tab is grouped into collapsible sections with Default and A–Z sorting, and High-End Weapons fold into sub-lists by weapon class (AR, SMG, LMG, Rifle, MMR, Shotgun, Sidearm).',
      'Side-by-Side Workspace & 1×2 Auto-Stack: Opened item details stay open until you close them, and opening a Walkthrough Guide, Build, and Weapon together automatically stacks Guide + Build into a compact 1×2 column so everything fits on screen.',
      'Auto-Overlap Compare Mode: Comparing two weapons automatically overlaps their stats right inside the same window for instant side-by-side readability.',
      'Full-Overlay Themes & Crisp Light Mode: Themes now tint the entire background, header, and surfaces (not just borders), with a reworked Light Mode, Compact Layout Density, and Reduce Animations toggles in Settings. Default opacity is now 100%.',
      'Top-Left Lock & Vertical-Only Resize: The overlay stays neatly pinned to the top-left corner of your screen with vertical-only resizing and maximize disabled so it never covers your game.',
      'Map Photos, Walkthrough Visuals & Stability: Added click-to-zoom preview images on key map markers, boss/raid/hunter visuals inside Walkthroughs, and fixed a major stability bug when switching between Maps, Walkthroughs, and Item Details.',
      'Automatic What’s New: This window now pops up automatically on first install and after every update so you always see what’s new.',
    ],
  },
  {
    version: 'v1.0.4 — Smooth Left Drawer, Pull-Out Arcade & Live Intel Rework',
    date: '2026-12-24',
    highlights: [
      'Locked the main overlay cleanly to the left edge of your primary monitor with curved right-hand corners (resizable width & height) and upgraded F9 show/retract to a smooth bezel-clipped wipe that never bleeds onto a second monitor or flashes black.',
      'Queue Arcade games now open in their own standalone pull-out window on the right side (pre-declared in Tauri to fix black pop-out windows) so you can browse LootWatch freely while playing with a friend.',
      'Segmented Walkthroughs by Encounter & Step with focused mini-overlay navigation (Prev/Next step & encounter arrows, Hunter landmarks/warnings, and check-off sync).',
      'Added a persistent Prototype toggle at the top of the Search tab to display Prototype ceiling rolls & stats across matching items and Item Details (stays on until you turn it off).',
      'Retooled the News tab to filter out third-party foreign spam, highlight real official build tags (e.g. TUY8S4.1), and add an Events & Deals filter.',
      'Integrated downscaled, color-corrected Division 2 item, brand, gear set, skill, specialization, and talent icons with automatic vector fallback.',
      'Fixed GitHub Releases auto-updater endpoint (Kyuoxx/LootWatch-Division-2-Overlay), pullout map cover scaling (no top/bottom bars), and debug CI workflow.',
    ],
  },
  {
    version: 'v1.0.3 — Mini Pin Window, Map Cloud Overrides & Auto-Activity',
    date: '2026-12-23',
    highlights: [
      'Added standalone always-on-top Mini Pin Window for pulling out interactive D.C./NYC maps and focused walkthrough notes.',
      'Added Supabase-synced map pin cloud overrides, locked Discord Client ID for Rich Presence, and automatic active map/activity detection.',
      'Added Tauri updater signing key integration and signed NSIS/MSI release builds.',
    ],
  },
  {
    version: 'v1.0.2 — Seasonal Themes & Steam Live News Proxy',
    date: '2026-12-22',
    highlights: [
      'Added calendar-aware seasonal holiday & Division 2 Anniversary overlay themes with subtle paused-when-hidden effects.',
      'Added Steam news & RSS proxy routes alongside DivGaming live feeds and Ruben Alamina weekly vendor sync.',
    ],
  },
  {
    version: 'v1.0.1 — Complete Android Parity Port',
    date: '2026-12-20',
    highlights: [
      'Ported full LootWatch Android Division 2 catalog: Exotics, Named Weapons & Gear, High-End Weapons, Gear Sets, Brand Sets, Talents, Specializations, SHD Skills, Gear/Weapon/Skill Mods, Prototype Caches, and Vendors (including Cassie Mendoza & Danny Weaver).',
      'Aligned Supabase tables & bidirectional JSON codecs with LootWatch Android (profiles, user_wishlist, user_builds, shared_builds, friendships, and arcade_records).',
    ],
  },
  {
    version: 'v1.0.0 — Windows Desktop Overlay',
    date: '2026-12-18',
    highlights: [
      'Lightweight frameless Tauri v2 HUD using GPU-free WebView2 compositing for zero FPS impact over The Division 2 (Borderless Windowed).',
      'Native Rust HTTP client (fetch_external_url via reqwest) bypassing WebView2 CORS for live ProtoTrack.gg, DivGaming, Ruben Alamina, and Steam feeds.',
      'Global Windows hotkeys: F9 (toggle visibility anywhere, rebindable) and Alt+K (Click-Through HUD Lock).',
    ],
  },
];
