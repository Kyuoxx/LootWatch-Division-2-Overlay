import { SKILL_VARIATIONS_BY_ID } from './skillVariations';
import type { DivisionCatalogItem } from '../types/lootwatch';

export type WeaponModGroupId = 'magazine' | 'muzzle' | 'optic' | 'underbarrel';
export type GearModGroupId = 'red' | 'blue' | 'yellow';

export interface ModGroupBucket {
  id: string;
  title: string;
  subtitle: string;
  accent: 'red' | 'blue' | 'yellow' | 'orange' | 'teal' | 'sky';
  items: DivisionCatalogItem[];
}

export interface ModInlineBreakdown {
  slotOrColorLabel: string;
  badgeTone: 'red' | 'blue' | 'yellow' | 'orange' | 'teal';
  maxRoll: string;
  tradeoff?: string;
  whatItDoes: string;
  compatibilityList: string[];
  obtainGuide: string;
}

export const WEAPON_MOD_GROUPS: Array<{
  id: WeaponModGroupId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'magazine',
    title: 'Magazines',
    subtitle: '5.56 · 7.62 · 9mm · .45 ACP · Tubular · Belt/Pouch · Marksman Mags',
  },
  {
    id: 'muzzle',
    title: 'Muzzles / Barrels',
    subtitle: 'Suppressors · Flash Hiders · Compensators · Muzzle Brakes',
  },
  {
    id: 'optic',
    title: 'Optics / Scopes',
    subtitle: 'Reflex Sights · Holographic · C79 · ACOG · Digital · 8x/12x Scopes',
  },
  {
    id: 'underbarrel',
    title: 'Underbarrels / Grips',
    subtitle: 'Vertical Grips · Angled Grips · Laser Pointers · Handstops',
  },
];

export const GEAR_MOD_GROUPS: Array<{
  id: GearModGroupId;
  title: string;
  subtitle: string;
  accent: 'red' | 'blue' | 'yellow';
}> = [
  {
    id: 'red',
    title: 'Offensive (Red) Mods',
    subtitle: 'Critical Hit Chance · Critical Hit Damage · Headshot Damage',
    accent: 'red',
  },
  {
    id: 'blue',
    title: 'Defensive (Blue) Mods',
    subtitle: 'Protection from Elites · Armor on Kill · Incoming Repairs · Resistances',
    accent: 'blue',
  },
  {
    id: 'yellow',
    title: 'Utility (Yellow) Mods',
    subtitle: 'Skill Haste · Skill Duration · Repair Skills',
    accent: 'yellow',
  },
];

export const SKILL_MOD_ORDER: string[] = [
  'Pulse',
  'Turret',
  'Hive',
  'Chem Launcher',
  'Drone',
  'Seeker Mine',
  'Shield',
  'Firefly',
  'Sticky Bomb',
  'Decoy',
  'Trap',
  'Smart Cover',
];

const SKILL_NAME_TO_ID: Record<string, string> = {
  Pulse: 'shd_pulse',
  Turret: 'shd_turret',
  Hive: 'shd_hive',
  'Chem Launcher': 'shd_chem_launcher',
  Drone: 'shd_drone',
  'Seeker Mine': 'shd_seeker_mine',
  Shield: 'shd_shield',
  Firefly: 'shd_firefly',
  'Sticky Bomb': 'shd_sticky_bomb',
  Decoy: 'shd_decoy',
  Trap: 'shd_trap',
  'Smart Cover': 'shd_smart_cover',
};

export function isModCategory(category: DivisionCatalogItem['category']): boolean {
  return (
    category === 'gear_mod' ||
    category === 'weapon_mod' ||
    category === 'skill_mod'
  );
}

export function getWeaponModGroupId(item: DivisionCatalogItem): WeaponModGroupId {
  const slot = `${item.slot ?? ''} ${item.subtype ?? ''} ${item.name}`.toLowerCase();
  if (slot.includes('magazine') || slot.includes('mag') || slot.includes('pouch') || slot.includes('shell')) {
    return 'magazine';
  }
  if (
    slot.includes('muzzle') ||
    slot.includes('barrel') ||
    slot.includes('suppressor') ||
    slot.includes('compensator') ||
    slot.includes('flash hider') ||
    slot.includes('brake')
  ) {
    return 'muzzle';
  }
  if (
    slot.includes('optic') ||
    slot.includes('scope') ||
    slot.includes('sight') ||
    slot.includes('holo') ||
    slot.includes('red dot')
  ) {
    return 'optic';
  }
  return 'underbarrel';
}

export function getSkillModFamilyName(item: DivisionCatalogItem): string {
  const statFamily = item.stats?.find((s) =>
    s.label.toLowerCase().includes('skill family')
  )?.value;
  if (statFamily) return statFamily.trim();

  const rawSlot = (item.slot ?? '').replace(/\s*mod$/i, '').trim();
  if (rawSlot && SKILL_MOD_ORDER.includes(rawSlot)) return rawSlot;

  const prefix = item.name.split(':')[0]?.trim();
  if (prefix && SKILL_MOD_ORDER.includes(prefix)) return prefix;

  for (const skillName of SKILL_MOD_ORDER) {
    if (
      item.subtype.toLowerCase().startsWith(skillName.toLowerCase()) ||
      item.name.toLowerCase().startsWith(skillName.toLowerCase())
    ) {
      return skillName;
    }
  }
  return 'General Skill';
}

/**
 * Groups filtered Mods strictly by slot, core color, or parent Skill so similar mods
 * always appear together in clean, predictable sections.
 */
export function groupModsBySlotAndType(
  items: DivisionCatalogItem[],
  mode: 'all' | 'gear_mod' | 'weapon_mod' | 'skill_mod' | 'talent'
): ModGroupBucket[] {
  const buckets: ModGroupBucket[] = [];

  // 1. Weapon Mods grouped by exact Attachment Slot
  if (mode === 'weapon_mod' || mode === 'all') {
    const weaponMods = items.filter((i) => i.category === 'weapon_mod');
    for (const grp of WEAPON_MOD_GROUPS) {
      const matched = weaponMods.filter((i) => getWeaponModGroupId(i) === grp.id);
      if (matched.length > 0) {
        buckets.push({
          id: `wmod-${grp.id}`,
          title: mode === 'all' ? `Weapon Mods — ${grp.title}` : grp.title,
          subtitle: grp.subtitle,
          accent: 'orange',
          items: matched,
        });
      }
    }
  }

  // 2. Gear System Mods grouped strictly by Core Color
  if (mode === 'gear_mod' || mode === 'all') {
    const gearMods = items.filter((i) => i.category === 'gear_mod');
    for (const grp of GEAR_MOD_GROUPS) {
      const matched = gearMods.filter((i) => (i.modColor ?? 'red') === grp.id);
      if (matched.length > 0) {
        buckets.push({
          id: `gmod-${grp.id}`,
          title: grp.title,
          subtitle: grp.subtitle,
          accent: grp.accent,
          items: matched,
        });
      }
    }
  }

  // 3. Skill Mods grouped strictly by parent Skill
  if (mode === 'skill_mod' || mode === 'all') {
    const skillMods = items.filter((i) => i.category === 'skill_mod');
    const bySkill = new Map<string, DivisionCatalogItem[]>();
    for (const mod of skillMods) {
      const family = getSkillModFamilyName(mod);
      const list = bySkill.get(family) ?? [];
      list.push(mod);
      bySkill.set(family, list);
    }

    const orderedFamilies = [
      ...SKILL_MOD_ORDER.filter((name) => bySkill.has(name)),
      ...Array.from(bySkill.keys()).filter((name) => !SKILL_MOD_ORDER.includes(name)),
    ];

    for (const family of orderedFamilies) {
      const list = bySkill.get(family) ?? [];
      if (list.length > 0) {
        const skillId = SKILL_NAME_TO_ID[family];
        const variants = skillId ? SKILL_VARIATIONS_BY_ID[skillId] ?? [] : [];
        const variantSubtitle =
          variants.length > 0
            ? variants.map((v) => v.name).join(' · ')
            : `${family} Mod Slots`;
        buckets.push({
          id: `smod-${family.toLowerCase().replace(/\s+/g, '-')}`,
          title: mode === 'all' ? `Skill Mods — ${family}` : `${family} Mods`,
          subtitle: variantSubtitle,
          accent: 'teal',
          items: list,
        });
      }
    }
  }

  // 4. Talents (when viewing All Mods & Talents or Talents)
  if (mode === 'talent' || mode === 'all') {
    const talents = items.filter((i) => i.category === 'talent');
    if (talents.length > 0) {
      const weaponTalents = talents.filter((t) =>
        t.subtype.toLowerCase().includes('weapon')
      );
      const chestTalents = talents.filter((t) =>
        t.subtype.toLowerCase().includes('chest')
      );
      const backpackTalents = talents.filter((t) =>
        t.subtype.toLowerCase().includes('backpack')
      );
      const otherTalents = talents.filter(
        (t) =>
          !weaponTalents.includes(t) &&
          !chestTalents.includes(t) &&
          !backpackTalents.includes(t)
      );

      if (weaponTalents.length > 0) {
        buckets.push({
          id: 'talents-weapon',
          title: 'Weapon Talents',
          subtitle: 'Primary, Secondary & Sidearm Recalibration Talents',
          accent: 'sky',
          items: weaponTalents,
        });
      }
      if (chestTalents.length > 0) {
        buckets.push({
          id: 'talents-chest',
          title: 'Chest Talents',
          subtitle: 'Body Armor Recalibration Talents',
          accent: 'sky',
          items: chestTalents,
        });
      }
      if (backpackTalents.length > 0) {
        buckets.push({
          id: 'talents-backpack',
          title: 'Backpack Talents',
          subtitle: 'Backpack Recalibration Talents',
          accent: 'sky',
          items: backpackTalents,
        });
      }
      if (otherTalents.length > 0) {
        buckets.push({
          id: 'talents-other',
          title: 'Other Talents',
          subtitle: 'Gear & Specialization Talents',
          accent: 'sky',
          items: otherTalents,
        });
      }
    }
  }

  return buckets;
}

function expandWeaponCompatibility(railRaw: string, itemName: string): string[] {
  const clean = railRaw.trim();
  const out: string[] = [];
  if (clean) {
    out.push(clean);
  }

  const lower = `${clean} ${itemName}`.toLowerCase();
  if (lower.includes('5.56')) {
    out.push('Compatible 5.56 weapons: M4, FAMAS, F2000, Carbine 7, CTAR-21, G36, SIG 556, LVOA-C');
  } else if (lower.includes('7.62')) {
    out.push('Compatible 7.62 weapons: AK-M, FAL, MK16, SOCOM Mk16, Classic M1A, MK17, ACR');
  } else if (lower.includes('9mm')) {
    out.push('Compatible 9mm weapons: MP5, MP7, MPX, AUG Para, Vector SBR 9mm, 9mm Pistols');
  } else if (lower.includes('.45') || lower.includes('45 acp')) {
    out.push('Compatible .45 ACP weapons: Vector .45 ACP, UMP-45, CMMG Banshee, Tactical M1911');
  } else if (lower.includes('pistol')) {
    out.push('Compatible Sidearms: 9mm & .45 ACP semi-auto pistols (TDI Kard, X-45, M1911, PF45)');
  } else if (lower.includes('shotgun') || lower.includes('tubular') || lower.includes('shell')) {
    out.push('Compatible Shotguns: ACS-12, SIX12, M870, Super 90, SPAS-12, SASG-12 (by feed type)');
  } else if (lower.includes('lmg') || lower.includes('belt') || lower.includes('pouch')) {
    out.push('Compatible LMGs: Belt-fed M249, M60, Stoner LAMG, MG5, GR9, Negev');
  } else if (lower.includes('marksman') || lower.includes('mmr') || lower.includes('7.62 mmr')) {
    out.push('Compatible MMRs: White Death (M44), Model 700, SR-1, Nemesis-class bolt & semi MMRs');
  } else if (lower.includes('sharpshooter')) {
    out.push('Requires Sharpshooter Specialization active');
  } else if (lower.includes('technician')) {
    out.push('Requires Technician Specialization active (Auto-Pulses aimed targets)');
  } else if (lower.includes('gunner')) {
    out.push('Requires Gunner Specialization active');
  } else if (lower.includes('firewall')) {
    out.push('Requires Firewall Specialization active');
  } else if (lower.includes('demolitionist')) {
    out.push('Requires Demolitionist Specialization active');
  } else if (lower.includes('short optics')) {
    out.push('Weapons with Short Optics Rail (AR, SMG, LMG, Rifle, Shotgun)');
  } else if (lower.includes('long optics')) {
    out.push('Weapons with Long Optics Rail (AR, LMG, Rifle, Marksman Rifle)');
  } else if (lower.includes('underbarrel') || lower.includes('rail')) {
    out.push('Weapons with matching Short or Long Underbarrel Rail (AR, SMG, LMG, Rifle, MMR)');
  }

  return Array.from(new Set(out));
}

function getSkillModCompatibility(item: DivisionCatalogItem): string[] {
  const family = getSkillModFamilyName(item);
  const slotStat = item.stats?.find((s) => s.label.toLowerCase().includes('mod slot'))?.value;
  const skillId = SKILL_NAME_TO_ID[family];
  const allVariants = skillId ? SKILL_VARIATIONS_BY_ID[skillId] ?? [] : [];
  const lower = `${item.name} ${item.description} ${item.subtype}`.toLowerCase();

  // Check if the mod specifically targets a subset of skill variants
  const matchedVariants = allVariants.filter((v) => {
    const vFirst = v.name.toLowerCase().split(' ')[0];
    if (lower.includes(v.name.toLowerCase()) || (vFirst.length >= 4 && lower.includes(vFirst))) {
      return true;
    }
    return v.availableMods.some(
      (am) =>
        item.name.toLowerCase().includes(am.name.toLowerCase()) &&
        (!slotStat || am.slot.toLowerCase().includes(slotStat.toLowerCase().split(' ')[0]))
    );
  });

  const compat: string[] = [];
  if (slotStat) {
    compat.push(`${family} — ${slotStat} Mod Slot`);
  } else {
    compat.push(`${family} Skill Mod Slot`);
  }

  const variantList = matchedVariants.length > 0 ? matchedVariants : allVariants;
  if (variantList.length > 0) {
    compat.push(`Works with: ${variantList.map((v) => v.name).join(', ')}`);
  }

  if (lower.includes('firewall')) compat.push('Firewall Specialization Exclusive');
  if (lower.includes('technician')) compat.push('Technician Specialization Exclusive');
  if (lower.includes('demolitionist')) compat.push('Demolitionist Specialization Exclusive');
  if (lower.includes('sharpshooter')) compat.push('Sharpshooter Specialization Exclusive');
  if (lower.includes('gunner')) compat.push('Gunner Specialization Exclusive');
  if (lower.includes('survivalist')) compat.push('Survivalist Specialization Exclusive');

  return compat;
}

/**
 * Produces the complete 3-part inline breakdown for any Gear, Weapon, or Skill Mod:
 * 1. Core Color / Attachment Slot & Lv.40 Max Percentage (+ Trade-off)
 * 2. Plain-English explanation of what the mod does
 * 3. Explicit compatibility list (weapon classes/calibers, gear slots, or skill variants)
 */
export function getModInlineBreakdown(item: DivisionCatalogItem): ModInlineBreakdown {
  if (item.category === 'gear_mod') {
    const color = item.modColor ?? 'red';
    const slotOrColorLabel =
      color === 'red'
        ? 'Offensive (Red) Gear Mod'
        : color === 'blue'
          ? 'Defensive (Blue) Gear Mod'
          : 'Utility (Yellow) Gear Mod';

    const maxRoll =
      item.maxLv40Roll ||
      item.stats?.find((s) => s.label.toLowerCase().includes('max'))?.value ||
      'Lv.40 Max Roll';

    const cleanDesc = item.description.includes('—')
      ? item.description.split('—').slice(1).join('—').trim()
      : item.description;

    return {
      slotOrColorLabel,
      badgeTone: color,
      maxRoll,
      whatItDoes: cleanDesc,
      compatibilityList: [
        'Mask (1 Universal Gear Mod Slot)',
        'Chest / Body Armor (1 Universal Gear Mod Slot)',
        'Backpack (1 Universal Gear Mod Slot)',
        'Improvised Gloves, Holster & Kneepads (Crafted High-End bonus mod slots)',
      ],
      obtainGuide: item.obtainGuide,
    };
  }

  if (item.category === 'weapon_mod') {
    const groupId = getWeaponModGroupId(item);
    const slotLabel = {
      magazine: 'Weapon Attachment · Magazine',
      muzzle: 'Weapon Attachment · Muzzle / Barrel',
      optic: 'Weapon Attachment · Optic / Scope',
      underbarrel: 'Weapon Attachment · Underbarrel / Grip',
    }[groupId];

    const bonusStat = item.stats?.find((s) => s.label === 'Bonus')?.value;
    const drawbackStat = item.stats?.find((s) => s.label === 'Drawback')?.value;
    const railStat = item.stats?.find((s) => s.label === 'Rail / Slot')?.value ?? '';

    let maxRoll = bonusStat || item.maxLv40Roll || 'Weapon Attachment Bonus';
    let tradeoff = drawbackStat;

    if (!tradeoff && item.maxLv40Roll?.includes('Trade-off:')) {
      const [pos, neg] = item.maxLv40Roll.split(/\(Trade-off:/i);
      maxRoll = pos.trim();
      tradeoff = neg.replace(/\)\s*$/, '').trim();
    }

    const whatItDoes = tradeoff
      ? `Grants ${maxRoll} while equipped, with a trade-off of ${tradeoff}. Crafted once at the Crafting Station and reusable across all compatible weapons.`
      : `Grants ${maxRoll} with no negative stat penalty. Crafted once at the Crafting Station and reusable across all compatible weapons.`;

    return {
      slotOrColorLabel: slotLabel,
      badgeTone: 'orange',
      maxRoll,
      tradeoff,
      whatItDoes,
      compatibilityList: expandWeaponCompatibility(railStat, item.name),
      obtainGuide: item.obtainGuide,
    };
  }

  // Skill Mod
  const family = getSkillModFamilyName(item);
  const slotStat = item.stats?.find((s) => s.label.toLowerCase().includes('mod slot'))?.value;
  const maxRoll =
    item.maxLv40Roll ||
    item.stats?.find((s) => s.label.toLowerCase().includes('max'))?.value ||
    'Lv.40 Max Skill Bonus';
  const cleanDesc = item.description.includes('—')
    ? item.description.split('—').slice(1).join('—').trim()
    : item.description;

  return {
    slotOrColorLabel: slotStat
      ? `Skill Mod · ${family} (${slotStat})`
      : `Skill Mod · ${family}`,
    badgeTone: 'teal',
    maxRoll,
    whatItDoes: cleanDesc,
    compatibilityList: getSkillModCompatibility(item),
    obtainGuide: item.obtainGuide,
  };
}
