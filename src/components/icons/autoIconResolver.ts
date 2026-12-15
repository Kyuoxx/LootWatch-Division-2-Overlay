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
import { supabase } from '../../services/supabase';

export type DivisionIconTier =
  | 'GEAR_SET'
  | 'HIGH_END'
  | 'EXOTIC'
  | 'PROTOTYPE'
  | 'SHD';

export interface AutoDivision2IconResolution {
  kind: AutoDivision2IconKind;
  tier: DivisionIconTier;
  accentColor: string;
  isPerfect: boolean;
  isPrototype: boolean;
  isExotic: boolean;
  isNamed: boolean;
}

// Exact Android LootWatch Division 2 Palette (from Color.kt)
export const TD2_COLORS = {
  gearSetEmerald: '#2ECC71',
  highEndGold: '#F39C12',
  exoticCoral: '#E74C3C',
  prototypeCyan: '#00E5FF',
  shdOrange: '#FF6B00',
  amber: '#FF7A1A',
  isacCyan: '#22D3EE',
  modRed: '#E53935',
  modBlue: '#1E88E5',
  modYellow: '#FDD835',
  modWeaponOrange: '#FF8F00',
  emeraldLight: '#34D399',
  purpleLight: '#A855F7',
  crimsonBright: '#EF4444',
  lightGold: '#FACC15',
  stasisBlue: '#3B82F6',
  travelerBright: '#60A5FA',
  perfectGold: '#EAB308',
} as const;

// All 30 Gear Set Emblem Rules (exact port of Division2AutoIconMapper.resolveSpecificGearSetEmblem)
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

function containsWord(haystack: string, needle: string): boolean {
  if (!needle) return false;
  if (needle.includes(' ')) return haystack.includes(needle);
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
}

function tierColor(tier: DivisionIconTier): string {
  switch (tier) {
    case 'GEAR_SET':
      return TD2_COLORS.gearSetEmerald;
    case 'EXOTIC':
      return TD2_COLORS.exoticCoral;
    case 'PROTOTYPE':
      return TD2_COLORS.prototypeCyan;
    case 'HIGH_END':
      return TD2_COLORS.highEndGold;
    default:
      return TD2_COLORS.shdOrange;
  }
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
    return {
      kind: 'MOD_SKILL_GENERIC',
      tier: 'SHD',
      accentColor: TD2_COLORS.amber,
      isPerfect: false,
      isPrototype: false,
      isExotic: false,
      isNamed: false,
    };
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
    return {
      kind,
      tier: 'HIGH_END',
      accentColor: TD2_COLORS.modWeaponOrange,
      isPerfect: false,
      isPrototype: false,
      isExotic: false,
      isNamed: false,
    };
  }

  // Gear Mods: Red (Offensive), Blue (Defensive), Yellow (Utility)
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

  const modColor =
    modKind === 'MOD_GEAR_DEFENSIVE'
      ? TD2_COLORS.modBlue
      : modKind === 'MOD_GEAR_UTILITY'
      ? TD2_COLORS.modYellow
      : TD2_COLORS.modRed;

  return {
    kind: modKind,
    tier: 'SHD',
    accentColor: modColor,
    isPerfect: false,
    isPrototype: false,
    isExotic: false,
    isNamed: false,
  };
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
    ? 'HIGH_END'
    : 'SHD';

  const accentColor = isExotic
    ? TD2_COLORS.exoticCoral
    : isGearSet
    ? TD2_COLORS.gearSetEmerald
    : isPerfect
    ? TD2_COLORS.perfectGold
    : TD2_COLORS.isacCyan;

  return {
    kind,
    tier,
    accentColor,
    isPerfect,
    isPrototype: false,
    isExotic,
    isNamed: isPerfect,
  };
}

function resolveSpecializationIcon(allText: string): AutoDivision2IconResolution | null {
  if (allText.includes('gunner') || allText.includes('minigun')) {
    return { kind: 'SPEC_GUNNER', tier: 'SHD', accentColor: TD2_COLORS.amber, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('firewall') || allText.includes('flamethrower') || allText.includes('k8-jetstream')) {
    return { kind: 'SPEC_FIREWALL', tier: 'SHD', accentColor: TD2_COLORS.exoticCoral, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('technician') || allText.includes('p-017')) {
    return { kind: 'SPEC_TECHNICIAN', tier: 'SHD', accentColor: TD2_COLORS.isacCyan, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('sharpshooter') || allText.includes('tac-50')) {
    return { kind: 'SPEC_SHARPSHOOTER', tier: 'SHD', accentColor: TD2_COLORS.lightGold, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('demolitionist') || allText.includes('m32a1')) {
    return { kind: 'SPEC_DEMOLITIONIST', tier: 'SHD', accentColor: TD2_COLORS.highEndGold, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('survivalist') || allText.includes('crossbow')) {
    return { kind: 'SPEC_SURVIVALIST', tier: 'SHD', accentColor: TD2_COLORS.gearSetEmerald, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  return null;
}

function resolveSkillIcon(lowerTitle: string, allText: string): AutoDivision2IconResolution | null {
  const s = `${lowerTitle} ${allText}`;
  let pair: [AutoDivision2IconKind, string] | null = null;

  if (s.includes('scanner pulse')) pair = ['SKILL_PULSE_SCANNER', TD2_COLORS.isacCyan];
  else if (s.includes('banshee')) pair = ['SKILL_PULSE_BANSHEE', TD2_COLORS.amber];
  else if (s.includes('jammer')) pair = ['SKILL_PULSE_JAMMER', TD2_COLORS.isacCyan];
  else if (s.includes('remote pulse')) pair = ['SKILL_PULSE_REMOTE', TD2_COLORS.isacCyan];
  else if (s.includes('achilles')) pair = ['SKILL_PULSE_ACHILLES', TD2_COLORS.exoticCoral];
  else if (s.includes('the howl') || containsWord(lowerTitle, 'howl')) pair = ['SKILL_PULSE_BANSHEE', TD2_COLORS.isacCyan];
  else if (containsWord(lowerTitle, 'pulse')) pair = ['SKILL_PULSE', TD2_COLORS.isacCyan];
  else if (s.includes('incinerator')) pair = ['SKILL_TURRET_INCINERATOR', TD2_COLORS.exoticCoral];
  else if (s.includes('sniper turret')) pair = ['SKILL_TURRET_SNIPER', TD2_COLORS.lightGold];
  else if (s.includes('artillery')) pair = ['SKILL_TURRET_ARTILLERY', TD2_COLORS.highEndGold];
  else if (s.includes('assault turret')) pair = ['SKILL_TURRET_ASSAULT', TD2_COLORS.amber];
  else if (containsWord(lowerTitle, 'turret')) pair = ['SKILL_TURRET', TD2_COLORS.amber];
  else if (s.includes('reviver')) pair = ['SKILL_HIVE_REVIVER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('restorer')) pair = ['SKILL_HIVE_RESTORER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('stinger')) pair = ['SKILL_HIVE_STINGER', TD2_COLORS.crimsonBright];
  else if (s.includes('booster')) pair = ['SKILL_HIVE_BOOSTER', TD2_COLORS.amber];
  else if (s.includes('artificer')) pair = ['SKILL_HIVE_ARTIFICER', TD2_COLORS.isacCyan];
  else if (s.includes('leech hive') || (s.includes('leech') && s.includes('hive'))) pair = ['SKILL_HIVE_STINGER', TD2_COLORS.gearSetEmerald];
  else if (containsWord(lowerTitle, 'hive')) pair = ['SKILL_HIVE', TD2_COLORS.gearSetEmerald];
  else if (s.includes('reinforcer')) pair = ['SKILL_CHEM_REINFORCER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('firestarter')) pair = ['SKILL_CHEM_FIRESTARTER', TD2_COLORS.exoticCoral];
  else if (s.includes('oxidizer')) pair = ['SKILL_CHEM_OXIDIZER', TD2_COLORS.purpleLight];
  else if (s.includes('riot foam')) pair = ['SKILL_CHEM_RIOT_FOAM', TD2_COLORS.isacCyan];
  else if (s.includes('chem launcher')) pair = ['SKILL_CHEM_LAUNCHER', TD2_COLORS.amber];
  else if (s.includes('striker drone')) pair = ['SKILL_DRONE_STRIKER', TD2_COLORS.amber];
  else if (s.includes('fixer drone')) pair = ['SKILL_DRONE_FIXER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('defender drone')) pair = ['SKILL_DRONE_DEFENDER', TD2_COLORS.stasisBlue];
  else if (s.includes('trophy system')) pair = ['SKILL_DRONE_DEFENDER', TD2_COLORS.isacCyan];
  else if (s.includes('gas bomber')) pair = ['SKILL_DRONE_BOMBARDIER', TD2_COLORS.purpleLight];
  else if (s.includes('bombardier')) pair = ['SKILL_DRONE_BOMBARDIER', TD2_COLORS.exoticCoral];
  else if (s.includes('tactician drone')) pair = ['SKILL_DRONE_TACTICIAN', TD2_COLORS.isacCyan];
  else if (containsWord(lowerTitle, 'drone')) pair = ['SKILL_DRONE', TD2_COLORS.isacCyan];
  else if (s.includes('blackout') && s.includes('seeker')) pair = ['SKILL_SEEKER_CLUSTER', TD2_COLORS.lightGold];
  else if (s.includes('cluster') && s.includes('seeker')) pair = ['SKILL_SEEKER_CLUSTER', TD2_COLORS.amber];
  else if (s.includes('airburst')) pair = ['SKILL_SEEKER_AIRBURST', TD2_COLORS.exoticCoral];
  else if (s.includes('mender')) pair = ['SKILL_SEEKER_MENDER', TD2_COLORS.gearSetEmerald];
  else if (s.includes('explosive seeker')) pair = ['SKILL_SEEKER_EXPLOSIVE', TD2_COLORS.amber];
  else if (s.includes('seeker')) pair = ['SKILL_SEEKER', TD2_COLORS.amber];
  else if (s.includes('crusader')) pair = ['SKILL_SHIELD_CRUSADER', TD2_COLORS.stasisBlue];
  else if (s.includes('bulwark')) pair = ['SKILL_SHIELD_BULWARK', TD2_COLORS.stasisBlue];
  else if (s.includes('deflector')) pair = ['SKILL_SHIELD_DEFLECTOR', TD2_COLORS.isacCyan];
  else if (s.includes('striker shield')) pair = ['SKILL_SHIELD_STRIKER', TD2_COLORS.exoticCoral];
  else if (s.includes('ballistic shield') || containsWord(lowerTitle, 'shield')) pair = ['SKILL_SHIELD', TD2_COLORS.stasisBlue];
  else if (s.includes('blinder')) pair = ['SKILL_FIREFLY_BLINDER', TD2_COLORS.lightGold];
  else if (s.includes('burster')) pair = ['SKILL_FIREFLY_BURSTER', TD2_COLORS.exoticCoral];
  else if (s.includes('demolisher')) pair = ['SKILL_FIREFLY_DEMOLISHER', TD2_COLORS.amber];
  else if (s.includes('firefly')) pair = ['SKILL_FIREFLY', TD2_COLORS.lightGold];
  else if (lowerTitle.includes('sticky') && lowerTitle.includes('emp')) pair = ['SKILL_STICKY_EMP', TD2_COLORS.isacCyan];
  else if (lowerTitle.includes('sticky') && lowerTitle.includes('burn')) pair = ['SKILL_STICKY_BURN', TD2_COLORS.exoticCoral];
  else if (containsWord(lowerTitle, 'sticky') || lowerTitle.includes('sticky bomb')) pair = ['SKILL_STICKY', TD2_COLORS.amber];
  else if (containsWord(lowerTitle, 'decoy')) pair = ['SKILL_DECOY', TD2_COLORS.isacCyan];
  else if (s.includes('shock trap')) pair = ['SKILL_TRAP_SHOCK', TD2_COLORS.isacCyan];
  else if (s.includes('repair trap')) pair = ['SKILL_TRAP_REPAIR', TD2_COLORS.gearSetEmerald];
  else if (s.includes('corrosive trap')) pair = ['SKILL_TRAP_SHRAPNEL', TD2_COLORS.purpleLight];
  else if (s.includes('shrapnel')) pair = ['SKILL_TRAP_SHRAPNEL', TD2_COLORS.exoticCoral];
  else if (containsWord(lowerTitle, 'trap')) pair = ['SKILL_TRAP', TD2_COLORS.amber];
  else if (s.includes('smart cover')) pair = ['SKILL_SMART_COVER', TD2_COLORS.travelerBright];

  if (!pair) return null;
  return {
    kind: pair[0],
    tier: 'SHD',
    accentColor: pair[1],
    isPerfect: false,
    isPrototype: false,
    isExotic: false,
    isNamed: false,
  };
}

function resolveActivityIcon(allText: string): AutoDivision2IconResolution | null {
  if (allText.includes('escalation')) {
    return { kind: 'ACTIVITY_ESCALATION', tier: 'PROTOTYPE', accentColor: TD2_COLORS.prototypeCyan, isPerfect: false, isPrototype: true, isExotic: false, isNamed: false };
  }
  if (allText.includes('countdown')) {
    return { kind: 'ACTIVITY_COUNTDOWN', tier: 'SHD', accentColor: TD2_COLORS.isacCyan, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('dark zone') || containsWord(allText, 'dz')) {
    return { kind: 'ACTIVITY_DARK_ZONE', tier: 'EXOTIC', accentColor: TD2_COLORS.purpleLight, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('incursion') || allText.includes('paradise lost') || allText.includes('broken rain')) {
    return { kind: 'ACTIVITY_INCURSION', tier: 'EXOTIC', accentColor: TD2_COLORS.exoticCoral, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('raid') || allText.includes('dark hours') || allText.includes('iron horse')) {
    return { kind: 'ACTIVITY_RAID', tier: 'EXOTIC', accentColor: TD2_COLORS.crimsonBright, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('summit')) {
    return { kind: 'ACTIVITY_SUMMIT', tier: 'SHD', accentColor: TD2_COLORS.travelerBright, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('descent')) {
    return { kind: 'ACTIVITY_DESCENT', tier: 'SHD', accentColor: TD2_COLORS.isacCyan, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('legendary') || allText.includes('stronghold')) {
    return { kind: 'ACTIVITY_LEGENDARY', tier: 'HIGH_END', accentColor: TD2_COLORS.lightGold, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('manhunt')) {
    return { kind: 'ACTIVITY_MANHUNT', tier: 'EXOTIC', accentColor: TD2_COLORS.amber, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  if (allText.includes('vendor') || allText.includes('cassie') || allText.includes('danny')) {
    return { kind: 'ACTIVITY_VENDOR', tier: 'HIGH_END', accentColor: TD2_COLORS.highEndGold, isPerfect: false, isPrototype: false, isExotic: false, isNamed: false };
  }
  return null;
}

/**
 * Full TypeScript port of Division2AutoIconMapper.resolve()
 * Maps every Division 2 weapon, exotic, named item, brand set, gear set, talent,
 * specialization, SHD skill/variant, mod, vendor, cache, and activity to its exact
 * Android vector emblem & color tier.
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
    lowerRarity.includes('named') ||
    lowerCat.includes('named') ||
    lowerSlot.includes('named');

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

  // 1. Prototype Caches & Loot Caches
  if (lowerCat === 'cache' || lowerTitle.includes('prototype') && lowerTitle.includes('cache')) {
    return {
      kind: 'PROTOTYPE',
      tier: 'PROTOTYPE',
      accentColor: TD2_COLORS.prototypeCyan,
      isPerfect: false,
      isPrototype: true,
      isExotic: false,
      isNamed: false,
    };
  }
  if (lowerTitle.includes('cache')) {
    const tier: DivisionIconTier = isExotic ? 'EXOTIC' : isPrototype ? 'PROTOTYPE' : 'HIGH_END';
    return {
      kind: 'LOOT_CACHE',
      tier,
      accentColor: tierColor(tier),
      isPerfect: false,
      isPrototype,
      isExotic,
      isNamed,
    };
  }

  // 2. Mods (Gear Mods Red/Blue/Yellow, Weapon Mods, Skill Mods)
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

  // 3. Talents (stripping Perfect / Perfectly prefixes!)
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

  // 4. Specializations
  if (lowerCat === 'specialization' || lowerRarity.includes('specialization')) {
    const spec = resolveSpecializationIcon(allText);
    if (spec) return spec;
  }

  // 5. Disambiguated SHD Skills (protecting Stinger LMG, Firestarter Pistol, CMMG Banshee SMG)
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

  // 6. Specific Gear Set Emblem (30 unique emblems!)
  if (isGearSet) {
    const gsKind = resolveSpecificGearSet(lowerTitle) ?? 'GEAR_SET';
    const tier: DivisionIconTier = isPrototype ? 'PROTOTYPE' : 'GEAR_SET';
    return {
      kind: gsKind,
      tier,
      accentColor: tierColor(tier),
      isPerfect: false,
      isPrototype,
      isExotic: false,
      isNamed: false,
    };
  }

  // 7. Specific Brand Set Emblem (38 unique emblems!) — only claim when an exact brand matches,
  // so Armor Slot names (Mask, Backpacks, Body Armor / Chest, Gloves, Holster, Kneepads) fall
  // through to Step 9 instead of collapsing into a generic BRAND_SET emblem.
  if (lowerCat === 'brand' || lowerRarity === 'brand set' || lowerSlot === '3-piece brand set') {
    const specificBrand = resolveSpecificBrand(lowerTitle, isOverlordShotgunCase);
    if (specificBrand) {
      const tier: DivisionIconTier = isPrototype ? 'PROTOTYPE' : 'HIGH_END';
      return {
        kind: specificBrand,
        tier,
        accentColor: tierColor(tier),
        isPerfect: false,
        isPrototype,
        isExotic: false,
        isNamed: false,
      };
    }
  }

  // 8. Weapons (all 7 weapon classes + 226 named/exotic/high-end hints)
  const isWeaponCategory = lowerCat === 'weapon' || lowerSlot.includes('weapon');
  const weaponHint = WEAPON_HINTS.find(([needle]) => containsWord(lowerTitle, needle));
  const isPistolHint = PISTOL_NAME_HINTS.some((p) => containsWord(lowerTitle, p));
  const combinedWpn = `${lowerSlot} ${lowerCat} ${lowerRarity} ${lowerTitle}`;

  let weaponKind: AutoDivision2IconKind | null = null;
  if (isOverlordShotgunCase) weaponKind = 'WEAPON_SHOTGUN';
  else if (isPistolHint) weaponKind = 'WEAPON_PISTOL';
  else if (weaponHint) weaponKind = weaponHint[1];
  else if (isWeaponCategory || isExotic) {
    if (/assault rifle|\bar\b/.test(combinedWpn)) weaponKind = 'WEAPON_AR';
    else if (/submachine|\bsmg\b/.test(combinedWpn)) weaponKind = 'WEAPON_SMG';
    else if (/light machine|\blmg\b/.test(combinedWpn)) weaponKind = 'WEAPON_LMG';
    else if (/marksman|\bmmr\b|sniper/.test(combinedWpn)) weaponKind = 'WEAPON_MMR';
    else if (/shotgun/.test(combinedWpn)) weaponKind = 'WEAPON_SHOTGUN';
    else if (/pistol|sidearm|revolver/.test(combinedWpn)) weaponKind = 'WEAPON_PISTOL';
    else if (/rifle/.test(combinedWpn)) weaponKind = 'WEAPON_RIFLE';
  }

  if (weaponKind) {
    const tier: DivisionIconTier = isExotic ? 'EXOTIC' : isPrototype ? 'PROTOTYPE' : 'HIGH_END';
    return {
      kind: weaponKind,
      tier,
      accentColor: tierColor(tier),
      isPerfect,
      isPrototype,
      isExotic,
      isNamed,
    };
  }

  // 9. Armor Slots (Mask, Chest, Holster, Backpack, Gloves, Kneepads + 117 named/exotic armor hints)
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
    const tier: DivisionIconTier = isExotic ? 'EXOTIC' : isPrototype ? 'PROTOTYPE' : 'HIGH_END';
    return {
      kind: armorKind,
      tier,
      accentColor: tierColor(tier),
      isPerfect,
      isPrototype,
      isExotic,
      isNamed,
    };
  }

  // 10. Brand Set emblem fallback (e.g. Targeted Loot banner showing a Brand name)
  if (isBrandSet) {
    const brKind = resolveSpecificBrand(lowerTitle, isOverlordShotgunCase) ?? 'BRAND_SET';
    const tier: DivisionIconTier = isPrototype ? 'PROTOTYPE' : 'HIGH_END';
    return {
      kind: brKind,
      tier,
      accentColor: tierColor(tier),
      isPerfect: false,
      isPrototype,
      isExotic: false,
      isNamed: false,
    };
  }

  // 11. Specialization fallback
  const specFallback = resolveSpecializationIcon(allText);
  if (specFallback) return specFallback;

  // 12. Activities & Vendors
  const act = resolveActivityIcon(allText);
  if (act) return act;

  // 13. Rarity / SHD default fallback
  if (isExotic) {
    return { kind: 'EXOTIC', tier: 'EXOTIC', accentColor: TD2_COLORS.exoticCoral, isPerfect: false, isPrototype: false, isExotic: true, isNamed: false };
  }
  if (isNamed) {
    return { kind: 'NAMED', tier: 'HIGH_END', accentColor: TD2_COLORS.highEndGold, isPerfect: false, isPrototype: false, isExotic: false, isNamed: true };
  }
  return {
    kind: 'SHD_DEFAULT',
    tier: 'SHD',
    accentColor: TD2_COLORS.shdOrange,
    isPerfect: false,
    isPrototype: false,
    isExotic: false,
    isNamed: false,
  };
}

const STORAGE_ICON_EXTENSIONS = ['png', 'webp', 'svg'] as const;

export function slugifyIconName(raw: string, separator: '-' | '_'): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, separator);

  const edgeRegex = separator === '-' ? /^-+|-+$/g : /^_+|_+$/g;
  return cleaned.replace(edgeRegex, '');
}

export function extractIconBasename(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  const noQuery = trimmed.split(/[?#]/)[0] ?? '';
  const segments = noQuery.split('/').filter(Boolean);
  const last = segments[segments.length - 1]?.trim();
  if (!last) return undefined;
  return last;
}

export function isUsableExternalIconUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\/prototrack\.gg\/icons\//i.test(trimmed)) {
    return undefined;
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

/**
 * Constructs prioritized public Supabase Storage icon candidate URLs (`${SUPABASE_URL}/storage/v1/object/public/icons/...`)
 * using explicit iconUrl basenames plus hyphenated and underscored lowercase slugs of the item name & ID.
 */
export function buildSupabaseIconCandidates(params: {
  name: string;
  itemId?: string;
  iconUrl?: string;
  supabaseUrl: string;
}): string[] {
  const cleanSupabase = params.supabaseUrl.trim().replace(/\/+$/, '');
  const baseBucketUrl = cleanSupabase
    ? `${cleanSupabase}/storage/v1/object/public/icons/`
    : '';

  const seen = new Set<string>();
  const addUrl = (url?: string) => {
    if (!url) return;
    if (!seen.has(url)) {
      seen.add(url);
    }
  };

  if (baseBucketUrl) {
    // 1. Explicit iconUrl filename (either already pointing at Supabase Storage or basename extraction)
    if (params.iconUrl) {
      const trimmedIcon = params.iconUrl.trim();
      if (trimmedIcon.startsWith(baseBucketUrl)) {
        addUrl(trimmedIcon);
      }
      const basename = extractIconBasename(trimmedIcon);
      if (basename) {
        if (/\.(png|webp|svg|jpe?g)$/i.test(basename)) {
          addUrl(`${baseBucketUrl}${encodeURIComponent(basename)}`);
        } else {
          for (const ext of STORAGE_ICON_EXTENSIONS) {
            addUrl(`${baseBucketUrl}${encodeURIComponent(basename)}.${ext}`);
          }
        }
      }
    }

    // 2. Slugified item name (full name, plus base name without parenthetical talent suffix if present)
    const nameVariants: string[] = [];
    const trimmedName = params.name.trim();
    if (trimmedName) {
      nameVariants.push(trimmedName);
      const parenMatch = trimmedName.match(/^(.+?)\s*\([^)]+\)\s*$/);
      if (parenMatch?.[1]?.trim()) {
        nameVariants.push(parenMatch[1].trim());
      }
    }

    const nameSlugs: string[] = [];
    for (const variant of nameVariants) {
      const hyphen = slugifyIconName(variant, '-');
      const underscore = slugifyIconName(variant, '_');
      if (hyphen && !nameSlugs.includes(hyphen)) nameSlugs.push(hyphen);
      if (underscore && !nameSlugs.includes(underscore)) nameSlugs.push(underscore);
    }

    for (const ext of STORAGE_ICON_EXTENSIONS) {
      for (const slug of nameSlugs) {
        addUrl(`${baseBucketUrl}${slug}.${ext}`);
      }
    }

    // 3. Slugified item ID (if provided)
    if (params.itemId?.trim()) {
      const rawId = params.itemId.trim();
      const idSlugs: string[] = [];
      const idHyphen = slugifyIconName(rawId, '-');
      const idUnderscore = slugifyIconName(rawId, '_');
      if (idHyphen && !idSlugs.includes(idHyphen)) idSlugs.push(idHyphen);
      if (idUnderscore && !idSlugs.includes(idUnderscore)) idSlugs.push(idUnderscore);

      for (const ext of STORAGE_ICON_EXTENSIONS) {
        for (const slug of idSlugs) {
          addUrl(`${baseBucketUrl}${slug}.${ext}`);
        }
      }
    }
  }

  // 4. Optional usable external remote URL fallback (excluding dead legacy prototrack.gg/icons/)
  const externalFallback = isUsableExternalIconUrl(params.iconUrl);
  if (externalFallback) {
    addUrl(externalFallback);
  }

  return Array.from(seen);
}

// =========================================================================
// SUPABASE STORAGE (`icons` BUCKET) STARTUP INDEX & NORMALIZED MATCHING
// =========================================================================

export type SupabaseIconBucketState = 'idle' | 'loading' | 'ready' | 'blocked';

const IMAGE_FILE_EXT_RE = /\.(png|webp|svg|jpe?g)$/i;

export function normalizeAlnumIconKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

let bucketIndexState: SupabaseIconBucketState = 'idle';
let bucketIndexPromise: Promise<SupabaseIconBucketState> | null = null;
const bucketIconUrlMap = new Map<string, string>();
const bucketIndexListeners = new Set<() => void>();

function notifyBucketIndexListeners(): void {
  for (const listener of bucketIndexListeners) {
    try {
      listener();
    } catch {
      // ignore listener error
    }
  }
}

export function getSupabaseIconBucketState(): SupabaseIconBucketState {
  return bucketIndexState;
}

export function getSupabaseIconBucketCount(): number {
  return bucketIconUrlMap.size;
}

export function subscribeSupabaseIconIndex(listener: () => void): () => void {
  bucketIndexListeners.add(listener);
  return () => {
    bucketIndexListeners.delete(listener);
  };
}

function registerBucketFile(exactPath: string, fileName: string): void {
  if (!supabase) return;
  const { data } = supabase.storage.from('icons').getPublicUrl(exactPath);
  const publicUrl = data?.publicUrl;
  if (!publicUrl) return;

  const isPng = /\.png$/i.test(fileName);
  const baseNoExt = fileName.replace(IMAGE_FILE_EXT_RE, '');
  const baseKey = normalizeAlnumIconKey(baseNoExt);
  if (baseKey) {
    const existing = bucketIconUrlMap.get(baseKey);
    if (!existing || (isPng && !/\.png$/i.test(existing))) {
      bucketIconUrlMap.set(baseKey, publicUrl);
    }
  }

  const fullPathNoExt = exactPath.replace(IMAGE_FILE_EXT_RE, '');
  const fullPathKey = normalizeAlnumIconKey(fullPathNoExt);
  if (fullPathKey && fullPathKey !== baseKey && !bucketIconUrlMap.has(fullPathKey)) {
    bucketIconUrlMap.set(fullPathKey, publicUrl);
  }
}

async function listBucketFolderRecursive(
  prefix: string,
  depth: number
): Promise<{ hadError: boolean }> {
  if (!supabase) return { hadError: true };

  const subfolders: string[] = [];
  let offset = 0;
  const pageSize = 1000;

  for (let page = 0; page < 5; page += 1) {
    const { data, error } = await supabase.storage
      .from('icons')
      .list(prefix, { limit: pageSize, offset });

    if (error) {
      return { hadError: true };
    }
    if (!data || data.length === 0) {
      break;
    }

    for (const entry of data) {
      const name = entry.name?.trim();
      if (!name || name === '.emptyFolderPlaceholder') continue;
      const exactPath = prefix ? `${prefix}/${name}` : name;
      const hasImageExt = IMAGE_FILE_EXT_RE.test(name);
      const isFolder =
        !hasImageExt && (entry.id === null || entry.metadata === null);

      if (isFolder) {
        if (depth < 2) {
          subfolders.push(exactPath);
        }
      } else if (hasImageExt || entry.id !== null) {
        registerBucketFile(exactPath, name);
      }
    }

    if (data.length < pageSize) {
      break;
    }
    offset += pageSize;
  }

  if (subfolders.length > 0) {
    await Promise.all(
      subfolders.map((sub) => listBucketFolderRecursive(sub, depth + 1))
    );
  }

  return { hadError: false };
}

/**
 * Fetches the live file index from Supabase Storage (`icons` bucket + top-level subfolders)
 * once on app startup. Falls back smoothly to direct public URL candidates if Storage RLS
 * blocks `list()`.
 */
export function ensureSupabaseIconBucketIndex(): Promise<SupabaseIconBucketState> {
  if (bucketIndexState === 'ready' || bucketIndexState === 'blocked') {
    return Promise.resolve(bucketIndexState);
  }
  if (bucketIndexPromise) {
    return bucketIndexPromise;
  }

  if (!supabase) {
    bucketIndexState = 'blocked';
    return Promise.resolve('blocked');
  }

  bucketIndexState = 'loading';
  bucketIndexPromise = listBucketFolderRecursive('', 0)
    .then(({ hadError }) => {
      if (bucketIconUrlMap.size > 0) {
        bucketIndexState = 'ready';
      } else {
        // If Storage RLS blocks anonymous `list()`, Supabase may return [] without an error.
        // Treating empty index as 'blocked' ensures direct public URL candidate fallback still runs.
        bucketIndexState = hadError || bucketIconUrlMap.size === 0 ? 'blocked' : 'ready';
      }
      notifyBucketIndexListeners();
      return bucketIndexState;
    })
    .catch(() => {
      bucketIndexState = bucketIconUrlMap.size > 0 ? 'ready' : 'blocked';
      notifyBucketIndexListeners();
      return bucketIndexState;
    });

  return bucketIndexPromise;
}

const CATALOG_ID_PREFIX_RE =
  /^(?:exotic|weapon|namedgear|named|gearset|gear|brand|talent|skill|spec|specialization|gearmod|weaponmod|skillmod|mod|cache)[_-]+/i;

function findBrandOrSetKeyHint(rawName: string): string[] {
  const lower = normalizeIconText(rawName);
  const hints: string[] = [];

  for (const gs of KNOWN_GEAR_SET_HINTS) {
    if (lower.includes(gs)) {
      const k = normalizeAlnumIconKey(gs);
      if (k && !hints.includes(k)) hints.push(k);
    }
  }
  for (const br of KNOWN_BRAND_SET_HINTS) {
    if (lower.includes(br)) {
      const k = normalizeAlnumIconKey(br);
      if (k && !hints.includes(k)) hints.push(k);
    }
  }
  return hints;
}

/**
 * Resolves a matching public Supabase Storage URL from the live `icons` bucket index
 * by normalizing item name, ID, brand/gear set name, and explicit `iconUrl` basename.
 */
export function resolveIndexedSupabaseIconUrl(params: {
  name: string;
  itemId?: string;
  iconUrl?: string;
  failedUrls?: Set<string>;
}): string | null {
  if (bucketIconUrlMap.size === 0) return null;

  const lookupKeys: string[] = [];
  const pushKey = (raw?: string) => {
    if (!raw) return;
    const norm = normalizeAlnumIconKey(raw);
    if (norm && !lookupKeys.includes(norm)) {
      lookupKeys.push(norm);
    }
  };

  // 1. Explicit iconUrl filename basename
  if (params.iconUrl) {
    const base = extractIconBasename(params.iconUrl);
    if (base) {
      pushKey(base.replace(IMAGE_FILE_EXT_RE, ''));
    }
  }

  // 2. Item name (exact, stripped quantity like "4pc ", stripped "(Talent)", stripped leading "The ")
  const strippedQty = params.name.replace(/^\s*\d+(?:x|pc)\s+/i, '').trim();
  pushKey(strippedQty);
  const parenMatch = strippedQty.match(/^(.+?)\s*\([^)]+\)\s*$/);
  if (parenMatch?.[1]) {
    pushKey(parenMatch[1]);
  }
  if (/^the\s+/i.test(strippedQty)) {
    pushKey(strippedQty.replace(/^the\s+/i, ''));
  }

  // 3. Item ID (raw & without common catalog prefix)
  if (params.itemId?.trim()) {
    const cleanId = params.itemId.trim();
    pushKey(cleanId);
    const unprefixed = cleanId.replace(CATALOG_ID_PREFIX_RE, '');
    if (unprefixed !== cleanId) {
      pushKey(unprefixed);
    }
  }

  // 4. Matched Brand or Gear Set name hint (e.g. "Striker's Holster" -> "striker")
  for (const hintKey of findBrandOrSetKeyHint(strippedQty)) {
    if (!lookupKeys.includes(hintKey)) {
      lookupKeys.push(hintKey);
    }
  }

  for (const key of lookupKeys) {
    const url = bucketIconUrlMap.get(key);
    if (url && !params.failedUrls?.has(url)) {
      return url;
    }
  }

  return null;
}


