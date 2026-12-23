import type {
  DivGamingCommunityBuild,
  WishlistRecord,
} from '../types/lootwatch';

export interface WishlistMatchedBuild {
  build: DivGamingCommunityBuild;
  matchedItems: string[];
}

/**
 * Curated Division 2 catalog meta loadouts paired alongside live DivGaming community builds
 * so wishlisted Exotics, Named items, Gear Sets, and Brand pieces always surface accurate builds.
 */
export const CATALOG_META_BUILDS: DivGamingCommunityBuild[] = [
  {
    id: 'cat-build-ouroboros-striker',
    title: "Ouroboros Striker's Incursion Shredder",
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Gunner',
    primaryWeapon: 'Ouroboros',
    secondaryWeapon: 'Lefty',
    sidearm: 'TDI "Kard" Custom',
    mask: "Coyote's Mask",
    chest: "Striker's Harness",
    holster: "Striker's Holster",
    backpack: "Striker's Backpack",
    gloves: "Striker's Gloves",
    kneepads: "Fox's Prayer",
    skill1: 'Crusader Shield',
    skill2: 'Reviver Hive',
    gearSummary:
      "4pc Striker's Battlegear · Coyote's Mask · Fox's Prayer · Ouroboros + Lefty",
    keyItems: ['Ouroboros', "Coyote's Mask", "Striker's Harness", "Fox's Prayer"],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Highest burst DPS setup for Paradise Lost, Raids, and Heroic Countdown. Stack with Lefty, shred bosses with Ouroboros.',
    activities: ['Incursion', 'Countdown', 'Raid'],
  },
  {
    id: 'cat-build-elmo-striker',
    title: "St. Elmo's Striker's All-Content AR",
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Gunner',
    primaryWeapon: "St. Elmo's Engine",
    secondaryWeapon: 'ACS-12 (Rock n Roll)',
    sidearm: 'Busy Little Bee',
    mask: "Coyote's Mask",
    chest: 'Česká Výroba Chest (Obliterate)',
    holster: "Striker's Holster",
    backpack: "Striker's Backpack",
    gloves: "Striker's Gloves",
    kneepads: "Striker's Kneepads",
    skill1: 'Crusader Shield',
    skill2: 'Reviver Hive',
    gearSummary:
      "4pc Striker's Battlegear · Coyote's Mask · Ceska Obliterate Chest · St. Elmo's Engine",
    keyItems: [
      "St. Elmo's Engine",
      "Coyote's Mask",
      "Striker's Backpack",
      'Česká Výroba',
    ],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Shock rounds lock down Chungas and Rogue Agents while Ceska Obliterate + Striker Backpack melt Heroic & Legendary targets.',
    activities: ['Escalation', 'Legendary', 'Countdown'],
  },
  {
    id: 'cat-build-hotshot-determined',
    title: 'Hotshot Determined One-Shot Marksman',
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Sharpshooter',
    primaryWeapon: 'The White Death (Determined)',
    secondaryWeapon: 'Mantis',
    sidearm: 'Prophet',
    mask: 'Hotshot Mask',
    chest: 'Chainkiller',
    holster: 'Hotshot Holster',
    backpack: 'The Gift (Vigilance)',
    gloves: 'Hotshot Gloves',
    kneepads: 'Hotshot Kneepads',
    skill1: 'Decoy',
    skill2: 'Reviver Hive',
    gearSummary:
      '4pc Hotshot · Chainkiller Chest · The Gift / Airaldi Vigilance · White Death',
    keyItems: ['Hotshot Mask', 'Chainkiller', 'The White Death', 'The Gift'],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Land one initial headshot to chain infinite guaranteed Determined headshots with instant auto-reloads and bonus armor.',
    activities: ['Escalation', 'Heroic', 'Open World'],
  },
  {
    id: 'cat-build-hunters-fury-scorpio',
    title: "Hunter's Fury Scorpio & Memento Solo Run-n-Gun",
    author: 'SHD Catalog Meta',
    role: 'Hybrid',
    specialization: 'Gunner',
    primaryWeapon: 'Scorpio',
    secondaryWeapon: 'Dark Winter',
    sidearm: 'Orbit',
    mask: "Hunter's Fury Mask",
    chest: 'Grupo Sombra Chest (Obliterate)',
    holster: "Hunter's Fury Holster",
    backpack: 'Memento',
    gloves: "Hunter's Fury Gloves",
    kneepads: "Hunter's Fury Kneepads",
    skill1: 'Crusader Shield',
    skill2: 'Banshee Pulse',
    gearSummary:
      "4pc Hunter's Fury · Memento Backpack · Grupo Obliterate Chest · Scorpio + Dark Winter",
    keyItems: ['Scorpio', 'Memento', "Hunter's Fury Mask", 'Dark Winter'],
    coreRed: 4,
    coreBlue: 2,
    coreYellow: 1,
    notes:
      'Disorient on kill + Scorpio status lock + Memento trophies make solo Heroic & Summit floors effortless.',
    activities: ['Summit', 'Heroic', 'Open World'],
  },
  {
    id: 'cat-build-heartbreaker-kingbreaker',
    title: 'Heartbreaker Flatline Bruiser Tank-DPS',
    author: 'SHD Catalog Meta',
    role: 'Hybrid',
    specialization: 'Technician',
    primaryWeapon: 'Kingbreaker',
    secondaryWeapon: 'ACS-12 (Linked Laser)',
    sidearm: 'TDI "Kard" Custom',
    mask: 'Catharsis',
    chest: 'Heartbreaker Chest',
    holster: 'Heartbreaker Holster',
    backpack: 'Memento',
    gloves: 'Heartbreaker Gloves',
    kneepads: 'Heartbreaker Kneepads',
    skill1: 'Crusader Shield',
    skill2: 'Artificer Hive',
    gearSummary:
      '4pc Heartbreaker · Catharsis or Coyote · Memento · Kingbreaker + Technician Laser',
    keyItems: ['Kingbreaker', 'Catharsis', 'Heartbreaker Chest', 'Memento'],
    coreRed: 3,
    coreBlue: 3,
    coreYellow: 1,
    notes:
      'Linked Laser Pointer auto-pulses targets for massive bonus armor and amplified weapon damage stacks.',
    activities: ['Countdown', 'Heroic', 'Legendary'],
  },
  {
    id: 'cat-build-refactor-capacitor',
    title: 'Legendary Refactor Capacitor Skill-Leech',
    author: 'SHD Catalog Meta',
    role: 'Skill',
    specialization: 'Technician',
    primaryWeapon: 'Capacitor',
    secondaryWeapon: 'Harmony',
    sidearm: 'TDI "Kard" Custom',
    mask: 'Refactor Mask',
    chest: 'Empress International Chest (Kinetic Momentum)',
    holster: 'Waveform',
    backpack: 'Refactor Backpack',
    gloves: 'Refactor Gloves',
    kneepads: 'Refactor Kneepads',
    skill1: 'Assault Turret',
    skill2: 'Striker Drone',
    gearSummary:
      '4pc Refactor · Waveform Holster · Empress Kinetic Momentum · Capacitor',
    keyItems: ['Capacitor', 'Waveform', 'Refactor Mask', 'Empress International'],
    coreRed: 0,
    coreBlue: 1,
    coreYellow: 6,
    notes:
      'Skill damage converts directly into squad-wide armor repair while Capacitor hits 60% extra skill damage.',
    activities: ['Legendary', 'Escalation', 'Incursion'],
  },
  {
    id: 'cat-build-eclipse-vile',
    title: 'Eclipse Protocol Vile Firestarter Crowd-Control',
    author: 'SHD Catalog Meta',
    role: 'Skill',
    specialization: 'Firewall',
    primaryWeapon: 'Scorpio',
    secondaryWeapon: 'Everlasting Gaze',
    sidearm: 'TDI "Kard" Custom',
    mask: 'Vile',
    chest: 'Eclipse Protocol Chest',
    holster: 'Eclipse Protocol Holster',
    backpack: 'Eclipse Protocol Backpack',
    gloves: 'Eclipse Protocol Gloves',
    kneepads: 'Electrique Kneepads',
    skill1: 'Firestarter Chem Launcher',
    skill2: 'Riot Foam Chem Launcher',
    gearSummary:
      '4pc Eclipse Protocol · Vile Mask · Electrique / Golan · Scorpio + Everlasting Gaze',
    keyItems: ['Vile', 'Eclipse Protocol Chest', 'Scorpio', 'Everlasting Gaze'],
    coreRed: 0,
    coreBlue: 0,
    coreYellow: 6,
    notes:
      'Clears entire spawn doors on Heroic and locks down Hunters & Chunga waves with spreading burn and foam.',
    activities: ['Escalation', 'Heroic', 'Speedrun'],
  },
  {
    id: 'cat-build-pestilence-lengmo',
    title: 'Pestilence Lengmo LMG Plague Shredder',
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Gunner',
    primaryWeapon: 'Pestilence',
    secondaryWeapon: 'GR9 (Steady Handed)',
    sidearm: 'Busy Little Bee',
    mask: 'Lengmo Mask',
    chest: 'The Sacrifice (Perfect Glass Cannon)',
    holster: 'Lengmo Holster',
    backpack: 'Backbone (Lengmo)',
    gloves: "Contractor's Gloves",
    kneepads: "Fox's Prayer",
    skill1: 'Decoy',
    skill2: 'Reviver Hive',
    gearSummary:
      "3pc Lengmo (Backbone) · Contractor's Gloves · Fox's Prayer · The Sacrifice · Pestilence",
    keyItems: ['Pestilence', "Contractor's Gloves", 'Backbone', 'The Sacrifice'],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Pushes Pestilence Plague of the Outcasts ticks above 1.6M+ per second across entire rooms.',
    activities: ['Heroic', 'Escalation', 'Legendary'],
  },
  {
    id: 'cat-build-regulus-headhunter',
    title: 'Regulus Headhunter Raid & Speedrun One-Tap',
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Sharpshooter',
    primaryWeapon: 'Eagle Bearer',
    secondaryWeapon: 'The White Death',
    sidearm: 'Regulus',
    mask: 'Punch Drunk',
    chest: 'Chainkiller',
    holster: "Dodge City Gunslinger's Holster",
    backpack: 'The Gift (Vigilance)',
    gloves: "Contractor's Gloves",
    kneepads: "Fox's Prayer",
    skill1: 'Bulwark Shield',
    skill2: 'Achilles Pulse',
    gearSummary:
      "Punch Drunk · Chainkiller · Dodge City Holster · The Gift · Contractor's + Fox's · Regulus",
    keyItems: [
      'Regulus',
      "Dodge City Gunslinger's Holster",
      'Punch Drunk',
      'Eagle Bearer',
    ],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Explosive headshot AoE wipes raid spawn doors and Legendary heavies in a single trigger pull.',
    activities: ['Raid', 'Speedrun', 'Legendary'],
  },
  {
    id: 'cat-build-future-initiative-healer',
    title: 'Future Initiative BTSU Raid & Incursion Healer',
    author: 'SHD Catalog Meta',
    role: 'Healer',
    specialization: 'Survivalist',
    primaryWeapon: 'Scorpio',
    secondaryWeapon: 'Lefty',
    sidearm: 'Busy Little Bee',
    mask: 'Future Initiative Mask',
    chest: 'Future Initiative Chest',
    holster: 'Future Initiative Holster',
    backpack: 'The Setup (Perfectly Opportunistic)',
    gloves: 'BTSU Datagloves',
    kneepads: 'Future Initiative Kneepads',
    skill1: 'Restorer Hive',
    skill2: 'Reinforcer Chem Launcher',
    gearSummary:
      '4pc Future Initiative · BTSU Datagloves · The Setup (Opportunistic) · Scorpio + Lefty',
    keyItems: ['BTSU Datagloves', 'Future Initiative Chest', 'The Setup', 'Scorpio'],
    coreRed: 0,
    coreBlue: 0,
    coreYellow: 6,
    notes:
      'Mandatory Paradise Lost & Raid support loadout providing +25% team Ground Control damage, Overcharge, and Opportunistic debuffs.',
    activities: ['Incursion', 'Raid', 'Legendary'],
  },
  {
    id: 'cat-build-foundry-tank',
    title: 'Foundry Bulwark Liberty Raid Tank',
    author: 'SHD Catalog Meta',
    role: 'Tank',
    specialization: 'Technician',
    primaryWeapon: 'Scorpio',
    secondaryWeapon: 'The Mop',
    sidearm: 'Liberty',
    mask: 'Catharsis',
    chest: 'Pointman (Perfect Vanguard)',
    holster: 'Foundry Bulwark Holster',
    backpack: 'Foundry Bulwark Backpack',
    gloves: 'Foundry Bulwark Gloves',
    kneepads: 'Foundry Bulwark Kneepads',
    skill1: 'Bulwark Shield',
    skill2: 'Artificer Hive',
    gearSummary:
      '4pc Foundry Bulwark · Pointman Chest · Catharsis Mask · Liberty + Bulwark Shield',
    keyItems: ['Foundry Bulwark Holster', 'Liberty', 'Pointman', 'Catharsis'],
    coreRed: 0,
    coreBlue: 6,
    coreYellow: 1,
    notes:
      'Unbreakable shield sustain for Iron Horse Control Room, Dark Hours, and Legendary aggro tanking.',
    activities: ['Raid', 'Legendary', 'Incursion'],
  },
  {
    id: 'cat-build-bighorn-regen-pvp',
    title: 'Bighorn Catharsis Armor-Regen DZ / Conflict',
    author: 'SHD Catalog Meta',
    role: 'Hybrid',
    specialization: 'Firewall',
    primaryWeapon: 'The Bighorn',
    secondaryWeapon: 'Ouroboros',
    sidearm: 'Busy Little Bee',
    mask: 'Catharsis',
    chest: 'Golan Gear Chest (Unbreakable)',
    holster: 'Picaro\'s Holster',
    backpack: 'Matador (Perfect Adrenaline Rush)',
    gloves: 'Belstone Armory Gloves',
    kneepads: "Emperor's Guard",
    skill1: 'Striker Shield',
    skill2: 'Defender Drone',
    gearSummary:
      "Catharsis · Golan Unbreakable · Matador · Picaro's Holster · Emperor's Guard · The Bighorn",
    keyItems: ['The Bighorn', 'Matador', "Picaro's Holster", "Emperor's Guard"],
    coreRed: 1,
    coreBlue: 5,
    coreYellow: 0,
    notes:
      'Headshot Bighorn scaling paired with heavy armor regen and Matador bonus armor for Dark Zone & Conflict.',
    activities: ['Dark Zone', 'Conflict', 'PvP'],
  },
  {
    id: 'cat-build-ninjabike-hybrid',
    title: 'NinjaBike Hybrid All-Purpose Bruiser',
    author: 'SHD Catalog Meta',
    role: 'Hybrid',
    specialization: 'Technician',
    primaryWeapon: "St. Elmo's Engine",
    secondaryWeapon: 'Chameleon',
    sidearm: 'TDI "Kard" Custom',
    mask: 'Grupo Sombra Mask',
    chest: 'Fenris Group Chest (Obliterate)',
    holster: "Picaro's Holster",
    backpack: 'NinjaBike Messenger Backpack',
    gloves: 'Brazos de Arcabuz Gloves',
    kneepads: "Fox's Prayer",
    skill1: 'Crusader Shield',
    skill2: 'Striker Drone',
    gearSummary:
      "NinjaBike Messenger Backpack · Picaro's Holster · Fenris Obliterate · Fox's Prayer · St. Elmo's",
    keyItems: [
      'NinjaBike Messenger Backpack',
      "Picaro's Holster",
      "St. Elmo's Engine",
      'Chameleon',
    ],
    coreRed: 4,
    coreBlue: 2,
    coreYellow: 2,
    notes:
      'Unlocks 2-piece & 3-piece brand bonuses simultaneously for strong solo survivability and high weapon handling.',
    activities: ['Open World', 'Summit', 'Heroic'],
  },
  {
    id: 'cat-build-negotiator-chameleon',
    title: "Negotiator's Dilemma Chameleon / Elmo Multi-Kill",
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Gunner',
    primaryWeapon: 'Chameleon',
    secondaryWeapon: 'Bluescreen',
    sidearm: 'Orbit',
    mask: "Coyote's Mask",
    chest: 'Grupo Sombra Chest (Obliterate)',
    holster: "Negotiator's Dilemma Holster",
    backpack: "Negotiator's Dilemma Backpack",
    gloves: "Negotiator's Dilemma Gloves",
    kneepads: "Negotiator's Dilemma Kneepads",
    skill1: 'Crusader Shield',
    skill2: 'Reviver Hive',
    gearSummary:
      "4pc Negotiator's Dilemma · Coyote's Mask · Grupo Obliterate · Chameleon / Bluescreen",
    keyItems: [
      "Negotiator's Dilemma Backpack",
      'Chameleon',
      'Bluescreen',
      "Coyote's Mask",
    ],
    coreRed: 6,
    coreBlue: 0,
    coreYellow: 0,
    notes:
      'Tag 3–5 enemies with critical hits and melt entire Legendary waves simultaneously from cover.',
    activities: ['Legendary', 'Escalation', 'Heroic'],
  },
  {
    id: 'cat-build-ongoing-bluescreen',
    title: 'Ongoing Directive Bluescreen Hollow-Point Support',
    author: 'SHD Catalog Meta',
    role: 'DPS',
    specialization: 'Survivalist',
    primaryWeapon: 'Bluescreen',
    secondaryWeapon: 'Carnage (Perfect Sadist)',
    sidearm: 'TDI "Kard" Custom',
    mask: 'Vile',
    chest: 'Ongoing Directive Chest',
    holster: 'Ongoing Directive Holster',
    backpack: 'Anarchist\'s Cookbook (Perfectly Wicked)',
    gloves: 'Ongoing Directive Gloves',
    kneepads: 'Ongoing Directive Kneepads',
    skill1: 'Banshee Pulse',
    skill2: 'Reviver Hive',
    gearSummary:
      '4pc Ongoing Directive · Vile Mask · Wicked Backpack · Bluescreen + Carnage',
    keyItems: ['Bluescreen', 'Ongoing Directive Chest', 'Carnage', 'Vile'],
    coreRed: 5,
    coreBlue: 0,
    coreYellow: 1,
    notes:
      'Feeds the entire 4-man squad endless +35% amplified Hollow-Point ammo while Bluescreen triggers constant CC disrupts.',
    activities: ['Countdown', 'Incursion', 'Heroic'],
  },
];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[^a-z0-9'\s-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SLOT_SUFFIX_RE =
  /\b(mask|chest|vest|body armor|harness|holster|backpack|pack|gloves|kneepads|knee pads|gear set|brand set|exotic|named|weapon|armor|mod|set)\b/g;

/**
 * Generates clean search needles for a wishlist item name so e.g.
 * "Striker's Battlegear", "Česká Výroba s.r.o.", "Ouroboros", or "Hotshot Mask"
 * accurately matches builds referencing that item, brand, or gear set.
 */
function buildWishlistMatchNeedles(itemName: string): string[] {
  const norm = normalizeText(itemName);
  if (!norm || norm.length < 3) return [];

  const needles = new Set<string>([norm]);

  // Strip common slot / type suffixes to match e.g. "Hotshot Mask" -> "hotshot"
  const stripped = norm.replace(SLOT_SUFFIX_RE, ' ').replace(/\s+/g, ' ').trim();
  if (stripped.length >= 4) {
    needles.add(stripped);
  }

  // Strip "battlegear", "protocol", "dilemma", "fury", "initiative", "bulwark", "s.r.o.", "s.a."
  const compactBase = stripped
    .replace(
      /\b(battlegear|protocol|dilemma|initiative|bulwark|international|armory|defense|industries|group|corp|vyroba|sombra|wyvern|wear|alps|summit|s r o|s a|the)\b/g,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();
  if (compactBase.length >= 5) {
    needles.add(compactBase);
  }

  // Handle apostrophe variants (e.g. "striker's" vs "strikers" vs "striker")
  for (const candidate of Array.from(needles)) {
    if (candidate.includes("'s")) {
      needles.add(candidate.replace(/'s\b/g, 's'));
      needles.add(candidate.replace(/'s\b/g, ''));
    }
  }

  // Drop overly generic 1-word terms that would cause false positives
  const stopWords = new Set([
    'mask',
    'chest',
    'gloves',
    'holster',
    'backpack',
    'kneepads',
    'rifle',
    'pistol',
    'shotgun',
    'marksman',
    'gear',
    'brand',
    'skill',
    'damage',
    'armor',
    'health',
    'crit',
    'weapon',
  ]);

  return Array.from(needles).filter(
    (n) => n.length >= 4 && !stopWords.has(n)
  );
}

function buildSearchableCorpus(build: DivGamingCommunityBuild): string {
  return normalizeText(
    [
      build.title,
      build.primaryWeapon,
      build.secondaryWeapon ?? '',
      build.sidearm ?? '',
      build.mask ?? '',
      build.chest ?? '',
      build.holster ?? '',
      build.backpack ?? '',
      build.gloves ?? '',
      build.kneepads ?? '',
      build.gearSummary,
      ...(build.keyItems ?? []),
      build.notes,
    ].join(' · ')
  );
}

/**
 * Cross-references items in the user's `user_wishlist` against live DivGaming Community builds
 * and curated Catalog Meta builds, surfacing builds featuring 1+ wishlisted items sorted by
 * match count and meta rank.
 */
export function matchBuildsForWishlist(
  wishlist: WishlistRecord[],
  communityBuilds: DivGamingCommunityBuild[]
): WishlistMatchedBuild[] {
  if (wishlist.length === 0) return [];

  // Prioritize active (unacquired) wishlist items; if all items are acquired, still match them
  const activeItems = wishlist.filter((w) => !w.acquired);
  const targetWishlist = activeItems.length > 0 ? activeItems : wishlist;

  const preparedWishlist = targetWishlist
    .map((w) => ({
      label: w.item_name.trim(),
      needles: buildWishlistMatchNeedles(w.item_name),
    }))
    .filter((entry) => entry.label.length > 0 && entry.needles.length > 0);

  if (preparedWishlist.length === 0) return [];

  // Combine live community builds first, then deduplicated curated catalog builds
  const seenTitles = new Set<string>();
  const combinedBuilds: DivGamingCommunityBuild[] = [];

  for (const build of [...communityBuilds, ...CATALOG_META_BUILDS]) {
    const key = normalizeText(build.title);
    if (!key || seenTitles.has(key)) continue;
    seenTitles.add(key);
    combinedBuilds.push(build);
  }

  const matches: Array<WishlistMatchedBuild & { orderIdx: number }> = [];

  combinedBuilds.forEach((build, orderIdx) => {
    const corpus = buildSearchableCorpus(build);
    if (!corpus) return;

    const matchedLabels: string[] = [];
    const seenLabels = new Set<string>();

    for (const wish of preparedWishlist) {
      const hit = wish.needles.some((needle) => {
        // Word-boundary safe substring check
        const idx = corpus.indexOf(needle);
        if (idx === -1) return false;
        const before = idx === 0 ? ' ' : corpus[idx - 1];
        const afterIdx = idx + needle.length;
        const after = afterIdx >= corpus.length ? ' ' : corpus[afterIdx];
        const boundaryBefore = !/[a-z0-9]/.test(before);
        const boundaryAfter = !/[a-z0-9]/.test(after) || after === 's';
        return boundaryBefore && boundaryAfter;
      });

      if (hit) {
        const lowerLabel = wish.label.toLowerCase();
        if (!seenLabels.has(lowerLabel)) {
          seenLabels.add(lowerLabel);
          matchedLabels.push(wish.label);
        }
      }
    }

    if (matchedLabels.length > 0) {
      matches.push({
        build,
        matchedItems: matchedLabels,
        orderIdx,
      });
    }
  });

  matches.sort((a, b) => {
    if (b.matchedItems.length !== a.matchedItems.length) {
      return b.matchedItems.length - a.matchedItems.length;
    }
    const rankA = a.build.rank ?? 500 + a.orderIdx;
    const rankB = b.build.rank ?? 500 + b.orderIdx;
    return rankA - rankB;
  });

  return matches.map(({ build, matchedItems }) => ({ build, matchedItems }));
}
