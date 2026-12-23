import type { AutoDivision2IconKind } from './androidVectorEmblems';
import {
  ARMOR_SLOT_HINTS,
  BRAND_SET_EMBLEM_RULES,
  KNOWN_BACKPACK_TALENTS,
  KNOWN_BRAND_SET_HINTS,
  KNOWN_CHEST_TALENTS,
  KNOWN_EXOTIC_TALENTS,
  KNOWN_GEAR_SET_HINTS,
  KNOWN_WEAPON_TALENTS,
  PISTOL_NAME_HINTS,
  WEAPON_HINTS,
} from './autoIconHintsData';
import type { ModAttributeColor } from '../../types/lootwatch';

export type DivisionIconTier =
  | 'GEAR_SET'
  | 'HIGH_END'
  | 'NAMED'
  | 'EXOTIC'
  | 'PROTOTYPE'
  | 'STANDARD'
  | 'SHD';

export interface AutoDivision2IconResolution {
  kind: AutoDivision2IconKind;
  tier: DivisionIconTier;
  accentColor: string;
  tintColor: string;
  borderColor: string;
  isPerfect: boolean;
  isPrototype: boolean;
  isExotic: boolean;
  isNamed: boolean;
}

// Accurate Division 2 Rarity Color Palette
export const TD2_COLORS = {
  // Exotic: Coral-Red (#FF5722 / #E11D48)
  exoticCoral: '#FF5722',
  exoticCrimson: '#E11D48',
  // Gear Set: Emerald-Teal (#10B981 / #00E676)
  gearSetEmerald: '#10B981',
  gearSetNeon: '#00E676',
  // Named: Amber-Gold (#F59E0B)
  namedAmber: '#F59E0B',
  // High-End / Brand: Gold (#EAB308)
  highEndGold: '#EAB308',
  // Generic / Standard Slots: Tactical Silver (#94A3B8)
  tacticalSilver: '#94A3B8',
  // Prototype / Schematics
  prototypeCyan: '#22D3EE',
  // SHD & UI accents
  shdOrange: '#FF6B00',
  amber: '#F59E0B',
  isacCyan: '#22D3EE',
  // Mods by core attribute
  modRed: '#EF4444',
  modBlue: '#3B82F6',
  modYellow: '#EAB308',
  modWeaponOrange: '#F59E0B',
  // Supporting highlights
  emeraldLight: '#00E676',
  purpleLight: '#A855F7',
  crimsonBright: '#E11D48',
  lightGold: '#FACC15',
  stasisBlue: '#3B82F6',
  travelerBright: '#60A5FA',
  perfectGold: '#F59E0B',
} as const;

// All 30 Gear Set Emblem Rules
const ALL_30_GEAR_SET_RULES: Array<{ keys: string[]; kind: AutoDivision2IconKind }> = [
  { keys: ['breaking point'], kind: 'GS_BREAKING_POINT' },
  { keys: ['cavalier'], kind: 'GS_CAVALIER' },
  { keys: ['striker'], kind: 'GS_STRIKER' },
  { keys: ['heartbreaker', 'heartstopper'], kind: 'GS_HEARTBREAKER' },
  { keys: ["hunter's fury", 'hunters fury', 'apex predator'], kind: 'GS_HUNTERS_FURY' },
  { keys: ['eclipse protocol', 'indirect transmission'], kind: 'GS_ECLIPSE_PROTOCOL' },
  { keys: ['future initiative', 'ground control'], kind: 'GS_FUTURE_INITIATIVE' },
  { keys: ['foundry bulwark', 'makeshift repairs'], kind: 'GS_FOUNDRY_BULWARK' },
  { keys: ['negotiator', 'hostile negotiations'], kind: 'GS_NEGOTIATORS_DILEMMA' },
  { keys: ['true patriot', 'red, white, and blue'], kind: 'GS_TRUE_PATRIOT' },
  { keys: ['ongoing directive', 'rules of engagement'], kind: 'GS_ONGOING_DIRECTIVE' },
  { keys: ['aces & eights', 'aces and eights', "dead man's hand"], kind: 'GS_ACES_AND_EIGHTS' },
  { keys: ['tip of the spear', 'aggressive recon'], kind: 'GS_TIP_OF_THE_SPEAR' },
  { keys: ['system corruption', 'hackstep protocol'], kind: 'GS_SYSTEM_CORRUPTION' },
  { keys: ['rigger', 'tend and befriend'], kind: 'GS_RIGGER' },
  { keys: ['umbra initiative', 'from the shadows'], kind: 'GS_UMBRA_INITIATIVE' },
  { keys: ['hotshot'], kind: 'GS_HOTSHOT' },
  { keys: ['reficere'], kind: 'GS_ORTIZ_REFICERE' },
  { keys: ['ortiz', 'exuro'], kind: 'GS_ORTIZ_EXURO' },
  { keys: ['aegis'], kind: 'GS_AEGIS' },
  { keys: ['refactor', 'return to sender'], kind: 'GS_REFACTOR' },
  { keys: ['virtuoso'], kind: 'GS_VIRTUOSO' },
  { keys: ['hard wired', 'hardwired', 'feedback loop'], kind: 'GS_HARD_WIRED' },
  { keys: ['measured assembly', 'smart assembly'], kind: 'GS_MEASURED_ASSEMBLY' },
  { keys: ['tipping scales', 'balanced doctrine', 'throttle control'], kind: 'GS_TIPPING_SCALES' },
  { keys: ['concentrated company', 'tunnel vision'], kind: 'GS_CONCENTRATED_COMPANY' },
  { keys: ['apex protocol', 'apex escalation'], kind: 'GS_APEX_PROTOCOL' },
  { keys: ['core strength'], kind: 'GS_CORE_STRENGTH' },
  { keys: ['ember engine', 'thermal surge'], kind: 'GS_EMBER_ENGINE' },
  { keys: ['field general', 'helping hand'], kind: 'GS_FIELD_GENERAL' },
];

export function normalizeIconText(raw: string): string {
  const strippedQty = raw.replace(/^\s*\d+(?:x|pc)\s+/i, '').trim();
  return strippedQty
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .trim();
}

export function normalizeAlnumIconKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function containsWord(haystack: string, needle: string): boolean {
  if (!needle) return false;
  if (needle.includes(' ')) return haystack.includes(needle);
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
}

function makePalette(tier: DivisionIconTier): {
  accentColor: string;
  tintColor: string;
  borderColor: string;
} {
  switch (tier) {
    case 'EXOTIC':
      return {
        accentColor: TD2_COLORS.exoticCoral,
        tintColor: 'rgba(225, 29, 72, 0.16)',
        borderColor: 'rgba(255, 87, 34, 0.55)',
      };
    case 'GEAR_SET':
      return {
        accentColor: TD2_COLORS.gearSetEmerald,
        tintColor: 'rgba(0, 230, 118, 0.13)',
        borderColor: 'rgba(16, 185, 129, 0.55)',
      };
    case 'NAMED':
      return {
        accentColor: TD2_COLORS.namedAmber,
        tintColor: 'rgba(245, 158, 11, 0.16)',
        borderColor: 'rgba(245, 158, 11, 0.6)',
      };
    case 'PROTOTYPE':
      return {
        accentColor: TD2_COLORS.prototypeCyan,
        tintColor: 'rgba(34, 211, 238, 0.14)',
        borderColor: 'rgba(34, 211, 238, 0.5)',
      };
    case 'HIGH_END':
      return {
        accentColor: TD2_COLORS.highEndGold,
        tintColor: 'rgba(234, 179, 8, 0.14)',
        borderColor: 'rgba(234, 179, 8, 0.5)',
      };
    case 'STANDARD':
      return {
        accentColor: TD2_COLORS.tacticalSilver,
        tintColor: 'rgba(148, 163, 184, 0.12)',
        borderColor: 'rgba(148, 163, 184, 0.42)',
      };
    default:
      return {
        accentColor: TD2_COLORS.highEndGold,
        tintColor: 'rgba(234, 179, 8, 0.13)',
        borderColor: 'rgba(234, 179, 8, 0.45)',
      };
  }
}

function makeResolution(
  kind: AutoDivision2IconKind,
  tier: DivisionIconTier,
  overrides?: {
    accentColor?: string;
    tintColor?: string;
    borderColor?: string;
    isPerfect?: boolean;
    isPrototype?: boolean;
    isExotic?: boolean;
    isNamed?: boolean;
  }
): AutoDivision2IconResolution {
  const palette = makePalette(tier);
  return {
    kind,
    tier,
    accentColor: overrides?.accentColor ?? palette.accentColor,
    tintColor: overrides?.tintColor ?? palette.tintColor,
    borderColor: overrides?.borderColor ?? palette.borderColor,
    isPerfect: overrides?.isPerfect ?? false,
    isPrototype: overrides?.isPrototype ?? tier === 'PROTOTYPE',
    isExotic: overrides?.isExotic ?? tier === 'EXOTIC',
    isNamed: overrides?.isNamed ?? tier === 'NAMED',
  };
}

function resolveSpecificGearSet(lowerTitle: string): AutoDivision2IconKind | null {
  for (const rule of ALL_30_GEAR_SET_RULES) {
    if (rule.keys.some((k) => lowerTitle.includes(k))) {
      return rule.kind;
    }
  }
  return null;
}

function resolveSpecificBrand(
  lowerTitle: string,
  isOverlordShotgunCase: boolean
): AutoDivision2IconKind | null {
  if (isOverlordShotgunCase) return null;
  for (const rule of BRAND_SET_EMBLEM_RULES) {
    if (rule.keys.some((k) => lowerTitle.includes(k))) {
      return rule.kind;
    }
  }
  return null;
}

function isGenericSlotName(lowerTitle: string): boolean {
  const cleaned = lowerTitle.replace(/[^a-z\s]/g, '').trim();
  return /^(?:assault rifles?|ar|submachine guns?|smgs?|light machine guns?|lmgs?|marksman rifles?|mmrs?|sniper rifles?|rifles?|shotguns?|pistols?|sidearms?|masks?|backpacks?|bags?|chests?|vests?|body armor|gloves?|holsters?|kneepads?|knee pads?)$/.test(
    cleaned
  );
}

function resolveModIcon(
  lowerTitle: string,
  lowerCat: string,
  lowerSlot: string,
  lowerRarity: string,
  allText: string,
  explicitModColor?: ModAttributeColor
): AutoDivision2IconResolution {
  const isSkillMod =
    lowerCat === 'skill_mod' ||
    lowerCat.includes('skill_mod') ||
    lowerCat.includes('skill mod') ||
    lowerRarity.includes('skill mod');
  if (isSkillMod) {
    return makeResolution('MOD_SKILL_GENERIC', 'HIGH_END', {
      accentColor: TD2_COLORS.modYellow,
      tintColor: 'rgba(234, 179, 8, 0.14)',
      borderColor: 'rgba(234, 179, 8, 0.5)',
    });
  }

  const isExplicitGearMod =
    lowerCat === 'gear_mod' ||
    lowerCat === 'gear mod' ||
    lowerRarity === 'gear mod' ||
    Boolean(explicitModColor);

  const isWeaponMod =
    !isExplicitGearMod &&
    (lowerCat.includes('weapon_mod') ||
      lowerCat.includes('weapon mod') ||
      lowerRarity.includes('weapon mod') ||
      lowerSlot.includes('optic') ||
      lowerSlot.includes('muzzle') ||
      lowerSlot.includes('magazine') ||
      lowerSlot.includes('underbarrel') ||
      /\b(?:scope|sight|optic|reflex|holo|acog|suppressor|silencer|muzzle|compensator|flash hider|brake|magazine|mag|pouch|laser|grip|underbarrel)\b/.test(
        lowerTitle
      ));

  if (isWeaponMod) {
    let kind: AutoDivision2IconKind = 'MOD_WEAPON_MUZZLE';
    if (/\b(?:optic|optics|scope|sight|reflex|holo|acog|red dot|c79|vx1|digital)\b/.test(allText)) {
      kind = 'MOD_WEAPON_OPTIC';
    } else if (/\b(?:magazine|mags|mag|pouch|belt|drum|clip|shell|shells)\b/.test(allText)) {
      kind = 'MOD_WEAPON_MAGAZINE';
    } else if (/\b(?:underbarrel|grip|laser|bipod|angled|vertical|pointer|handstop)\b/.test(allText)) {
      kind = 'MOD_WEAPON_UNDERBARREL';
    }
    return makeResolution(kind, 'NAMED', {
      accentColor: TD2_COLORS.modWeaponOrange,
      tintColor: 'rgba(245, 158, 11, 0.14)',
      borderColor: 'rgba(245, 158, 11, 0.48)',
      isNamed: false,
    });
  }

  // Gear Mods: Red (Offensive #EF4444), Blue (Defensive #3B82F6), Yellow (Utility #EAB308)
  let modKind: AutoDivision2IconKind = 'MOD_GEAR_OFFENSIVE';
  if (explicitModColor === 'blue') {
    modKind = 'MOD_GEAR_DEFENSIVE';
  } else if (explicitModColor === 'yellow') {
    modKind = 'MOD_GEAR_UTILITY';
  } else if (explicitModColor === 'red') {
    modKind = 'MOD_GEAR_OFFENSIVE';
  } else if (
    /defensive|\(blue\)|protection from elites|pfe|armor on kill|incoming repairs|resistance|bleed|burn|blind|disorient|disrupt|ensnare|pulse res|shock/.test(
      allText
    )
  ) {
    modKind = 'MOD_GEAR_DEFENSIVE';
  } else if (
    /utility|\(yellow\)|skill haste|skill duration|repair-skills|repair skills|skill damage/.test(
      allText
    )
  ) {
    modKind = 'MOD_GEAR_UTILITY';
  }

  if (modKind === 'MOD_GEAR_DEFENSIVE') {
    return makeResolution(modKind, 'SHD', {
      accentColor: TD2_COLORS.modBlue,
      tintColor: 'rgba(59, 130, 246, 0.16)',
      borderColor: 'rgba(59, 130, 246, 0.55)',
    });
  }
  if (modKind === 'MOD_GEAR_UTILITY') {
    return makeResolution(modKind, 'SHD', {
      accentColor: TD2_COLORS.modYellow,
      tintColor: 'rgba(234, 179, 8, 0.16)',
      borderColor: 'rgba(234, 179, 8, 0.55)',
    });
  }
  return makeResolution(modKind, 'SHD', {
    accentColor: TD2_COLORS.modRed,
    tintColor: 'rgba(239, 68, 68, 0.16)',
    borderColor: 'rgba(239, 68, 68, 0.55)',
  });
}

function resolveTalentIcon(
  normalizedTalentName: string,
  lowerSlot: string,
  isExotic: boolean,
  isGearSet: boolean,
  isPerfect: boolean
): AutoDivision2IconResolution {
  let kind: AutoDivision2IconKind = 'TALENT_WEAPON';
  if (isExotic || KNOWN_EXOTIC_TALENTS.has(normalizedTalentName)) {
    kind = 'TALENT_EXOTIC';
  } else if (isGearSet) {
    kind = 'TALENT_GEAR_SET';
  } else if (lowerSlot.includes('chest') || KNOWN_CHEST_TALENTS.has(normalizedTalentName)) {
    kind = 'TALENT_CHEST';
  } else if (lowerSlot.includes('backpack') || KNOWN_BACKPACK_TALENTS.has(normalizedTalentName)) {
    kind = 'TALENT_BACKPACK';
  }

  const tier: DivisionIconTier = isExotic
    ? 'EXOTIC'
    : isGearSet
      ? 'GEAR_SET'
      : isPerfect
        ? 'NAMED'
        : 'HIGH_END';

  return makeResolution(kind, tier, { isPerfect, isExotic, isNamed: isPerfect });
}

function resolveSpecializationIcon(allText: string): AutoDivision2IconResolution | null {
  if (allText.includes('gunner') || allText.includes('minigun')) {
    return makeResolution('SPEC_GUNNER', 'NAMED', { isNamed: false });
  }
  if (allText.includes('firewall') || allText.includes('flamethrower') || allText.includes('k8-jetstream')) {
    return makeResolution('SPEC_FIREWALL', 'EXOTIC', { isExotic: false });
  }
  if (allText.includes('technician') || allText.includes('p-017')) {
    return makeResolution('SPEC_TECHNICIAN', 'PROTOTYPE', { isPrototype: false });
  }
  if (allText.includes('sharpshooter') || allText.includes('tac-50')) {
    return makeResolution('SPEC_SHARPSHOOTER', 'HIGH_END');
  }
  if (allText.includes('demolitionist') || allText.includes('m32a1')) {
    return makeResolution('SPEC_DEMOLITIONIST', 'NAMED', { isNamed: false });
  }
  if (allText.includes('survivalist') || allText.includes('crossbow')) {
    return makeResolution('SPEC_SURVIVALIST', 'GEAR_SET');
  }
  return null;
}

function resolveSkillIcon(lowerTitle: string, allText: string): AutoDivision2IconResolution | null {
  const s = `${lowerTitle} ${allText}`;
  let pair: [AutoDivision2IconKind, string] | null = null;

  if (s.includes('scanner pulse')) pair = ['SKILL_PULSE_SCANNER', TD2_COLORS.isacCyan];
  else if (s.includes('banshee')) pair = ['SKILL_PULSE_BANSHEE', TD2_COLORS.namedAmber];
  else if (s.includes('jammer')) pair = ['SKILL_PULSE_JAMMER', TD2_COLORS.isacCyan];
  else if (s.includes('remote pulse')) pair = ['SKILL_PULSE_REMOTE', TD2_COLORS.isacCyan];
  else if (s.includes('achilles')) pair = ['SKILL_PULSE_ACHILLES', TD2_COLORS.exoticCoral];
  else if (s.includes('the howl') || containsWord(lowerTitle, 'howl')) pair = ['SKILL_PULSE_BANSHEE', TD2_COLORS.isacCyan];
  else if (containsWord(lowerTitle, 'pulse')) pair = ['SKILL_PULSE', TD2_COLORS.isacCyan];
  else if (s.includes('incinerator')) pair = ['SKILL_TURRET_INCINERATOR', TD2_COLORS.exoticCoral];
  else if (s.includes('sniper turret')) pair = ['SKILL_TURRET_SNIPER', TD2_COLORS.highEndGold];
  else if (s.includes('artillery')) pair = ['SKILL_TURRET_ARTILLERY', TD2_COLORS.namedAmber];
  else if (s.includes('assault turret')) pair = ['SKILL_TURRET_ASSAULT', TD2_COLORS.highEndGold];
  else if (containsWord(lowerTitle, 'turret')) pair = ['SKILL_TURRET', TD2_COLORS.highEndGold];
  else if (s.includes('reviver')) pair = ['SKILL_HIVE_REVIVER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('restorer')) pair = ['SKILL_HIVE_RESTORER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('stinger')) pair = ['SKILL_HIVE_STINGER', TD2_COLORS.modRed];
  else if (s.includes('booster')) pair = ['SKILL_HIVE_BOOSTER', TD2_COLORS.highEndGold];
  else if (s.includes('artificer')) pair = ['SKILL_HIVE_ARTIFICER', TD2_COLORS.isacCyan];
  else if (s.includes('leech hive') || (s.includes('leech') && s.includes('hive'))) pair = ['SKILL_HIVE_STINGER', TD2_COLORS.gearSetEmerald];
  else if (containsWord(lowerTitle, 'hive')) pair = ['SKILL_HIVE', TD2_COLORS.gearSetEmerald];
  else if (s.includes('reinforcer')) pair = ['SKILL_CHEM_REINFORCER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('firestarter')) pair = ['SKILL_CHEM_FIRESTARTER', TD2_COLORS.exoticCoral];
  else if (s.includes('oxidizer')) pair = ['SKILL_CHEM_OXIDIZER', TD2_COLORS.purpleLight];
  else if (s.includes('riot foam')) pair = ['SKILL_CHEM_RIOT_FOAM', TD2_COLORS.isacCyan];
  else if (s.includes('chem launcher')) pair = ['SKILL_CHEM_LAUNCHER', TD2_COLORS.highEndGold];
  else if (s.includes('striker drone')) pair = ['SKILL_DRONE_STRIKER', TD2_COLORS.highEndGold];
  else if (s.includes('fixer drone')) pair = ['SKILL_DRONE_FIXER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('defender drone')) pair = ['SKILL_DRONE_DEFENDER', TD2_COLORS.modBlue];
  else if (s.includes('trophy system')) pair = ['SKILL_DRONE_DEFENDER', TD2_COLORS.isacCyan];
  else if (s.includes('gas bomber')) pair = ['SKILL_DRONE_BOMBARDIER', TD2_COLORS.purpleLight];
  else if (s.includes('bombardier')) pair = ['SKILL_DRONE_BOMBARDIER', TD2_COLORS.exoticCoral];
  else if (s.includes('tactician drone')) pair = ['SKILL_DRONE_TACTICIAN', TD2_COLORS.isacCyan];
  else if (containsWord(lowerTitle, 'drone')) pair = ['SKILL_DRONE', TD2_COLORS.isacCyan];
  else if (s.includes('blackout') && s.includes('seeker')) pair = ['SKILL_SEEKER_CLUSTER', TD2_COLORS.highEndGold];
  else if (s.includes('cluster') && s.includes('seeker')) pair = ['SKILL_SEEKER_CLUSTER', TD2_COLORS.highEndGold];
  else if (s.includes('airburst')) pair = ['SKILL_SEEKER_AIRBURST', TD2_COLORS.exoticCoral];
  else if (s.includes('mender')) pair = ['SKILL_SEEKER_MENDER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('explosive seeker')) pair = ['SKILL_SEEKER_EXPLOSIVE', TD2_COLORS.highEndGold];
  else if (s.includes('seeker')) pair = ['SKILL_SEEKER', TD2_COLORS.highEndGold];
  else if (s.includes('crusader')) pair = ['SKILL_SHIELD_CRUSADER', TD2_COLORS.modBlue];
  else if (s.includes('bulwark')) pair = ['SKILL_SHIELD_BULWARK', TD2_COLORS.modBlue];
  else if (s.includes('deflector')) pair = ['SKILL_SHIELD_DEFLECTOR', TD2_COLORS.isacCyan];
  else if (s.includes('striker shield')) pair = ['SKILL_SHIELD_STRIKER', TD2_COLORS.exoticCoral];
  else if (s.includes('ballistic shield') || containsWord(lowerTitle, 'shield')) pair = ['SKILL_SHIELD', TD2_COLORS.modBlue];
  else if (s.includes('blinder')) pair = ['SKILL_FIREFLY_BLINDER', TD2_COLORS.highEndGold];
  else if (s.includes('burster')) pair = ['SKILL_FIREFLY_BURSTER', TD2_COLORS.exoticCoral];
  else if (s.includes('demolisher')) pair = ['SKILL_FIREFLY_DEMOLISHER', TD2_COLORS.highEndGold];
  else if (s.includes('firefly')) pair = ['SKILL_FIREFLY', TD2_COLORS.highEndGold];
  else if (lowerTitle.includes('sticky') && lowerTitle.includes('emp')) pair = ['SKILL_STICKY_EMP', TD2_COLORS.isacCyan];
  else if (lowerTitle.includes('sticky') && lowerTitle.includes('burn')) pair = ['SKILL_STICKY_BURN', TD2_COLORS.exoticCoral];
  else if (containsWord(lowerTitle, 'sticky') || lowerTitle.includes('sticky bomb')) pair = ['SKILL_STICKY', TD2_COLORS.highEndGold];
  else if (containsWord(lowerTitle, 'decoy')) pair = ['SKILL_DECOY', TD2_COLORS.isacCyan];
  else if (s.includes('shock trap')) pair = ['SKILL_TRAP_SHOCK', TD2_COLORS.isacCyan];
  else if (s.includes('repair trap')) pair = ['SKILL_TRAP_REPAIR', TD2_COLORS.gearSetEmerald];
  else if (s.includes('corrosive trap')) pair = ['SKILL_TRAP_SHRAPNEL', TD2_COLORS.purpleLight];
  else if (s.includes('shrapnel')) pair = ['SKILL_TRAP_SHRAPNEL', TD2_COLORS.exoticCoral];
  else if (containsWord(lowerTitle, 'trap')) pair = ['SKILL_TRAP', TD2_COLORS.highEndGold];
  else if (s.includes('smart cover')) pair = ['SKILL_SMART_COVER', TD2_COLORS.modBlue];

  if (!pair) return null;
  const color = pair[1];
  return makeResolution(pair[0], 'HIGH_END', {
    accentColor: color,
    tintColor: `${color}22`,
    borderColor: `${color}73`,
  });
}

function resolveActivityIcon(allText: string): AutoDivision2IconResolution | null {
  if (allText.includes('escalation')) {
    return makeResolution('ACTIVITY_ESCALATION', 'PROTOTYPE');
  }
  if (allText.includes('countdown')) {
    return makeResolution('ACTIVITY_COUNTDOWN', 'PROTOTYPE', { isPrototype: false });
  }
  if (allText.includes('dark zone') || containsWord(allText, 'dz')) {
    return makeResolution('ACTIVITY_DARK_ZONE', 'HIGH_END', {
      accentColor: TD2_COLORS.purpleLight,
      tintColor: 'rgba(168, 85, 247, 0.16)',
      borderColor: 'rgba(168, 85, 247, 0.5)',
    });
  }
  if (allText.includes('incursion') || allText.includes('paradise lost') || allText.includes('broken rain')) {
    return makeResolution('ACTIVITY_INCURSION', 'EXOTIC', { isExotic: false });
  }
  if (allText.includes('raid') || allText.includes('dark hours') || allText.includes('iron horse')) {
    return makeResolution('ACTIVITY_RAID', 'EXOTIC', { isExotic: false });
  }
  if (allText.includes('summit')) {
    return makeResolution('ACTIVITY_SUMMIT', 'HIGH_END', {
      accentColor: TD2_COLORS.travelerBright,
      tintColor: 'rgba(96, 165, 250, 0.14)',
      borderColor: 'rgba(96, 165, 250, 0.5)',
    });
  }
  if (allText.includes('descent')) {
    return makeResolution('ACTIVITY_DESCENT', 'PROTOTYPE', { isPrototype: false });
  }
  if (allText.includes('legendary') || allText.includes('stronghold')) {
    return makeResolution('ACTIVITY_LEGENDARY', 'HIGH_END');
  }
  if (allText.includes('manhunt')) {
    return makeResolution('ACTIVITY_MANHUNT', 'NAMED', { isNamed: false });
  }
  if (allText.includes('vendor') || allText.includes('cassie') || allText.includes('danny')) {
    return makeResolution('ACTIVITY_VENDOR', 'HIGH_END');
  }
  return null;
}

/**
 * 100% local procedural SVG emblem & rarity color resolver for every Division 2 item,
 * weapon, exotic, named item, brand set, gear set, talent, specialization, SHD skill,
 * mod, cache, and schematic.
 */
export function resolveAutoDivision2Icon(params: {
  title: string;
  category?: string;
  slot?: string;
  rarity?: string;
  modColor?: ModAttributeColor;
  isPerfect?: boolean;
}): AutoDivision2IconResolution {
  const { title, category = '', slot = '', rarity = '', modColor } = params;
  const lowerTitle = normalizeIconText(title);
  const lowerCat = normalizeIconText(category);
  const lowerSlot = normalizeIconText(slot);
  const lowerRarity = normalizeIconText(rarity);
  const metaText = `${lowerCat} ${lowerSlot} ${lowerRarity}`.trim();
  const allText = `${lowerTitle} ${metaText}`.trim();

  const isExotic =
    lowerRarity.includes('exotic') ||
    lowerCat.includes('exotic') ||
    lowerSlot.includes('exotic');
  const isPrototype =
    lowerRarity.includes('prototype') ||
    lowerCat.includes('prototype') ||
    lowerTitle.includes('prototype');
  const isNamed =
    !isExotic &&
    (lowerRarity.includes('named') ||
      lowerCat.includes('named') ||
      lowerSlot.includes('named'));

  const isExplicitSkill =
    lowerCat === 'skill' ||
    lowerCat.includes('shd skill') ||
    lowerSlot.includes('shd skill') ||
    lowerTitle.includes('chem launcher') ||
    lowerTitle.includes('hive') ||
    lowerTitle.includes('turret') ||
    lowerTitle.includes('seeker') ||
    lowerTitle.includes('firefly') ||
    lowerTitle.includes('sticky') ||
    lowerTitle.includes('smart cover') ||
    lowerTitle.includes('the howl') ||
    lowerTitle.includes('trophy system') ||
    lowerTitle.includes('gas bomber') ||
    lowerTitle.includes('corrosive trap');

  const isOverlordShotgunCase =
    (lowerTitle === 'overlord' || allText.includes('overlord')) &&
    !allText.includes('armaments') &&
    !lowerCat.includes('brand') &&
    !lowerRarity.includes('brand') &&
    !allText.includes('fox') &&
    !allText.includes('kneepad') &&
    (isExotic || allText.includes('shotgun') || allText.includes('weapon') || lowerTitle === 'overlord');

  const isGearSet =
    !isExplicitSkill &&
    (lowerCat === 'gear_set' ||
      lowerCat.includes('gear set') ||
      lowerRarity.includes('gear set') ||
      lowerSlot.includes('gear set') ||
      KNOWN_GEAR_SET_HINTS.some((g) => lowerTitle.includes(g)));

  const isBrandSet =
    !isExplicitSkill &&
    !isOverlordShotgunCase &&
    (lowerCat === 'brand' ||
      lowerCat.includes('brand') ||
      lowerRarity.includes('brand') ||
      lowerSlot.includes('brand') ||
      KNOWN_BRAND_SET_HINTS.some((b) => lowerTitle.includes(b)));

  const isPerfect =
    Boolean(params.isPerfect) ||
    lowerRarity.includes('perfect') ||
    lowerTitle.startsWith('perfect ') ||
    lowerTitle.startsWith('perfectly ');

  // 1. Schematics & Blueprints
  if (
    lowerCat === 'schematic' ||
    lowerCat === 'blueprint' ||
    /\b(schematic|blueprint)s?\b/i.test(allText)
  ) {
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isGearSet
          ? 'GEAR_SET'
          : 'PROTOTYPE';
    return makeResolution('SCHEMATIC', tier, { isPrototype: !isExotic && !isNamed && !isGearSet });
  }

  // 2. Prototype Caches & Loot Caches
  if (lowerCat === 'cache' || (lowerTitle.includes('prototype') && lowerTitle.includes('cache'))) {
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isPrototype
          ? 'PROTOTYPE'
          : 'HIGH_END';
    return makeResolution('LOOT_CACHE', tier);
  }
  if (lowerTitle.includes('cache')) {
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isPrototype
          ? 'PROTOTYPE'
          : 'HIGH_END';
    return makeResolution('LOOT_CACHE', tier);
  }

  // 3. Mods (Gear Mods Red/Blue/Yellow, Weapon Mods, Skill Mods)
  const looksLikeMod =
    lowerCat === 'gear_mod' ||
    lowerCat === 'weapon_mod' ||
    lowerCat === 'skill_mod' ||
    lowerCat.includes('mod') ||
    lowerRarity.includes('mod') ||
    lowerTitle.endsWith(' mod') ||
    Boolean(modColor);
  if (looksLikeMod) {
    return resolveModIcon(lowerTitle, lowerCat, lowerSlot, lowerRarity, allText, modColor);
  }

  // 4. Talents
  const strippedTalent = lowerTitle.replace(/^perfectly?\s+/i, '').trim();
  const isExplicitTalent =
    lowerCat === 'talent' ||
    lowerSlot.includes('talent') ||
    lowerRarity.includes('talent');
  const isKnownTalent =
    KNOWN_CHEST_TALENTS.has(strippedTalent) ||
    KNOWN_BACKPACK_TALENTS.has(strippedTalent) ||
    KNOWN_WEAPON_TALENTS.has(strippedTalent) ||
    KNOWN_EXOTIC_TALENTS.has(strippedTalent);

  if (isExplicitTalent || (!isGearSet && !isBrandSet && !lowerCat && isKnownTalent)) {
    return resolveTalentIcon(strippedTalent, lowerSlot, isExotic, isGearSet, isPerfect);
  }

  // 5. Specializations
  if (lowerCat === 'specialization' || lowerRarity.includes('specialization')) {
    const spec = resolveSpecializationIcon(allText);
    if (spec) return spec;
  }

  // 6. Disambiguated SHD Skills
  const isStingerLmg =
    lowerTitle.includes('stinger') && (allText.includes('lmg') || allText.includes('weapon'));
  const isFirestarterPistol =
    lowerTitle.includes('firestarter') &&
    (allText.includes('pistol') || allText.includes('shotgun') || allText.includes('weapon') || isNamed);
  const isCmmgBansheeSmg = lowerTitle.includes('cmmg') && lowerTitle.includes('banshee');

  if (!isStingerLmg && !isFirestarterPistol && !isCmmgBansheeSmg) {
    if (isExplicitSkill || (!isGearSet && !isBrandSet && lowerCat !== 'weapon' && lowerCat !== 'named_gear')) {
      const skill = resolveSkillIcon(lowerTitle, allText);
      if (skill) return skill;
    }
  }

  // 7. Specific Gear Set Emblem (30 unique emblems in Emerald-Teal #10B981 / #00E676)
  if (isGearSet) {
    const gsKind = resolveSpecificGearSet(lowerTitle) ?? 'GEAR_SET';
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isPrototype
        ? 'PROTOTYPE'
        : 'GEAR_SET';
    return makeResolution(gsKind, tier, { isNamed: false });
  }

  // 8. Specific Brand Set Emblem (38 unique emblems in High-End Gold #EAB308)
  if (lowerCat === 'brand' || lowerRarity === 'brand set' || lowerSlot === '3-piece brand set') {
    const specificBrand = resolveSpecificBrand(lowerTitle, isOverlordShotgunCase);
    if (specificBrand) {
      const tier: DivisionIconTier = isExotic
        ? 'EXOTIC'
        : isNamed
          ? 'NAMED'
          : isPrototype
            ? 'PROTOTYPE'
            : 'HIGH_END';
      return makeResolution(specificBrand, tier);
    }
  }

  const genericSlot = isGenericSlotName(lowerTitle) && !isExotic && !isNamed && !isPrototype && !lowerRarity.includes('high');

  // 9. Weapons (all 7 weapon classes)
  const isWeaponCategory = lowerCat === 'weapon' || lowerSlot.includes('weapon');
  const weaponHint = WEAPON_HINTS.find(([needle]) => containsWord(lowerTitle, needle));
  const isPistolHint = PISTOL_NAME_HINTS.some((p) => containsWord(lowerTitle, p));
  const combinedWpn = `${lowerSlot} ${lowerCat} ${lowerRarity} ${lowerTitle}`;

  let weaponKind: AutoDivision2IconKind | null = null;
  if (isOverlordShotgunCase) weaponKind = 'WEAPON_SHOTGUN';
  else if (isPistolHint) weaponKind = 'WEAPON_PISTOL';
  else if (weaponHint) weaponKind = weaponHint[1];
  else if (isWeaponCategory || isExotic || isNamed || genericSlot) {
    if (/assault rifle|\bar\b/.test(combinedWpn)) weaponKind = 'WEAPON_AR';
    else if (/submachine|\bsmg\b/.test(combinedWpn)) weaponKind = 'WEAPON_SMG';
    else if (/light machine|\blmg\b/.test(combinedWpn)) weaponKind = 'WEAPON_LMG';
    else if (/marksman|\bmmr\b|sniper/.test(combinedWpn)) weaponKind = 'WEAPON_MMR';
    else if (/shotgun/.test(combinedWpn)) weaponKind = 'WEAPON_SHOTGUN';
    else if (/pistol|sidearm|revolver/.test(combinedWpn)) weaponKind = 'WEAPON_PISTOL';
    else if (/rifle/.test(combinedWpn)) weaponKind = 'WEAPON_RIFLE';
  }

  if (weaponKind) {
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isPrototype
          ? 'PROTOTYPE'
          : genericSlot
            ? 'STANDARD'
            : 'HIGH_END';
    return makeResolution(weaponKind, tier, { isPerfect, isExotic, isNamed });
  }

  // 10. Armor Slots (Mask, Chest, Holster, Backpack, Gloves, Kneepads)
  const armorHint = ARMOR_SLOT_HINTS.find(([needle]) => containsWord(lowerTitle, needle));
  let armorKind: AutoDivision2IconKind | null = armorHint ? armorHint[1] : null;
  if (!armorKind) {
    const slotCheck = `${lowerSlot} ${lowerTitle}`;
    if (/mask/.test(slotCheck)) armorKind = 'GEAR_MASK';
    else if (/chest|vest|body armor/.test(slotCheck)) armorKind = 'GEAR_CHEST';
    else if (/holster/.test(slotCheck)) armorKind = 'GEAR_HOLSTER';
    else if (/backpack|bag|pack/.test(slotCheck)) armorKind = 'GEAR_BACKPACK';
    else if (/gloves|gauntlets|knuckles/.test(slotCheck)) armorKind = 'GEAR_GLOVES';
    else if (/kneepad|knee pad/.test(slotCheck)) armorKind = 'GEAR_KNEEPADS';
  }

  if (armorKind) {
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isPrototype
          ? 'PROTOTYPE'
          : genericSlot
            ? 'STANDARD'
            : 'HIGH_END';
    return makeResolution(armorKind, tier, { isPerfect, isExotic, isNamed });
  }

  // 11. Brand Set fallback
  if (isBrandSet) {
    const brKind = resolveSpecificBrand(lowerTitle, isOverlordShotgunCase) ?? 'BRAND_SET';
    const tier: DivisionIconTier = isExotic
      ? 'EXOTIC'
      : isNamed
        ? 'NAMED'
        : isPrototype
          ? 'PROTOTYPE'
          : 'HIGH_END';
    return makeResolution(brKind, tier);
  }

  // 12. Specialization fallback
  const specFallback = resolveSpecializationIcon(allText);
  if (specFallback) return specFallback;

  // 13. Activities & Vendors
  const act = resolveActivityIcon(allText);
  if (act) return act;

  // 14. Rarity / default fallback
  if (isExotic) {
    return makeResolution('EXOTIC', 'EXOTIC');
  }
  if (isNamed) {
    return makeResolution('NAMED', 'NAMED');
  }
  if (isPrototype) {
    return makeResolution('PROTOTYPE', 'PROTOTYPE');
  }
  return makeResolution('SHD_DEFAULT', genericSlot ? 'STANDARD' : 'HIGH_END');
}
