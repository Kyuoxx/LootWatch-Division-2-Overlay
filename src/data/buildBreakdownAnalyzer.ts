import { FULL_DIVISION2_CATALOG } from '../data';
import { SKILL_VARIATIONS_BY_ID } from './skillVariations';
import type {
  BuildRecord,
  CatalogCategory,
  DivisionCatalogItem,
} from '../types/lootwatch';

export type CoreColor = 'red' | 'blue' | 'yellow' | 'tri';

export interface AnalyzedModItem {
  label: string;
  catalogItem: DivisionCatalogItem;
}

export interface AnalyzedWeaponSlot {
  slotLabel: 'Primary Weapon' | 'Secondary Weapon' | 'Sidearm';
  name: string;
  empty: boolean;
  category: CatalogCategory;
  rarity: string;
  weaponClass: string;
  coreAttribute: string;
  minorAttributes: string[];
  talentName?: string;
  talentDescription?: string;
  mods: string[];
  catalogItem?: DivisionCatalogItem;
  modItems: AnalyzedModItem[];
}

export interface AnalyzedArmorSlot {
  slotLabel: 'Mask' | 'Backpack' | 'Chest' | 'Gloves' | 'Holster' | 'Kneepads';
  name: string;
  empty: boolean;
  category: CatalogCategory;
  rarity: string;
  brandOrSetName?: string;
  isGearSet: boolean;
  coreColor: CoreColor;
  coreLabel: string;
  minorAttributes: string[];
  talentName?: string;
  talentDescription?: string;
  equippedMod?: string;
  catalogItem?: DivisionCatalogItem;
  equippedModItem?: AnalyzedModItem;
}

export interface AnalyzedSkillSlot {
  slotNumber: 1 | 2;
  name: string;
  familyName: string;
  empty: boolean;
  description: string;
  mods: Array<{ slot: string; name: string; value: string }>;
}

export interface ActiveSetBonus {
  name: string;
  type: 'brand' | 'gear_set';
  equippedCount: number;
  effectiveCount: number;
  viaNinjaBike: boolean;
  tiers: Array<{
    tierLabel: string;
    effect: string;
    unlocked: boolean;
  }>;
}

export interface TalentSynergyItem {
  source: string;
  talentName: string;
  summary: string;
}

export interface AnalyzedBuildBreakdown {
  weapons: AnalyzedWeaponSlot[];
  armor: AnalyzedArmorSlot[];
  specialization: {
    name: string;
    description: string;
    signaturePerk: string;
  };
  skills: AnalyzedSkillSlot[];
  activeBrands: ActiveSetBonus[];
  activeGearSets: ActiveSetBonus[];
  hasNinjaBike: boolean;
  hasMemento: boolean;
  talentSynergies: TalentSynergyItem[];
  synergyHeadline: string;
}

function normalize(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripParenthetical(raw: string): { base: string; paren?: string } {
  const m = raw.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (!m) return { base: raw.trim() };
  return { base: m[1].trim(), paren: m[2].trim() };
}

function findCatalogMatch(rawName?: string): DivisionCatalogItem | undefined {
  if (!rawName?.trim()) return undefined;
  const { base } = stripParenthetical(rawName);
  const normBase = normalize(base);
  const normFull = normalize(rawName);

  // Exact name match first
  const exact = FULL_DIVISION2_CATALOG.find(
    (item) => normalize(item.name) === normFull || normalize(item.name) === normBase
  );
  if (exact) return exact;

  // Strip armor slot words like "Striker's Holster" -> "Striker's Battlegear"
  const withoutSlot = normBase
    .replace(/\b(mask|chest|vest|backpack|pack|bag|gloves|holster|kneepads|knee pads)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutSlot.length >= 3) {
    const bySetOrBrand = FULL_DIVISION2_CATALOG.find(
      (item) =>
        (item.category === 'gear_set' || item.category === 'brand') &&
        (normalize(item.name).includes(withoutSlot) ||
          withoutSlot.includes(normalize(item.name).split(' ')[0]))
    );
    if (bySetOrBrand) return bySetOrBrand;

    const byPartial = FULL_DIVISION2_CATALOG.find(
      (item) =>
        item.category !== 'talent' &&
        (normalize(item.name).includes(withoutSlot) ||
          withoutSlot.includes(normalize(item.name)))
    );
    if (byPartial) return byPartial;
  }

  return undefined;
}

function findTalentMatch(talentName?: string): DivisionCatalogItem | undefined {
  if (!talentName?.trim()) return undefined;
  const target = normalize(talentName);
  return FULL_DIVISION2_CATALOG.find(
    (i) =>
      i.category === 'talent' &&
      (normalize(i.name) === target ||
        (i.perfectName && normalize(i.perfectName) === target) ||
        normalize(i.name).includes(target))
  );
}

function defaultWeaponMods(weaponClass: string, isExotic: boolean): string[] {
  if (isExotic) {
    return ['Fixed Exotic Optic', 'Fixed Exotic Magazine', 'Fixed Exotic Underbarrel', 'Fixed Exotic Muzzle'];
  }
  const lower = weaponClass.toLowerCase();
  if (lower.includes('marksman') || lower.includes('mmr')) {
    return ['Digital / CQBSS 8x (+30% HSD)', 'Precision 7.62 Mag (+7% HSD)', 'Compact Laser (+5% CHC)', 'Omega Rifle Suppressor (+20% Stab)'];
  }
  if (lower.includes('shotgun')) {
    return ['Rugged Mini Reflex (+5% CHC)', 'Tightly Packed Drum (+10% CHC)', 'Linked Laser / Laser Pointer (+5% CHC)', 'Muzzle Brake (+5% CHD)'];
  }
  if (lower.includes('smg') || lower.includes('submachine')) {
    return ['Rugged Mini Reflex (+5% CHC)', 'Extended 9mm / .45 Mag (+20 Rds)', 'Angled Grip (+10% Stab)', 'Loud Vent Brake (+5% CHD)'];
  }
  if (lower.includes('pistol')) {
    return ['Mini Reflex (+5% CHC)', 'Extended Pistol Mag (+11 Rds)', 'Small Laser Pointer (+5% CHC)', 'Osprey .45 Suppressor (+5% CHC)'];
  }
  return ['EXPS3 Holo (+5% CHC)', 'Sturdy Extended Mag (+20 Rds)', 'Laser Pointer / Angled Grip (+5% CHC)', 'Muzzle Brake (+5% CHD)'];
}

function resolveWeaponModCatalogItem(
  modLabel: string,
  weaponClass: string,
  idx: number
): DivisionCatalogItem {
  const baseName = modLabel.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const normMod = normalize(baseName);
  const existing = FULL_DIVISION2_CATALOG.find(
    (c) =>
      c.category === 'weapon_mod' &&
      (normalize(c.name) === normMod ||
        normMod.includes(normalize(c.name)) ||
        normalize(c.name).includes(normMod))
  );
  if (existing) return existing;

  const bonusMatch = modLabel.match(/\(([^)]+)\)/);
  const bonusVal = bonusMatch?.[1] ?? '+5.0% Critical Hit Chance';
  const slotNames = ['Optic', 'Magazine', 'Underbarrel', 'Muzzle'];
  const slotName = slotNames[idx] ?? 'Weapon Mod';
  const isRed = /chc|chd|hsd|dmg|crit|headshot/i.test(bonusVal);

  return {
    id: `build-wmod-${idx}-${normMod.replace(/\s+/g, '-')}`,
    name: baseName,
    category: 'weapon_mod',
    subtype: `${slotName} Attachment (${weaponClass})`,
    slot: slotName,
    rarity: 'Weapon Mod',
    modColor: isRed ? 'red' : 'blue',
    maxLv40Roll: bonusVal,
    stats: [
      { label: 'Attachment Slot', value: slotName },
      { label: 'Stat Bonus', value: bonusVal },
    ],
    description: `${slotName} attachment tuned for ${weaponClass} builds (${bonusVal}).`,
    obtainGuide: 'Crafted at the Crafting Bench via Control Point Level 3+ blueprints or SHD Projects.',
    dropLocations: ['Control Points (Alert 3+)', 'Crafting Bench Blueprints'],
    tags: ['Weapon Mod', slotName, weaponClass],
  };
}

function resolveGearModCatalogItem(
  modLabel: string,
  role: BuildRecord['role']
): DivisionCatalogItem {
  const baseName = modLabel.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const lower = modLabel.toLowerCase();
  const modColor: 'red' | 'blue' | 'yellow' = lower.includes('(blue)')
    ? 'blue'
    : lower.includes('(yellow)')
      ? 'yellow'
      : 'red';
  const existing = FULL_DIVISION2_CATALOG.find(
    (c) =>
      c.category === 'gear_mod' &&
      (c.modColor === modColor ||
        normalize(baseName).includes(normalize(c.name)) ||
        normalize(c.name).includes(normalize(baseName)))
  );
  if (existing) {
    return {
      ...existing,
      name: baseName,
      maxLv40Roll: baseName,
      modColor,
    };
  }
  return {
    id: `build-gmod-${modColor}-${role.toLowerCase()}`,
    name: baseName,
    category: 'gear_mod',
    subtype: `${modColor.toUpperCase()} Protocol Gear Mod`,
    slot: 'Gear Mod',
    rarity: 'Gear Mod',
    modColor,
    maxLv40Roll: baseName,
    stats: [
      { label: 'Mod Protocol', value: `${modColor.toUpperCase()} Defensive / Offensive` },
      { label: 'Max Lv.40 Roll', value: baseName },
    ],
    description: `Equipped ${modColor.toUpperCase()} Gear Mod providing ${baseName} for ${role} builds.`,
    obtainGuide: 'Target Gear System & Protocol Mods in Countdown, The Summit, or Open World Targeted Loot.',
    dropLocations: ['Countdown (Mods Target)', 'The Summit', 'Dark Zone'],
    tags: ['Gear Mod', modColor, role],
  };
}

function analyzeWeapon(
  slotLabel: 'Primary Weapon' | 'Secondary Weapon' | 'Sidearm',
  rawName: string | undefined,
  role: BuildRecord['role']
): AnalyzedWeaponSlot {
  if (!rawName?.trim()) {
    return {
      slotLabel,
      name: 'Empty Slot',
      empty: true,
      category: 'weapon',
      rarity: 'Unassigned',
      weaponClass: slotLabel === 'Sidearm' ? 'Pistol' : 'Weapon',
      coreAttribute: '—',
      minorAttributes: [],
      mods: [],
      modItems: [],
    };
  }

  const { base, paren } = stripParenthetical(rawName);
  const item = findCatalogMatch(rawName);
  const isExotic = item?.rarity === 'Exotic';
  const weaponClass = item?.subtype || (slotLabel === 'Sidearm' ? 'Pistol' : 'Assault Rifle');
  const coreAttr =
    item?.stats?.find((s) => s.label.toLowerCase().includes('core'))?.value ||
    (weaponClass.toLowerCase().includes('smg')
      ? '+15.0% SMG Damage'
      : weaponClass.toLowerCase().includes('shotgun')
      ? '+15.0% Shotgun Damage'
      : weaponClass.toLowerCase().includes('lmg')
      ? '+15.0% LMG Damage'
      : weaponClass.toLowerCase().includes('marksman')
      ? '+15.0% MMR Damage'
      : weaponClass.toLowerCase().includes('pistol')
      ? '+15.0% Pistol Damage'
      : '+15.0% Assault Rifle Damage');

  const secondAttr =
    weaponClass.toLowerCase().includes('smg')
      ? '+21.0% Critical Hit Chance'
      : weaponClass.toLowerCase().includes('shotgun')
      ? '+12.0% Damage to Armor'
      : weaponClass.toLowerCase().includes('lmg')
      ? '+12.0% DTTOC'
      : weaponClass.toLowerCase().includes('marksman')
      ? '+111.0% Headshot Damage'
      : '+21.0% Health Damage';

  const thirdAttr =
    role === 'Skill'
      ? '+10.0% DTTOC (or +1 Skill Tier on Kard)'
      : '+10.0% Damage to Targets Out of Cover';

  const resolvedTalentName = paren || item?.talentName;
  const talentEntry = findTalentMatch(resolvedTalentName);
  const mods = defaultWeaponMods(weaponClass, isExotic);
  const modItems: AnalyzedModItem[] = mods.map((m, idx) => ({
    label: m,
    catalogItem: resolveWeaponModCatalogItem(m, weaponClass, idx),
  }));

  const catalogItem: DivisionCatalogItem = item
    ? {
        ...item,
        talentName: resolvedTalentName ?? item.talentName,
      }
    : {
        id: `build-weapon-${normalize(base).replace(/\s+/g, '-')}`,
        name: base,
        category: 'weapon',
        subtype: weaponClass,
        slot: 'Weapon',
        rarity: 'High-End',
        stats: [
          { label: 'Core Attribute', value: coreAttr },
          { label: '2nd Attribute', value: secondAttr },
          { label: '3rd Attribute', value: thirdAttr },
        ],
        talentName: resolvedTalentName,
        description:
          talentEntry?.description ||
          `Level 40 High-End ${weaponClass} configured for ${role} loadouts.`,
        obtainGuide: `Targeted ${weaponClass} Loot in Countdown, The Summit, or Open World.`,
        dropLocations: ['Countdown', 'The Summit', 'Open World Targeted Loot'],
        tags: ['Weapon', weaponClass, role],
      };

  return {
    slotLabel,
    name: base,
    empty: false,
    category: item?.category ?? (isExotic ? 'exotic' : 'weapon'),
    rarity: item?.rarity ?? 'High-End',
    weaponClass,
    coreAttribute: coreAttr,
    minorAttributes: [secondAttr, thirdAttr],
    talentName: resolvedTalentName,
    talentDescription: talentEntry?.description || (isExotic ? item?.description : undefined),
    mods,
    catalogItem,
    modItems,
  };
}

function inferBrandOrSet(item: DivisionCatalogItem | undefined, rawName: string): DivisionCatalogItem | undefined {
  if (!item) return undefined;
  if (item.category === 'brand' || item.category === 'gear_set') return item;

  // Named gear pieces belong to a specific brand set — locate the brand via tags/description/obtainGuide
  if (item.category === 'named_gear') {
    const searchBlob = normalize(`${item.subtype} ${item.obtainGuide} ${item.description} ${rawName}`);
    return FULL_DIVISION2_CATALOG.find(
      (c) =>
        (c.category === 'brand' || c.category === 'gear_set') &&
        searchBlob.includes(normalize(c.name.split(' ')[0])) &&
        normalize(c.name).split(' ')[0].length >= 4
    );
  }
  return undefined;
}

function defaultGearModForRole(role: BuildRecord['role']): string {
  if (role === 'Tank') return '+13.0% Protection from Elites (Blue)';
  if (role === 'Skill') return '+12.0% Skill Haste (Yellow)';
  if (role === 'Healer') return '+20.0% Repair Skills (Yellow)';
  return '+12.0% Critical Hit Damage (Red)';
}

function defaultMinorsForRole(
  role: BuildRecord['role'],
  isGearSet: boolean,
  item?: DivisionCatalogItem
): string[] {
  if (item?.rarity === 'Exotic') {
    const fixed = item.stats?.filter((s) => s.label === 'Fixed').map((s) => s.value) ?? [];
    if (fixed.length > 0) return fixed;
  }
  if (role === 'Skill') {
    return isGearSet ? ['+10.0% Skill Damage'] : ['+10.0% Skill Damage', '+12.0% Skill Haste'];
  }
  if (role === 'Healer') {
    return isGearSet ? ['+20.0% Repair Skills'] : ['+20.0% Repair Skills', '+12.0% Skill Haste'];
  }
  if (role === 'Tank') {
    return isGearSet ? ['+10.0% Hazard Protection'] : ['+10.0% Hazard Protection', '+4,925 Armor Regen'];
  }
  return isGearSet
    ? ['+12.0% Critical Hit Damage']
    : ['+6.0% Critical Hit Chance', '+12.0% Critical Hit Damage'];
}

function analyzeSkill(slotNumber: 1 | 2, rawName?: string): AnalyzedSkillSlot {
  if (!rawName?.trim()) {
    return {
      slotNumber,
      name: 'Unassigned Skill',
      familyName: 'SHD Skill',
      empty: true,
      description: 'Assign a Division 2 Skill variant in the Build Editor.',
      mods: [],
    };
  }
  const norm = normalize(rawName);

  for (const [skillId, variants] of Object.entries(SKILL_VARIATIONS_BY_ID)) {
    const familyName = skillId
      .replace(/^shd_/, '')
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    const fNorm = normalize(familyName);

    for (const variant of variants) {
      const vNorm = normalize(variant.name);
      if (
        vNorm === norm ||
        norm.includes(vNorm) ||
        vNorm.includes(norm) ||
        (norm.includes(vNorm.split(' ')[0]) && norm.includes(fNorm.split(' ')[0]))
      ) {
        return {
          slotNumber,
          name: variant.name,
          familyName,
          empty: false,
          description: variant.description,
          mods: variant.availableMods.slice(0, 3).map((m) => ({
            slot: m.slot,
            name: m.name,
            value: m.maxBonus,
          })),
        };
      }
    }
    if (norm.includes(fNorm)) {
      const fallbackVariant = variants[0];
      return {
        slotNumber,
        name: rawName.trim(),
        familyName,
        empty: false,
        description: fallbackVariant?.description || `Equipped ${familyName} SHD skill.`,
        mods: (fallbackVariant?.availableMods ?? []).slice(0, 3).map((m) => ({
          slot: m.slot,
          name: m.name,
          value: m.maxBonus,
        })),
      };
    }
  }

  return {
    slotNumber,
    name: rawName.trim(),
    familyName: 'SHD Skill',
    empty: false,
    description: 'Equipped Division 2 SHD tactical skill.',
    mods: [],
  };
}

export function analyzeBuildBreakdown(build: BuildRecord): AnalyzedBuildBreakdown {
  const weapons: AnalyzedWeaponSlot[] = [
    analyzeWeapon('Primary Weapon', build.primary_weapon, build.role),
    analyzeWeapon('Secondary Weapon', build.secondary_weapon, build.role),
    analyzeWeapon('Sidearm', build.sidearm, build.role),
  ];

  // Distribute declared cores across the 6 armor slots
  const corePool: CoreColor[] = [];
  for (let i = 0; i < Math.min(6, Math.max(0, build.core_red)); i++) corePool.push('red');
  for (let i = 0; i < Math.min(6 - corePool.length, Math.max(0, build.core_blue)); i++) corePool.push('blue');
  for (let i = 0; i < Math.min(6 - corePool.length, Math.max(0, build.core_yellow)); i++) corePool.push('yellow');
  while (corePool.length < 6) corePool.push('red');

  const rawSlots: Array<{
    slotLabel: AnalyzedArmorSlot['slotLabel'];
    raw?: string;
    hasModSlot: boolean;
  }> = [
    { slotLabel: 'Mask', raw: build.mask, hasModSlot: true },
    { slotLabel: 'Backpack', raw: build.backpack, hasModSlot: true },
    { slotLabel: 'Chest', raw: build.chest, hasModSlot: true },
    { slotLabel: 'Gloves', raw: build.gloves, hasModSlot: false },
    { slotLabel: 'Holster', raw: build.holster, hasModSlot: false },
    { slotLabel: 'Kneepads', raw: build.kneepads, hasModSlot: false },
  ];

  let hasNinjaBike = false;
  let hasMemento = false;
  const brandCounts = new Map<string, { catalog: DivisionCatalogItem; count: number }>();
  const gearSetCounts = new Map<string, { catalog: DivisionCatalogItem; count: number }>();

  const armor: AnalyzedArmorSlot[] = rawSlots.map((slotDef, idx) => {
    if (!slotDef.raw?.trim()) {
      return {
        slotLabel: slotDef.slotLabel,
        name: 'Empty Slot',
        empty: true,
        category: 'brand',
        rarity: 'Unassigned',
        isGearSet: false,
        coreColor: corePool[idx],
        coreLabel: '—',
        minorAttributes: [],
      };
    }

    const { base, paren } = stripParenthetical(slotDef.raw);
    const matched = findCatalogMatch(slotDef.raw);
    const lowerBase = normalize(base);

    const isMemento = lowerBase === 'memento';
    const isNinja = lowerBase.includes('ninjabike') && slotDef.slotLabel === 'Backpack';
    if (isMemento) hasMemento = true;
    if (isNinja) hasNinjaBike = true;

    const brandOrSet = inferBrandOrSet(matched, slotDef.raw);
    if (brandOrSet) {
      if (brandOrSet.category === 'gear_set') {
        const entry = gearSetCounts.get(brandOrSet.id);
        gearSetCounts.set(brandOrSet.id, {
          catalog: brandOrSet,
          count: (entry?.count ?? 0) + 1,
        });
      } else if (brandOrSet.category === 'brand') {
        const entry = brandCounts.get(brandOrSet.id);
        brandCounts.set(brandOrSet.id, {
          catalog: brandOrSet,
          count: (entry?.count ?? 0) + 1,
        });
      }
    }

    const isGearSet = matched?.category === 'gear_set' || brandOrSet?.category === 'gear_set';

    let coreColor: CoreColor = corePool[idx];
    let coreLabel =
      coreColor === 'red'
        ? '+15.0% Weapon Damage'
        : coreColor === 'blue'
        ? '+170,000 Armor'
        : '+1 Skill Tier';

    if (isMemento || isNinja) {
      coreColor = 'tri';
      coreLabel = '+15% WD · +170k Armor · +1 Skill Tier';
    } else if (matched?.stats) {
      const coreStat = matched.stats.find((s) => s.label.toLowerCase() === 'core')?.value;
      if (coreStat) {
        const cl = coreStat.toLowerCase();
        if (cl.includes('armor')) {
          coreColor = 'blue';
          coreLabel = '+170,000 Armor';
        } else if (cl.includes('skill')) {
          coreColor = 'yellow';
          coreLabel = '+1 Skill Tier';
        } else if (cl.includes('weapon')) {
          coreColor = 'red';
          coreLabel = '+15.0% Weapon Damage';
        }
      }
    }

    const talentName =
      paren ||
      (slotDef.slotLabel === 'Chest' || slotDef.slotLabel === 'Backpack' || matched?.rarity === 'Exotic'
        ? matched?.talentName
        : undefined);
    const talentCatalog = findTalentMatch(talentName);
    const minorAttributes = defaultMinorsForRole(build.role, isGearSet, matched);
    const equippedMod = slotDef.hasModSlot ? defaultGearModForRole(build.role) : undefined;
    const equippedModItem = equippedMod
      ? {
          label: equippedMod,
          catalogItem: resolveGearModCatalogItem(equippedMod, build.role),
        }
      : undefined;

    const catalogItem: DivisionCatalogItem = matched
      ? {
          ...matched,
          name: base || matched.name,
          slot: slotDef.slotLabel,
          talentName: talentName ?? matched.talentName,
        }
      : {
          id: `build-armor-${slotDef.slotLabel.toLowerCase()}-${normalize(base).replace(/\s+/g, '-')}`,
          name: base,
          category: isGearSet ? 'gear_set' : 'brand',
          subtype: slotDef.slotLabel,
          slot: slotDef.slotLabel,
          rarity: isGearSet ? 'Gear Set' : 'High-End',
          stats: [
            { label: 'Core', value: coreLabel },
            ...minorAttributes.map((m, i) => ({
              label: `Minor ${i + 1}`,
              value: m,
            })),
          ],
          talentName,
          description:
            talentCatalog?.description ||
            `${slotDef.slotLabel} piece configured with ${coreLabel}.`,
          obtainGuide: `Farm ${brandOrSet?.name ?? base} Targeted Loot in Countdown or The Summit.`,
          dropLocations: ['Countdown', 'The Summit', 'Open World Targeted Loot'],
          tags: [slotDef.slotLabel, build.role],
        };

    return {
      slotLabel: slotDef.slotLabel,
      name: base,
      empty: false,
      category: matched?.category ?? 'brand',
      rarity: matched?.rarity ?? 'High-End',
      brandOrSetName: brandOrSet?.name,
      isGearSet,
      coreColor,
      coreLabel,
      minorAttributes,
      talentName,
      talentDescription:
        talentCatalog?.description || (matched?.rarity === 'Exotic' ? matched.description : undefined),
      equippedMod,
      catalogItem,
      equippedModItem,
    };
  });

  // Compute active Brand Set bonuses (1pc/2pc/3pc, applying NinjaBike +1pc wildcard)
  const activeBrands: ActiveSetBonus[] = Array.from(brandCounts.values())
    .sort((a, b) => b.count - a.count)
    .map(({ catalog, count }) => {
      const effectiveCount = hasNinjaBike ? Math.min(3, count + 1) : count;
      const bonusList = catalog.bonusTiers ?? [];
      const tiers = [1, 2, 3].map((pc, i) => ({
        tierLabel: `${pc}pc`,
        effect: bonusList[i]?.value ?? `Brand Bonus ${pc}pc`,
        unlocked: effectiveCount >= pc,
      }));
      return {
        name: catalog.name,
        type: 'brand',
        equippedCount: count,
        effectiveCount,
        viaNinjaBike: hasNinjaBike && effectiveCount > count,
        tiers,
      };
    });

  // Compute active Gear Set bonuses (2pc/3pc/4pc, applying NinjaBike +1pc wildcard)
  const activeGearSets: ActiveSetBonus[] = Array.from(gearSetCounts.values())
    .sort((a, b) => b.count - a.count)
    .map(({ catalog, count }) => {
      const effectiveCount = hasNinjaBike ? Math.min(4, count + 1) : count;
      const bonusList = catalog.bonusTiers ?? [];
      const tiers = bonusList.slice(0, 3).map((tier, idx) => {
        const req = idx === 0 ? 2 : idx === 1 ? 3 : 4;
        return {
          tierLabel: tier.label || `${req}pc`,
          effect: tier.value,
          unlocked: effectiveCount >= req,
        };
      });
      return {
        name: catalog.name,
        type: 'gear_set',
        equippedCount: count,
        effectiveCount,
        viaNinjaBike: hasNinjaBike && effectiveCount > count,
        tiers,
      };
    });

  // Specialization lookup
  const specItem = FULL_DIVISION2_CATALOG.find(
    (c) =>
      c.category === 'specialization' &&
      normalize(c.name) === normalize(build.specialization)
  );
  const specialization = {
    name: build.specialization || 'Gunner',
    description:
      specItem?.description ||
      'SHD Specialization providing signature weapon, passive tree perks, and exclusive weapon/skill mods.',
    signaturePerk:
      specItem?.stats?.[0]?.value ||
      (build.specialization === 'Technician'
        ? '+1 Skill Tier · Linked Laser Pointer · +10% Skill Damage'
        : build.specialization === 'Gunner'
        ? '+10% Armor on Kill · +5% Rate of Fire on Kill · Ammo Regen'
        : build.specialization === 'Firewall'
        ? 'Striker Shield Cone Amp · +20% Burn Duration · +200% Armor Kit'
        : build.specialization === 'Sharpshooter'
        ? '+15% Headshot Damage · +15% Weapon Stability · Tactician Drone'
        : build.specialization === 'Survivalist'
        ? '+10% Protection from Elites · +10% Skill Haste in Cover · Incendiary Grenade'
        : '+10% Explosive Damage · Ignore Explosion (60s) · +5% DTTOC Squad'),
  };

  const skills: AnalyzedSkillSlot[] = [
    analyzeSkill(1, build.skill_1),
    analyzeSkill(2, build.skill_2),
  ];

  // Collect Talent Synergies
  const talentSynergies: TalentSynergyItem[] = [];
  for (const w of weapons) {
    if (!w.empty && w.talentName) {
      talentSynergies.push({
        source: `${w.slotLabel} (${w.name})`,
        talentName: w.talentName,
        summary: w.talentDescription || 'Active weapon talent.',
      });
    }
  }
  for (const a of armor) {
    if (!a.empty && a.talentName) {
      talentSynergies.push({
        source: `${a.slotLabel} (${a.name})`,
        talentName: a.talentName,
        summary: a.talentDescription || 'Active gear talent.',
      });
    }
  }
  for (const gs of activeGearSets) {
    const fourPc = gs.tiers.find((t) => t.tierLabel.includes('4') && t.unlocked);
    if (fourPc) {
      talentSynergies.push({
        source: `4pc ${gs.name}`,
        talentName: `${gs.name} Set Talent`,
        summary: fourPc.effect,
      });
    }
  }

  const synergyParts: string[] = [];
  if (activeGearSets.some((g) => g.effectiveCount >= 4)) {
    const mainSet = activeGearSets.find((g) => g.effectiveCount >= 4)!;
    synergyParts.push(`4pc ${mainSet.name} core loop`);
  }
  if (hasNinjaBike) synergyParts.push('NinjaBike +1pc hybrid brand scaling');
  if (hasMemento) synergyParts.push('Memento trophy stacks');
  if (build.specialization === 'Technician') synergyParts.push('Technician +1 Skill Tier');
  if (build.role === 'DPS') synergyParts.push('Critical hit & amplified weapon damage');
  else if (build.role === 'Skill') synergyParts.push('Tier 6 skill damage & haste uptime');
  else if (build.role === 'Tank') synergyParts.push('High bonus armor & elite mitigation');

  return {
    weapons,
    armor,
    specialization,
    skills,
    activeBrands,
    activeGearSets,
    hasNinjaBike,
    hasMemento,
    talentSynergies,
    synergyHeadline:
      synergyParts.join(' · ') || `${build.role} ${build.specialization} SHD tactical loadout`,
  };
}
