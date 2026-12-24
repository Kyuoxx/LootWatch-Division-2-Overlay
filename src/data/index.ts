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
    version: 'v1.0.5 — Floating Compare, Rarity Icons, 3D Weapon Renders & Live Dev Mode',
    date: '2026-12-24',
    highlights: [
      'Standalone Floating Compare Window: Clicking Compare in Item Details now opens a sleek, compact, always-on-top compare-window (380×580) beside the HUD instead of jarring or resizing the main overlay.',
      'Uniform Rarity-Tinted Icons (CSS mask-image): All flat brand, gear set, skill, specialization, talent, weapon-class, and armor-slot PNGs automatically take the exact rarity color — Exotic Orange, Gear Set Emerald, Named Amber, High-End Gold, or Prototype Purple (#C084FC).',
      'Verified Weapon Class & Armor Slot Icons: Every weapon and armor item now displays its authentic Division 2 class or slot silhouette (Assault Rifle, Marksman Rifle, SMG, LMG, Shotgun, Rifle, Pistol/Revolver, Mask, Chest, Holster, Backpack, Gloves, Kneepads). Never leaks talent or buff icons onto gear.',
      'Fixed Ampersand (&) Icon Matching: Items like Aces & Eights, Douglas & Harding, Richter & Kaiser GmbH, Close & Personal, Back & Forth, and Spray & Pray now match their proper custom emblems.',
      'Lazy-Loaded 3D Weapon Renders (0 Extra MB): Expanded Item Details now display lazy-loaded 3D model renders from The Division Wiki for weapons ONLY (armor/brands/sets keep clean flat icons) — zero extra installer bloat.',
      'Collapsible Search "All" Categories & Sort Controls: Segmented the All tab into clickable dropdown groups (Exotics, Named Weapons, High-End Weapons, Named Gear, Gear Sets, Brand Sets, Mods, Talents, Skills) with Sort: Default | A–Z at the top and auto-expand while searching.',
      'Nested Weapon-Class Subcategories: Inside High-End Weapons on the All tab, weapons are cleanly organized into collapsible dropdowns for Assault Rifles, Submachine Guns, Light Machine Guns, Rifles, Marksman Rifles, Shotguns, and Pistols & Sidearms.',
      '586 Verified Gear Stats: Integrated div2hub/game-data stats into itemDetailEnricher.ts (verifiedGearStats.ts) for accurate cores, minor/mod slots, fixed attributes/talents, and set bonuses.',
      'Wiki-Style Core Statistics & Compact Mods Pull-Out: Reworked Item Details into a clean divided stat grid with core-colored labels (red offensive / blue defensive / yellow utility), clickable full stat bar expansion, no bars on non-numeric rows, and an optional compact Mods selector sorted by stat added and core color.',
      'Map Pin Thumbnails & Click-to-Zoom: Added lightweight wiki thumbnail lookup (mapPinImages.ts, 75 matched collectibles/artifacts/trophies/hunters/bosses) shown in marker popups with a click-to-zoom lightbox preview.',
      'Walkthrough Hero Images & Step Screenshot Support: Added lazy-loaded boss, raid, incursion, and Secret Hunter hero renders (walkthroughHeroImages.ts, 21 matches) plus optional detail notes, image URLs, and captions on every walkthrough step across the main tab, pop-out guide, and mini pin window.',
      'Discord-Locked Developer Edit Mode (Supabase RLS): Added app_admins & unified content_overrides migration with strict Postgres Row Level Security so only authorized Discord accounts can publish live edits. Combined Map Pin Drag-Editor and all live Edit buttons (Maps, Items, Walkthroughs) into one single Developer Edit Mode toggle in Settings.',
      'Map Placement Audit: Audited all 4,867 D.C. & NYC pins — flagged 60 NYC out-of-bounds pins (mostly Coney Island DLC), 42 D.C. out-of-bounds pins (Pentagon/DARPA & northern Kenly), and 10 duplicate coordinates.',
      'Auto-Show What’s New: LootWatch now automatically opens What’s New on first install and after every version update so you never miss new features.',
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
