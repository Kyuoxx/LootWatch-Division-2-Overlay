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
    version: "v0.1.0-alpha.10 — Reliability, Watcher Guard & Warning Cleanup",
    date: '2026-12-31',
    highlights: [
      'Added a single-instance guard to lootwatch-watcher.exe so duplicate watchers can never run side by side after updates or restarts.',
      'Pruned dead DivGaming fallback URLs (401/404) to eliminate wasted startup requests.',
      'Cleared the last Rust compiler warnings — clean 0-error, 0-warning build.',
    ],
  },
  {
    version: "v0.1.0-alpha.9 — Faction Ambient Themes, Smooth Sliders, Flush Docks & Main Menu Fix",
    date: '2026-12-31',
    highlights: [
      'Flush Left & Mirrored Right Docks using real Windows work area (0px gap). Removed Bottom Taskbar and unused toggles.',
      'New defaults: 100% Opacity, 100% UI Scale, 670px Width (580px–820px range). Sidebar scales automatically with UI Scale; Walkthroughs shortened to Guides.',
      'Smooth side-by-side Opacity, UI Scale & Width sliders with zero drag stutter, plus Bottom Reset Ticker (Scroll/Static/Hide), Auto-AFK Timer (Off/3m/5m/10m), and Reset Visuals.',
      'Upgraded all 8 faction themes with dual-tone gradients, gradient swatches, and zero-FPS ambient backgrounds (Cleaners napalm flame & embers, Outcasts spores, Rogue scanline, Hunter mist, etc.) plus Default (Classic Clean).',
      'Custom Theme pullout now includes Accent + Base Gradient pickers and Named Saved Themes with hover delete confirmation. Live notifications now match your Custom Theme.',
      'Crisp white LOOTWATCH logo, removed dark boxes behind Settings headings, flattened nested Discord boxes, preserved true rarity colors, and moved Live Sync Diagnostics to Advanced.',
      'Fixed Main Menu detection so Discord cleanly shows "In Main Menu" instead of Free Roaming.',
    ],
  },
  {
    version: "v0.1.0-alpha.8 — Control Points, Bounties, True AFK, Auto-Open & Anchor Fix",
    date: '2026-12-31',
    highlights: [
      'Control Point tracking: now detects universal HUD phrases ("Defend the control point", "Friendly takeover in progress", "Supply room", etc.) plus Waterfront so DLC and D.C./NYC CPs always show on Discord.',
      'Bounty tracking: broadened objective phrase detection so bounties no longer fall back to Free Roaming.',
      'True AFK detection: replaced pixel-diff frame hash with Windows GetLastInputInfo (real keyboard & mouse idle time, 5 min threshold) — immune to rain, wind, fog, and camera sway.',
      'Auto-open on every Division 2 launch: bundled pure-Rust lootwatch-watcher.exe (zero WebView2, near-0 MB RAM) and pinned Windows Startup to it so LootWatch closes cleanly on game exit AND reopens every time.',
      'After Action Report now tracks Free Roaming minutes with a proportional bar (while keeping Free Roaming excluded from your profile Most Played badge).',
      'Overlay Position fix: fixed the hardcoded top-left lock in WindowEvent::Moved so Top-Left, Top-Center, Top-Right, Bottom-Left, Bottom-Center, and Bottom-Right stick permanently without snapping back.',
    ],
  },
  {
    version: "v0.1.0-alpha.7 — Fresh Records & Streaks Reset",
    date: '2026-12-31',
    highlights: [
      'Reset all Arcade records to 0W - 0L and cleared all co-op play streaks and targeted loot streaks for a clean Alpha slate.',
    ],
  },
  {
    version: "v0.1.0-alpha.6 — Overlay Position & Instant Settings Fix",
    date: '2026-12-31',
    highlights: [
      'Fixed Overlay Position snapping on Windows (now runs on the main thread using physical monitor coordinates so it works on every display & DPI scale).',
      'Instant UI response when clicking Overlay Position, Navigation Rail Side, Sidebar Size, and Notification Size.',
    ],
  },
  {
    version: "v0.1.0-alpha.5 — No Right-Click Menu, Overlay Positions, Sidebar Size & 3s Preview Delay",
    date: '2026-12-31',
    highlights: [
      'Disabled the browser right-click menu completely everywhere in LootWatch.',
      'Overlay Position: Snap the overlay cleanly to Top-Left, Top-Center, Top-Right, Bottom-Left, Bottom-Center, or Bottom-Right in Settings.',
      'Sidebar Size: Choose Compact (68px), Standard (80px), or Large (92px) for the navigation rail.',
      'Developer Mode 3s Delay Toggle: Test all 6 notification types (including After Action Report) 3 seconds later so you can close the overlay first.',
    ],
  },
  {
    version: "v0.1.0-alpha.4 — After Action Report & Clean Dev Previews",
    date: '2026-12-31',
    highlights: [
      'After Action Report: Renamed Session Recap and moved it into its own larger card that slides up from the bottom of the screen when you close The Division 2 — showing a full activity timesheet with duration bars, total playtime, and a clean closing line.',
      'Cleaner Settings: Moved all notification preview buttons into one tidy 2-column grid inside Developer Mode (with 10m Reset Warning and After Action Report added).',
    ],
  },
  {
    version: "v0.1.0-alpha.3 — Custom UI, Festive Toasts & Faster 15s Activity Tracking",
    date: '2026-12-31',
    highlights: [
      'New Bigger, Segmented Navigation Rail is now live for everyone and matches all faction, custom, and holiday themes.',
      'Faster Activity Tracking: Local Windows OCR now scans every 15 seconds (instead of 2 minutes) with zero extra database load.',
      'More UI Customization in Settings: Switch the Navigation Rail between Left & Right, resize all notifications (85% / 100% / 115%), and preview every notification live.',
      'Festive Holiday Notifications: LOOTWATCH Active, Friend Online, Joined Squad, 10m Reset, and Session Recap toasts now match your active holiday dual-tone glow.',
    ],
  },
  {
    version: "v0.1.0-alpha.2 — Friend Toast Fix & Theme-Matched Dev Rail",
    date: '2026-12-31',
    highlights: [
      'Fixed a bug where friends coming online showed "joined squad" and added to your streak even when playing solo.',
      'Removed the extra "Download Alpha" link from Settings → App Updates.',
      'Developer Mode preview: the bigger segmented side navigation bar and tab cards now match all faction and holiday themes.',
    ],
  },
  {
    version: "v0.1.0-alpha.1 — We're Back in Alpha!",
    date: '2026-12-31',
    highlights: [
      'Moving back to Pre-Alpha while we finish polishing features with the squad. Older v1.x releases stay archived on GitHub.',
      'Closes completely when The Division 2 closes, with a clean Session Recap showing your playtime and activities.',
      'Discord & Friends status shows your mode, difficulty, squad count (X/4), and AFK — including Central Park Guardians Hunt, Control Points, Strongholds, Missions, and Bounties.',
      'Most Played timesheets have been reset fresh so only real activities count (no menus, no AFK, no Free Roaming).',
      'Bigger LOOTWATCH Active banner, smoother pop-up notifications, 10-minute reset warnings, and live banner preview in Customize Profile.',
      'Preview of the bigger, segmented side navigation bar is tucked inside Developer Mode until ready for everyone.',
    ],
  },
];
