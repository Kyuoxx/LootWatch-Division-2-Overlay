import type { VendorEntry, VendorItem } from '../types/lootwatch';

export interface SecretVendorWindowState {
  isOpen: boolean;
  /** Formatted HH:MM:SS (or Xd HH:MM:SS) countdown until closing (if open) or opening (if closed) */
  countdownFormatted: string;
  /** Human-readable UTC window label */
  windowLabel: string;
  /** Next transition timestamp in ms */
  nextTransitionUtcMs: number;
  /** Current 56-hour cycle index for deterministic safe-house location rotation */
  cycleIndex: number;
  cassieLocation: string;
  dannyLocation: string;
  snitchTip: string;
  cassieItems: VendorItem[];
  dannyItems: VendorItem[];
  isLiveVendorFeed: boolean;
}

const HOUR_MS = 60 * 60 * 1000;
const OPEN_DURATION_MS = 24 * HOUR_MS; // 24 hours open
const CYCLE_DURATION_MS = 56 * HOUR_MS; // 24h open + 32h closed = 56h (3 cycles = 168h = 1 week)

// Canonical Division 2 Secret Vendor anchor: 2019-12-18T08:00:00.000Z (Wednesday 08:00 UTC)
// Exact 24h OPEN / 32h CLOSED (56h) cycle producing the 3 official weekly windows:
//   Window 1: Wed 08:00 UTC – Thu 08:00 UTC (Wed 3:00 AM EST – Thu 3:00 AM EST)
//   Window 2: Fri 16:00 UTC – Sat 16:00 UTC (Fri 11:00 AM EST – Sat 11:00 AM EST)
//   Window 3: Mon 00:00 UTC – Tue 00:00 UTC (Sun 7:00 PM EST – Mon 7:00 PM EST)
const ANCHOR_OPEN_UTC_MS = Date.UTC(2019, 11, 18, 8, 0, 0, 0);

const CASSIE_LOCATIONS_DC = [
  'Judiciary Square — Metro Garage South of 1040 Safe House',
  'East Mall — Underground Bunker NE of Solar Farm Control Point',
  'Downtown West — Alley Courtyard NW of The Shop Safe House',
  'West Potomac Park — Flooded Embankment East of Lincoln Memorial',
  'Foggy Bottom — Parking Deck North of Navy Plaza',
  'Constitution Hall — Side Passage West of Archive Safe House',
];

const DANNY_LOCATIONS_DC = [
  'Southwest — Loading Dock South of The Choke Safe House',
  'Federal Triangle — Courtyard Basement East of Jefferson Trade Center',
  'Downtown East — Subway Entrance West of The Final Epiphany Safe House',
  'West End — Garage Passage North of The Attic Safe House',
  'Judiciary Square — Service Tunnel NW of District Union Arena',
  'East Mall — Maintenance Room South of Castle Settlement',
];

const SNITCH_FIND_TIPS = [
  'Fast travel to 1040 Safe House (East Mall) → exit south alley to locate Jared Nash (The Snitch).',
  'Fast travel to Classified Assignment NE of White House → check the elevator lobby for The Snitch.',
  'Fast travel to Castle Settlement → check the underground parking garage ramp immediately north.',
];

const DEFAULT_CASSIE_STOCK: VendorItem[] = [
  {
    id: 'cassie-shield-splinterer',
    name: 'Shield Splinterer',
    rarity: 'Named',
    slot: 'Assault Rifle · F2000',
    rolls: '+15.0% AR Damage · +19.5% Health Damage · +9.5% DTTOC · Perfect Optimist',
    talent: 'Perfect Optimist',
    price: '6,950 E-Credits',
    highlight: true,
  },
  {
    id: 'cassie-hunter-killer',
    name: 'Hunter-Killer',
    rarity: 'Named',
    slot: 'Chest · Golan Gear Ltd.',
    rolls: '+165k Armor · +5.4% CHC · +11.2% CHD · Perfect Intimidate',
    talent: 'Perfect Intimidate',
    price: '6,820 E-Credits',
    highlight: true,
  },
  {
    id: 'cassie-white-death',
    name: 'The White Death',
    rarity: 'Named',
    slot: 'Marksman Rifle · M44',
    rolls: '+14.2% MMR Damage · +137% Headshot Damage · +8.5% DTA · Determined',
    talent: 'Determined',
    price: '6,740 E-Credits',
    highlight: true,
  },
  {
    id: 'cassie-contractors',
    name: "Contractor's Gloves",
    rarity: 'Named',
    slot: 'Gloves · Petrov Defense',
    rolls: '+14.4% Weapon Damage · +8.0% Damage to Armor · +11.4% CHD',
    price: '6,180 E-Credits',
    highlight: false,
  },
  {
    id: 'cassie-strikers-bp',
    name: "Striker's Backpack",
    rarity: 'Gear Set',
    slot: "Backpack · Striker's Battlegear",
    rolls: '+14.6% Weapon Damage · +11.8% Critical Hit Damage · Risk Management',
    talent: 'Risk Management',
    price: '5,940 E-Credits',
    highlight: false,
  },
];

const DEFAULT_DANNY_STOCK: VendorItem[] = [
  {
    id: 'danny-exotic-cache',
    name: 'Exotic Cache',
    rarity: 'Exotic',
    slot: 'Textiles Cache (1x Weekly)',
    rolls: 'Guaranteed Exotic Weapon or Armor piece + 1 Exotic Component',
    price: '350 Textiles',
    highlight: true,
  },
  {
    id: 'danny-named-cache',
    name: 'Named Item Cache',
    rarity: 'Named',
    slot: 'Textiles Cache (2x Weekly)',
    rolls: '2 Guaranteed Named Items (includes Dark Zone Exclusive pool)',
    price: '250 Textiles',
    highlight: true,
  },
  {
    id: 'danny-optimization-cache',
    name: 'Optimization Cache',
    rarity: 'High-End',
    slot: 'Material Cache (3x Weekly)',
    rolls: 'SHD Calibration, Field Recon Data & Faction Tactical Assessments',
    price: '200 Textiles',
    highlight: false,
  },
  {
    id: 'danny-conflict-cache',
    name: 'Legacy Season / Field Proficiency Cache',
    rarity: 'High-End',
    slot: 'Gear Cache (2x Weekly)',
    rolls: '2 High-End Lv.40 Drops + Blueprints & Seasonal Named Pool Chance',
    price: '150 Textiles',
    highlight: false,
  },
];

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatDurationMs(diffMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return `${days}d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Computes exact live Cassie Mendoza & Danny Weaver open/closed rotation state
 * (24h open / 32h closed repeating every 56h aligned to Tuesday 08:00 UTC weekly reset)
 * and merges live DivGaming vendor data when available.
 */
export function getSecretVendorsState(
  now: Date,
  vendors: VendorEntry[] = [],
  vendorUsedFallback = true
): SecretVendorWindowState {
  const nowMs = now.getTime();
  const elapsedSinceAnchor = nowMs - ANCHOR_OPEN_UTC_MS;
  const cycleIndex = Math.floor(elapsedSinceAnchor / CYCLE_DURATION_MS);
  const offsetInCycle =
    ((elapsedSinceAnchor % CYCLE_DURATION_MS) + CYCLE_DURATION_MS) % CYCLE_DURATION_MS;

  const isOpen = offsetInCycle < OPEN_DURATION_MS;
  const remainingMs = isOpen
    ? OPEN_DURATION_MS - offsetInCycle
    : CYCLE_DURATION_MS - offsetInCycle;
  const nextTransitionUtcMs = nowMs + remainingMs;

  const nextDate = new Date(nextTransitionUtcMs);
  const transitionLabel = nextDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const transitionHour = `${pad2(nextDate.getUTCHours())}:00 UTC`;

  const idx = ((cycleIndex % CASSIE_LOCATIONS_DC.length) + CASSIE_LOCATIONS_DC.length) %
    CASSIE_LOCATIONS_DC.length;

  const cassieEntry = vendors.find((v) =>
    v.vendorName.toLowerCase().includes('cassie')
  );
  const dannyEntry = vendors.find((v) =>
    v.vendorName.toLowerCase().includes('danny')
  );

  const useLiveCassie = !vendorUsedFallback && cassieEntry && cassieEntry.items.length > 0;
  const useLiveDanny = !vendorUsedFallback && dannyEntry && dannyEntry.items.length > 0;

  return {
    isOpen,
    countdownFormatted: formatDurationMs(remainingMs),
    windowLabel: isOpen
      ? `Closes ${transitionLabel} · ${transitionHour}`
      : `Opens ${transitionLabel} · ${transitionHour}`,
    nextTransitionUtcMs,
    cycleIndex,
    cassieLocation:
      useLiveCassie && cassieEntry.location
        ? cassieEntry.location
        : CASSIE_LOCATIONS_DC[idx],
    dannyLocation:
      useLiveDanny && dannyEntry.location
        ? dannyEntry.location
        : DANNY_LOCATIONS_DC[idx],
    snitchTip: SNITCH_FIND_TIPS[idx % SNITCH_FIND_TIPS.length],
    cassieItems: useLiveCassie ? cassieEntry.items : DEFAULT_CASSIE_STOCK,
    dannyItems: useLiveDanny ? dannyEntry.items : DEFAULT_DANNY_STOCK,
    isLiveVendorFeed: Boolean(useLiveCassie || useLiveDanny),
  };
}
