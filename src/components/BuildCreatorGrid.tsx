import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Crosshair,
  Cpu,
  Save,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { FULL_DIVISION2_CATALOG } from '../data';
import { SKILL_VARIATIONS_BY_ID } from '../data/skillVariations';
import type {
  BuildRecord,
  CatalogCategory,
  DivisionCatalogItem,
} from '../types/lootwatch';

export type ArmorSlotKey =
  | 'mask'
  | 'backpack'
  | 'chest'
  | 'gloves'
  | 'holster'
  | 'kneepads';
export type WeaponSlotKey = 'primary' | 'secondary' | 'sidearm';
export type SkillSlotKey = 'skill1' | 'skill2';
export type PickerSlotId = 'spec' | WeaponSlotKey | ArmorSlotKey | SkillSlotKey;
export type SlotCoreColor = 'red' | 'blue' | 'yellow' | 'tri';

interface WeaponSlotDraft {
  name: string;
  talent: string;
  mods: [boolean, boolean, boolean, boolean];
  modLabels: [string, string, string, string];
}

interface ArmorSlotDraft {
  name: string;
  coreColor: SlotCoreColor;
  attributes: string[];
  talent: string;
  mod: string;
}

interface LoadoutDraft {
  id?: string;
  name: string;
  role: BuildRecord['role'];
  specialization: string;
  weapons: Record<WeaponSlotKey, WeaponSlotDraft>;
  armor: Record<ArmorSlotKey, ArmorSlotDraft>;
  skills: Record<SkillSlotKey, string>;
  notes: string;
  is_showcased: boolean;
}

const ARMOR_SLOTS: Array<{
  key: ArmorSlotKey;
  label: string;
  hasTalent: boolean;
  hasMod: boolean;
}> = [
  { key: 'mask', label: 'Mask', hasTalent: false, hasMod: true },
  { key: 'backpack', label: 'Backpack', hasTalent: true, hasMod: true },
  { key: 'chest', label: 'Chest', hasTalent: true, hasMod: true },
  { key: 'gloves', label: 'Gloves', hasTalent: false, hasMod: false },
  { key: 'holster', label: 'Holster', hasTalent: false, hasMod: false },
  { key: 'kneepads', label: 'Kneepads', hasTalent: false, hasMod: false },
];

const WEAPON_SLOTS: Array<{ key: WeaponSlotKey; label: string }> = [
  { key: 'primary', label: 'Primary Weapon' },
  { key: 'secondary', label: 'Secondary Weapon' },
  { key: 'sidearm', label: 'Sidearm' },
];

const WEAPON_MOD_DEFAULTS: [string, string, string, string] = [
  'Optic (+5% CHC)',
  'Extended Mag (+20 Rds)',
  'Laser Pointer (+5% CHC)',
  'Muzzle Brake (+5% CHD)',
];

const ARMOR_MINOR_OPTIONS = [
  'CHC +6%',
  'CHD +12%',
  'HSD +10%',
  'Wpn Hdl +8%',
  'Skill Dmg +10%',
  'Skill Haste +12%',
  'Repair +20%',
  'Status +10%',
  'Armor Regen',
  'HazPro +10%',
  'Explo Res +10%',
];

const GEAR_MOD_OPTIONS: Array<{ label: string; color: 'red' | 'blue' | 'yellow' }> = [
  { label: 'CHD +12%', color: 'red' },
  { label: 'CHC +6%', color: 'red' },
  { label: 'HSD +10%', color: 'red' },
  { label: 'PFE +13%', color: 'blue' },
  { label: 'Armor on Kill', color: 'blue' },
  { label: 'Incoming Repairs', color: 'blue' },
  { label: 'Skill Haste +12%', color: 'yellow' },
  { label: 'Skill Duration +10%', color: 'yellow' },
  { label: 'Repair Skills +20%', color: 'yellow' },
];

const SPEC_PERK_SHORT: Record<string, string> = {
  Gunner: '+10% AoK · +5% ROF · Banshee',
  Technician: '+1 Skill Tier · Linked Laser · Artificer',
  Firewall: 'Striker Shield Cone · Burn · +200% Kit',
  Sharpshooter: '+15% HSD · Stability · Tactician Drone',
  Survivalist: '+10% PFE · Mender Seeker · Crossbow',
  Demolitionist: '+10% Explosive · Ignore Boom · Mortar',
};

function normalizeText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function splitParen(raw?: string): { base: string; paren: string } {
  if (!raw?.trim()) return { base: '', paren: '' };
  const m = raw.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (!m) return { base: raw.trim(), paren: '' };
  return { base: m[1].trim(), paren: m[2].trim() };
}

function findCatalogByName(raw?: string): DivisionCatalogItem | undefined {
  if (!raw?.trim()) return undefined;
  const { base } = splitParen(raw);
  const normBase = normalizeText(base);
  const exact = FULL_DIVISION2_CATALOG.find(
    (item) => normalizeText(item.name) === normBase
  );
  if (exact) return exact;

  const stripped = normBase
    .replace(/\b(mask|chest|vest|backpack|pack|gloves|holster|kneepads|knee pads)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length >= 3) {
    return FULL_DIVISION2_CATALOG.find(
      (item) =>
        (item.category === 'gear_set' || item.category === 'brand') &&
        (normalizeText(item.name).includes(stripped) ||
          stripped.includes(normalizeText(item.name).split(' ')[0]))
    );
  }
  return undefined;
}

function inferNativeCore(item?: DivisionCatalogItem, rawName?: string): SlotCoreColor {
  const lower = normalizeText(rawName || item?.name || '');
  if (lower === 'memento' || lower.includes('ninjabike messenger backpack')) {
    return 'tri';
  }
  const coreStat = item?.stats
    ?.find((s) => s.label.toLowerCase() === 'core')
    ?.value.toLowerCase();
  if (coreStat) {
    if (coreStat.includes('armor')) return 'blue';
    if (coreStat.includes('skill')) return 'yellow';
    if (coreStat.includes('weapon')) return 'red';
  }
  return 'red';
}

function defaultMinorsForRole(role: BuildRecord['role'], isGearSet: boolean): string[] {
  if (role === 'Skill') {
    return isGearSet ? ['Skill Dmg +10%'] : ['Skill Dmg +10%', 'Skill Haste +12%'];
  }
  if (role === 'Healer') {
    return isGearSet ? ['Repair +20%'] : ['Repair +20%', 'Skill Haste +12%'];
  }
  if (role === 'Tank') {
    return isGearSet ? ['HazPro +10%'] : ['HazPro +10%', 'Armor Regen'];
  }
  return isGearSet ? ['CHD +12%'] : ['CHC +6%', 'CHD +12%'];
}

function defaultModForRole(role: BuildRecord['role']): string {
  if (role === 'Tank') return 'PFE +13%';
  if (role === 'Skill') return 'Skill Haste +12%';
  if (role === 'Healer') return 'Repair Skills +20%';
  return 'CHD +12%';
}

function createInitialDraft(existing?: BuildRecord): LoadoutDraft {
  if (!existing) {
    return {
      id: undefined,
      name: '',
      role: 'DPS',
      specialization: 'Gunner',
      weapons: {
        primary: {
          name: "St. Elmo's Engine",
          talent: 'Actum Est',
          mods: [true, true, true, true],
          modLabels: [...WEAPON_MOD_DEFAULTS],
        },
        secondary: {
          name: 'Lefty',
          talent: 'Perfect Sledgehammer',
          mods: [true, true, true, true],
          modLabels: [...WEAPON_MOD_DEFAULTS],
        },
        sidearm: {
          name: 'TDI "Kard" Custom',
          talent: 'In Sync',
          mods: [true, true, true, false],
          modLabels: [...WEAPON_MOD_DEFAULTS],
        },
      },
      armor: {
        mask: {
          name: "Coyote's Mask",
          coreColor: 'red',
          attributes: ['CHC +6%', 'CHD +12%'],
          talent: 'Pack Instincts',
          mod: 'CHD +12%',
        },
        backpack: {
          name: "Striker's Battlegear",
          coreColor: 'red',
          attributes: ['CHD +12%'],
          talent: 'Risk Management',
          mod: 'CHD +12%',
        },
        chest: {
          name: 'Česká Výroba s.r.o.',
          coreColor: 'red',
          attributes: ['CHC +6%', 'CHD +12%'],
          talent: 'Obliterate',
          mod: 'CHD +12%',
        },
        gloves: {
          name: "Striker's Battlegear",
          coreColor: 'red',
          attributes: ['CHD +12%'],
          talent: '',
          mod: '',
        },
        holster: {
          name: "Striker's Battlegear",
          coreColor: 'red',
          attributes: ['CHD +12%'],
          talent: '',
          mod: '',
        },
        kneepads: {
          name: "Striker's Battlegear",
          coreColor: 'red',
          attributes: ['CHD +12%'],
          talent: '',
          mod: '',
        },
      },
      skills: {
        skill1: 'Reviver Hive',
        skill2: 'Crusader Ballistic Shield',
      },
      notes: '',
      is_showcased: false,
    };
  }

  const corePool: SlotCoreColor[] = [];
  for (let i = 0; i < Math.min(6, Math.max(0, existing.core_red)); i++) corePool.push('red');
  for (let i = 0; i < Math.min(6 - corePool.length, Math.max(0, existing.core_blue)); i++) corePool.push('blue');
  for (let i = 0; i < Math.min(6 - corePool.length, Math.max(0, existing.core_yellow)); i++) corePool.push('yellow');
  while (corePool.length < 6) corePool.push('red');

  const parseWeapon = (raw?: string): WeaponSlotDraft => {
    const { base, paren } = splitParen(raw);
    const cat = findCatalogByName(base);
    return {
      name: base,
      talent: paren || cat?.talentName || '',
      mods: base ? [true, true, true, true] : [false, false, false, false],
      modLabels: [...WEAPON_MOD_DEFAULTS],
    };
  };

  const parseArmor = (
    raw: string | undefined,
    fallbackCore: SlotCoreColor,
    hasMod: boolean
  ): ArmorSlotDraft => {
    const { base, paren } = splitParen(raw);
    const cat = findCatalogByName(base);
    const isGearSet = cat?.category === 'gear_set';
    const lower = normalizeText(base);
    const coreColor: SlotCoreColor =
      lower === 'memento' || lower.includes('ninjabike')
        ? 'tri'
        : fallbackCore;
    return {
      name: base,
      coreColor,
      attributes: base ? defaultMinorsForRole(existing.role, isGearSet) : [],
      talent: paren || (cat?.rarity === 'Exotic' ? cat.talentName || '' : ''),
      mod: hasMod && base ? defaultModForRole(existing.role) : '',
    };
  };

  return {
    id: existing.id,
    name: existing.name,
    role: existing.role,
    specialization: existing.specialization || 'Gunner',
    weapons: {
      primary: parseWeapon(existing.primary_weapon),
      secondary: parseWeapon(existing.secondary_weapon),
      sidearm: parseWeapon(existing.sidearm),
    },
    armor: {
      mask: parseArmor(existing.mask, corePool[0], true),
      backpack: parseArmor(existing.backpack, corePool[1], true),
      chest: parseArmor(existing.chest, corePool[2], true),
      gloves: parseArmor(existing.gloves, corePool[3], false),
      holster: parseArmor(existing.holster, corePool[4], false),
      kneepads: parseArmor(existing.kneepads, corePool[5], false),
    },
    skills: {
      skill1: existing.skill_1 || 'Reviver Hive',
      skill2: existing.skill_2 || 'Crusader Ballistic Shield',
    },
    notes: existing.notes || '',
    is_showcased: Boolean(existing.is_showcased),
  };
}

function inferItemCategoryForIcon(name: string, fallback: CatalogCategory): CatalogCategory {
  const matched = findCatalogByName(name);
  if (matched) return matched.category;
  return fallback;
}

function getCoreBarClass(core: SlotCoreColor): string {
  if (core === 'red') return 'bg-red-500';
  if (core === 'blue') return 'bg-sky-400';
  if (core === 'yellow') return 'bg-amber-400';
  return 'bg-gradient-to-r from-red-500 via-sky-400 to-amber-400';
}

function getCoreBadgeText(core: SlotCoreColor): { short: string; cls: string } {
  if (core === 'red') return { short: 'RED', cls: 'text-red-400' };
  if (core === 'blue') return { short: 'BLUE', cls: 'text-sky-400' };
  if (core === 'yellow') return { short: 'YEL', cls: 'text-amber-300' };
  return { short: 'TRI', cls: 'text-[#FF8C3A]' };
}

function isWeaponCatalogItem(item: DivisionCatalogItem): boolean {
  if (item.category === 'weapon') return true;
  if (item.category !== 'exotic') return false;
  const sub = item.subtype.toLowerCase();
  return (
    sub.includes('rifle') ||
    sub.includes('smg') ||
    sub.includes('submachine') ||
    sub.includes('lmg') ||
    sub.includes('shotgun') ||
    sub.includes('marksman') ||
    sub.includes('pistol') ||
    sub.includes('sidearm') ||
    sub.includes('weapon')
  );
}

function isPistolCatalogItem(item: DivisionCatalogItem): boolean {
  const sub = item.subtype.toLowerCase();
  return (
    (item.category === 'weapon' || item.category === 'exotic') &&
    (sub.includes('pistol') || sub.includes('sidearm') || sub.includes('revolver'))
  );
}

function matchesArmorSlot(item: DivisionCatalogItem, slot: ArmorSlotKey): boolean {
  if (item.category === 'brand' || item.category === 'gear_set') return true;
  if (item.category !== 'exotic' && item.category !== 'named_gear') return false;
  if (isWeaponCatalogItem(item)) return false;

  const slotBlob = `${item.slot || ''} ${item.subtype || ''} ${item.name}`.toLowerCase();
  if (slot === 'mask') return slotBlob.includes('mask');
  if (slot === 'backpack') return slotBlob.includes('backpack') || slotBlob.includes('pack') || slotBlob.includes('memento');
  if (slot === 'chest') return slotBlob.includes('chest') || slotBlob.includes('vest') || slotBlob.includes('body');
  if (slot === 'gloves') return slotBlob.includes('glove');
  if (slot === 'holster') return slotBlob.includes('holster');
  if (slot === 'kneepads') return slotBlob.includes('knee');
  return false;
}

interface BuildCreatorGridProps {
  initialBuild?: BuildRecord;
  onSaveBuild: (build: Omit<BuildRecord, 'id'> & { id?: string }) => Promise<void>;
  onCancel: () => void;
}

export function BuildCreatorGrid({
  initialBuild,
  onSaveBuild,
  onCancel,
}: BuildCreatorGridProps) {
  const [draft, setDraft] = useState<LoadoutDraft>(() =>
    createInitialDraft(initialBuild)
  );
  const [activeSlot, setActiveSlot] = useState<PickerSlotId | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [weaponClassFilter, setWeaponClassFilter] = useState<string>('All');
  const [armorTypeFilter, setArmorTypeFilter] = useState<'all' | 'gear_set' | 'brand' | 'exotic_named'>('all');
  const [saving, setSaving] = useState(false);

  // Live Core Counter Totals computed automatically from the 6 armor slots
  const coreCounts = useMemo(() => {
    let red = 0;
    let blue = 0;
    let yellow = 0;
    for (const slotDef of ARMOR_SLOTS) {
      const piece = draft.armor[slotDef.key];
      if (!piece.name.trim()) continue;
      if (piece.coreColor === 'red') red += 1;
      else if (piece.coreColor === 'blue') blue += 1;
      else if (piece.coreColor === 'yellow') yellow += 1;
      else if (piece.coreColor === 'tri') {
        red += 1;
        blue += 1;
        yellow += 1;
      }
    }
    return {
      red: Math.min(6, red),
      blue: Math.min(6, blue),
      yellow: Math.min(6, yellow),
    };
  }, [draft.armor]);

  // All flattened SHD skill variations for quick skill slot picking
  const allSkillVariations = useMemo(() => {
    const list: Array<{
      id: string;
      name: string;
      family: string;
      roleTag: string;
    }> = [];
    for (const [skillId, variants] of Object.entries(SKILL_VARIATIONS_BY_ID)) {
      const family = skillId
        .replace(/^shd_/, '')
        .split('_')
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ');
      for (const v of variants) {
        list.push({
          id: v.id,
          name: v.name,
          family,
          roleTag: v.roleTag,
        });
      }
    }
    return list;
  }, []);

  // Pre-filtered talent lists from catalog
  const talentsBySlot = useMemo(() => {
    const allTalents = FULL_DIVISION2_CATALOG.filter((i) => i.category === 'talent');
    return {
      weapon: allTalents.filter((t) =>
        t.subtype.toLowerCase().includes('weapon')
      ),
      chest: allTalents.filter((t) =>
        t.subtype.toLowerCase().includes('chest')
      ),
      backpack: allTalents.filter((t) =>
        t.subtype.toLowerCase().includes('backpack')
      ),
    };
  }, []);

  const specializations = useMemo(
    () => FULL_DIVISION2_CATALOG.filter((i) => i.category === 'specialization'),
    []
  );

  // Filtered items for the active Quick-Pick Slide-Over Selector
  const pickerItems = useMemo(() => {
    if (!activeSlot || activeSlot === 'spec' || activeSlot === 'skill1' || activeSlot === 'skill2') {
      return [];
    }
    const q = pickerSearch.trim().toLowerCase();

    if (activeSlot === 'primary' || activeSlot === 'secondary') {
      return FULL_DIVISION2_CATALOG.filter((item) => {
        if (!isWeaponCatalogItem(item) || isPistolCatalogItem(item)) return false;
        if (weaponClassFilter !== 'All') {
          const sub = item.subtype.toLowerCase();
          if (weaponClassFilter === 'Exotic' && item.rarity !== 'Exotic') return false;
          if (weaponClassFilter === 'AR' && !sub.includes('assault')) return false;
          if (weaponClassFilter === 'SMG' && !sub.includes('smg') && !sub.includes('submachine')) return false;
          if (weaponClassFilter === 'LMG' && !sub.includes('lmg') && !sub.includes('light machine')) return false;
          if (weaponClassFilter === 'Rifle' && (!sub.includes('rifle') || sub.includes('assault') || sub.includes('marksman'))) return false;
          if (weaponClassFilter === 'Shotgun' && !sub.includes('shotgun')) return false;
          if (weaponClassFilter === 'MMR' && !sub.includes('marksman')) return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.subtype.toLowerCase().includes(q) ||
          (item.talentName?.toLowerCase().includes(q) ?? false)
        );
      }).slice(0, 60);
    }

    if (activeSlot === 'sidearm') {
      return FULL_DIVISION2_CATALOG.filter((item) => {
        if (!isPistolCatalogItem(item)) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.talentName?.toLowerCase().includes(q) ?? false)
        );
      }).slice(0, 40);
    }

    // Armor slot
    return FULL_DIVISION2_CATALOG.filter((item) => {
      if (!matchesArmorSlot(item, activeSlot)) return false;
      if (armorTypeFilter === 'gear_set' && item.category !== 'gear_set') return false;
      if (armorTypeFilter === 'brand' && item.category !== 'brand') return false;
      if (
        armorTypeFilter === 'exotic_named' &&
        item.category !== 'exotic' &&
        item.category !== 'named_gear'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtype.toLowerCase().includes(q) ||
        (item.talentName?.toLowerCase().includes(q) ?? false)
      );
    }).sort((a, b) => {
      const rank = (c: CatalogCategory) =>
        c === 'exotic' ? 0 : c === 'named_gear' ? 1 : c === 'gear_set' ? 2 : 3;
      return rank(a.category) - rank(b.category);
    });
  }, [activeSlot, armorTypeFilter, pickerSearch, weaponClassFilter]);

  const openSlotPicker = (slot: PickerSlotId) => {
    setActiveSlot(slot);
    setPickerSearch('');
    setWeaponClassFilter('All');
    setArmorTypeFilter('all');
  };

  const formatWeaponForRecord = (w: WeaponSlotDraft): string | undefined => {
    const cleanName = w.name.trim();
    if (!cleanName) return undefined;
    const cat = findCatalogByName(cleanName);
    if (cat?.rarity === 'Exotic' || !w.talent.trim()) return cleanName;
    return `${cleanName} (${w.talent.trim()})`;
  };

  const formatArmorForRecord = (
    a: ArmorSlotDraft,
    slotLabel: string,
    hasTalent: boolean
  ): string | undefined => {
    const cleanName = a.name.trim();
    if (!cleanName) return undefined;
    const cat = findCatalogByName(cleanName);
    const baseLabel =
      cat?.category === 'gear_set' && !cleanName.toLowerCase().includes(slotLabel.toLowerCase())
        ? `${cleanName} ${slotLabel}`
        : cleanName;
    if (hasTalent && a.talent.trim() && cat?.rarity !== 'Exotic' && cat?.category !== 'gear_set') {
      return `${baseLabel} (${a.talent.trim()})`;
    }
    return baseLabel;
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmedName = draft.name.trim() || `${draft.role} ${draft.specialization} Loadout`;
    setSaving(true);
    try {
      const maskStr = formatArmorForRecord(draft.armor.mask, 'Mask', false);
      const backpackStr = formatArmorForRecord(draft.armor.backpack, 'Backpack', true);
      const chestStr = formatArmorForRecord(draft.armor.chest, 'Chest', true);
      const glovesStr = formatArmorForRecord(draft.armor.gloves, 'Gloves', false);
      const holsterStr = formatArmorForRecord(draft.armor.holster, 'Holster', false);
      const kneepadsStr = formatArmorForRecord(draft.armor.kneepads, 'Kneepads', false);

      const gearSummary =
        [maskStr, chestStr, backpackStr].filter(Boolean).join(' · ') ||
        'Custom Division 2 Loadout';

      await onSaveBuild({
        id: draft.id,
        name: trimmedName,
        specialization: draft.specialization,
        role: draft.role,
        primary_weapon:
          formatWeaponForRecord(draft.weapons.primary) || "St. Elmo's Engine",
        secondary_weapon: formatWeaponForRecord(draft.weapons.secondary),
        sidearm: formatWeaponForRecord(draft.weapons.sidearm),
        mask: maskStr,
        backpack: backpackStr,
        chest: chestStr,
        gloves: glovesStr,
        holster: holsterStr,
        kneepads: kneepadsStr,
        skill_1: draft.skills.skill1.trim() || undefined,
        skill_2: draft.skills.skill2.trim() || undefined,
        gear_summary: gearSummary,
        core_red: coreCounts.red,
        core_blue: coreCounts.blue,
        core_yellow: coreCounts.yellow,
        notes: draft.notes.trim() || undefined,
        is_showcased: draft.is_showcased,
      });
      onCancel();
    } finally {
      setSaving(false);
    }
  };

  const isArmorPicker =
    activeSlot !== null &&
    ARMOR_SLOTS.some((s) => s.key === activeSlot);
  const isWeaponPicker =
    activeSlot === 'primary' ||
    activeSlot === 'secondary' ||
    activeSlot === 'sidearm';
  const isSkillPicker = activeSlot === 'skill1' || activeSlot === 'skill2';

  const activeArmorMeta = isArmorPicker
    ? ARMOR_SLOTS.find((s) => s.key === activeSlot)!
    : null;
  const activeArmorDraft = isArmorPicker
    ? draft.armor[activeSlot as ArmorSlotKey]
    : null;
  const activeWeaponDraft = isWeaponPicker
    ? draft.weapons[activeSlot as WeaponSlotKey]
    : null;

  const pickerTitle =
    activeSlot === 'spec'
      ? 'Select Specialization'
      : activeSlot === 'skill1'
        ? 'Select Skill 1 Variation'
        : activeSlot === 'skill2'
          ? 'Select Skill 2 Variation'
          : activeSlot === 'primary'
            ? 'Primary Weapon'
            : activeSlot === 'secondary'
              ? 'Secondary Weapon'
              : activeSlot === 'sidearm'
                ? 'Sidearm'
                : activeArmorMeta
                  ? `${activeArmorMeta.label} Slot`
                  : '';

  return (
    <div className="relative space-y-2.5">
      {/* TOP SUMMARY BAR: Build Name + Live Core Counters + One-Click Save */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="p-2.5 rounded bg-[#141824] border border-[var(--accent-color)]/45 space-y-2"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to Saved Builds"
            title="Back to Saved Builds"
            className="p-1.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <input
            type="text"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            placeholder="Build Name (e.g. Striker Raid DPS)"
            aria-label="Build Name"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-semibold bg-[#0B0E15] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
          />

          <button
            type="submit"
            disabled={saving}
            className="px-2.5 py-1.5 rounded text-[11px] font-bold bg-[var(--accent-color)] hover:brightness-110 text-[#0F1117] transition flex items-center gap-1 shrink-0 whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-3 h-3" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Build'}</span>
          </button>
        </div>

        {/* Live Core Counter Pills + Compact Role Selector */}
        <div className="flex items-center justify-between gap-1.5">
          <div
            aria-label="Live Core Attribute Totals"
            className="flex items-center gap-1 font-mono text-[10.5px] tabular-nums"
          >
            <span
              title="Weapon Damage Cores (Red)"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-red-300 font-semibold"
            >
              <Crosshair className="w-2.5 h-2.5 text-red-400" aria-hidden="true" />
              <span>{coreCounts.red}R</span>
            </span>
            <span
              title="Armor Cores (Blue)"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/40 text-sky-300 font-semibold"
            >
              <Shield className="w-2.5 h-2.5 text-sky-400" aria-hidden="true" />
              <span>{coreCounts.blue}B</span>
            </span>
            <span
              title="Skill Tier Cores (Yellow)"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-amber-300 font-semibold"
            >
              <Cpu className="w-2.5 h-2.5 text-amber-300" aria-hidden="true" />
              <span>
                {coreCounts.yellow}Y
                {draft.specialization === 'Technician' && coreCounts.yellow < 6
                  ? '+1'
                  : ''}
              </span>
            </span>
          </div>

          <select
            aria-label="Build Role"
            value={draft.role}
            onChange={(e) =>
              setDraft((d) => ({ ...d, role: e.target.value as BuildRecord['role'] }))
            }
            className="px-2 py-0.5 text-[10.5px] font-semibold bg-[#0B0E15] border border-white/12 rounded text-slate-200 focus:outline-none focus:border-[var(--accent-color)]"
          >
            <option value="DPS">Role: DPS</option>
            <option value="Hybrid">Role: Hybrid</option>
            <option value="Skill">Role: Skill</option>
            <option value="Tank">Role: Tank</option>
            <option value="Healer">Role: Healer</option>
          </select>
        </div>
      </form>

      {/* 2-COLUMN VISUAL SHD LOADOUT GRID */}
      <div className="grid grid-cols-12 gap-2 items-start">
        {/* LEFT COLUMN (5 cols): Specialization + Primary / Secondary / Sidearm */}
        <div className="col-span-5 space-y-1.5">
          {/* Specialization Card */}
          <button
            type="button"
            onClick={() => openSlotPicker('spec')}
            className="w-full text-left p-2 rounded bg-[#141824] border border-[var(--accent-color)]/45 hover:border-[var(--accent-color)] transition-colors space-y-1"
          >
            <div className="flex items-center justify-between gap-1 text-[9px] text-[var(--accent-color)] font-semibold tracking-wide">
              <span>SPECIALIZATION</span>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Division2AutoIcon
                name={draft.specialization}
                category="specialization"
                size="sm"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">
                  {draft.specialization}
                </div>
                <div className="text-[9px] text-slate-400 truncate">
                  {SPEC_PERK_SHORT[draft.specialization] ?? 'Signature Tree'}
                </div>
              </div>
            </div>
          </button>

          {/* 3 Weapon Slot Cards */}
          {WEAPON_SLOTS.map(({ key, label }) => {
            const w = draft.weapons[key];
            const matchedWeapon = findCatalogByName(w.name);
            const cat =
              matchedWeapon?.category ?? inferItemCategoryForIcon(w.name, 'weapon');
            const weaponSlotHint =
              matchedWeapon?.slot ??
              matchedWeapon?.subtype ??
              (key === 'sidearm' ? 'Pistol' : label);
            return (
              <button
                key={key}
                type="button"
                onClick={() => openSlotPicker(key)}
                className="w-full text-left p-2 rounded bg-[#131722] border border-white/10 hover:border-[var(--accent-color)]/60 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1 text-[9px] text-slate-400">
                  <span className="truncate">{label}</span>
                  {/* 4 Crisp Weapon Mod Indicator Dots */}
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    title={`${w.mods.filter(Boolean).length}/4 weapon mods equipped`}
                  >
                    {w.mods.map((filled, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-[1px] ${
                          filled
                            ? 'bg-[var(--accent-color)]'
                            : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 min-w-0">
                  <Division2AutoIcon
                    name={w.name || label}
                    category={cat}
                    slot={weaponSlotHint}
                    rarity={matchedWeapon?.rarity}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[10.5px] font-semibold truncate ${
                        cat === 'exotic'
                          ? 'text-orange-300'
                          : w.name
                            ? 'text-white'
                            : 'text-slate-500'
                      }`}
                    >
                      {w.name || 'Tap to pick'}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate">
                      {w.talent || 'Select talent'}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN (7 cols): 6 Armor Slots (Mask, Backpack, Chest, Gloves, Holster, Kneepads) */}
        <div className="col-span-7 space-y-1.5">
          {ARMOR_SLOTS.map(({ key, label, hasTalent, hasMod }) => {
            const piece = draft.armor[key];
            const matchedArmor = findCatalogByName(piece.name);
            const cat =
              matchedArmor?.category ??
              (piece.name ? inferItemCategoryForIcon(piece.name, 'brand') : 'named_gear');
            const coreInfo = getCoreBadgeText(piece.coreColor);
            return (
              <button
                key={key}
                type="button"
                onClick={() => openSlotPicker(key)}
                className="w-full text-left rounded bg-[#131722] border border-white/10 hover:border-[var(--accent-color)]/60 transition-colors overflow-hidden"
              >
                {/* Crisp 2px Core Color Bar (Red / Blue / Yellow / Tri-Core) */}
                <div className={`h-[2.5px] w-full ${getCoreBarClass(piece.coreColor)}`} />

                <div className="px-2 py-1.5 flex items-center gap-2 min-w-0">
                  <Division2AutoIcon
                    name={piece.name || label}
                    category={cat}
                    slot={matchedArmor?.slot ?? matchedArmor?.subtype ?? label}
                    rarity={matchedArmor?.rarity}
                    size="sm"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] text-slate-400 truncate">
                        {label}
                        {hasTalent && piece.talent ? ` · ${piece.talent}` : ''}
                      </span>
                      <span
                        className={`text-[8.5px] font-mono font-bold shrink-0 ${coreInfo.cls}`}
                      >
                        {coreInfo.short}
                      </span>
                    </div>

                    <div
                      className={`text-[10.5px] font-semibold truncate leading-tight ${
                        cat === 'exotic'
                          ? 'text-orange-300'
                          : cat === 'gear_set'
                            ? 'text-emerald-300'
                            : piece.name
                              ? 'text-white'
                              : 'text-slate-500'
                      }`}
                    >
                      {piece.name || `Select ${label}`}
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[8.5px] text-slate-400 mt-0.5 truncate">
                      <span className="truncate font-mono">
                        {piece.attributes.length > 0
                          ? piece.attributes.join(' · ')
                          : 'Tap to configure'}
                      </span>
                      {hasMod && piece.mod && (
                        <span className="text-[8.5px] text-slate-300 shrink-0 truncate max-w-[78px]">
                          [{piece.mod}]
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* BOTTOM SKILL ROW: Side-by-Side Skill 1 & Skill 2 Variation Cards */}
      <div className="grid grid-cols-2 gap-1.5">
        {(['skill1', 'skill2'] as SkillSlotKey[]).map((skKey, idx) => {
          const skName = draft.skills[skKey];
          const meta = allSkillVariations.find(
            (v) => v.name.toLowerCase() === skName.toLowerCase()
          );
          return (
            <button
              key={skKey}
              type="button"
              onClick={() => openSlotPicker(skKey)}
              className="text-left p-2 rounded bg-[#131722] border border-white/10 hover:border-[var(--accent-color)]/60 transition-colors flex items-center gap-2 min-w-0"
            >
              <Division2AutoIcon
                name={skName || 'Pulse'}
                category="skill"
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[9px] text-slate-400">
                  Skill {idx + 1}
                </div>
                <div className="text-[10.5px] font-semibold text-white truncate">
                  {skName || 'Select Skill'}
                </div>
                <div className="text-[8.5px] text-slate-400 truncate">
                  {meta?.roleTag || 'SHD Variation'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Notes + Profile Showcase Toggle */}
      <div className="p-2 rounded bg-[#131722] border border-white/10 space-y-1.5">
        <input
          type="text"
          value={draft.notes}
          onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
          placeholder="Optional playstyle notes or rotation..."
          className="w-full px-2 py-1 text-[10.5px] bg-[#0B0E15] border border-white/10 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
        />
        <label className="flex items-center gap-1.5 text-[10.5px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.is_showcased}
            onChange={(e) =>
              setDraft((d) => ({ ...d, is_showcased: e.target.checked }))
            }
            className="accent-[var(--accent-color)]"
          />
          <span>Showcase on Agent Profile</span>
        </label>
      </div>

      {/* QUICK-PICK SLIDE-OVER SELECTOR (Pre-filtered to the tapped slot) */}
      {activeSlot !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickerTitle}
          className="fixed inset-0 z-40 bg-black/70 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSlot(null);
          }}
        >
          <div className="w-[92%] max-w-[360px] h-full bg-[#0F121A] border-l border-[var(--accent-color)]/45 flex flex-col overflow-hidden animate-slide-in-right">
            {/* Slide-Over Header */}
            <div className="px-3 py-2.5 bg-[#090B10] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {pickerTitle}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  Tap an item or customize rolls below
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlot(null)}
                className="px-2.5 py-1 rounded text-[10.5px] font-bold bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110 flex items-center gap-1 shrink-0"
              >
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>Done</span>
              </button>
            </div>

            {/* Scrollable Quick-Pick Controls + Filtered Catalog */}
            <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3 space-y-3">
              {/* ARMOR QUICK CUSTOMIZATION (Core Color, Minor Attributes, Talent, Mod) */}
              {isArmorPicker && activeArmorDraft && activeArmorMeta && (
                <div className="p-2.5 rounded bg-[#141824] border border-white/10 space-y-2.5">
                  {/* Core Color Quick Toggle */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-slate-300">
                      Core Attribute
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'red', label: 'Red (WD)', cls: 'border-red-500/60 bg-red-500/20 text-red-200' },
                          { id: 'blue', label: 'Blue (Arm)', cls: 'border-sky-500/60 bg-sky-500/20 text-sky-200' },
                          { id: 'yellow', label: 'Yellow (ST)', cls: 'border-amber-400/60 bg-amber-400/20 text-amber-200' },
                        ] as const
                      ).map((c) => {
                        const active = activeArmorDraft.coreColor === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                armor: {
                                  ...d.armor,
                                  [activeArmorMeta.key]: {
                                    ...d.armor[activeArmorMeta.key],
                                    coreColor: c.id,
                                  },
                                },
                              }))
                            }
                            className={`py-1 px-1.5 rounded border text-[10px] font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? c.cls
                                : 'bg-black/30 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Minor Attributes Quick Toggle (up to 2) */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-300">
                        Minor Attributes (max 2)
                      </span>
                      <span className="font-mono text-slate-500">
                        {activeArmorDraft.attributes.length}/2
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {ARMOR_MINOR_OPTIONS.map((attr) => {
                        const selected = activeArmorDraft.attributes.includes(attr);
                        return (
                          <button
                            key={attr}
                            type="button"
                            onClick={() =>
                              setDraft((d) => {
                                const current = d.armor[activeArmorMeta.key].attributes;
                                const next = selected
                                  ? current.filter((a) => a !== attr)
                                  : [...current.slice(-1), attr];
                                return {
                                  ...d,
                                  armor: {
                                    ...d.armor,
                                    [activeArmorMeta.key]: {
                                      ...d.armor[activeArmorMeta.key],
                                      attributes: next,
                                    },
                                  },
                                };
                              })
                            }
                            className={`px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition-colors ${
                              selected
                                ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-white'
                                : 'bg-black/30 border-white/10 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {attr}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chest / Backpack Talent Quick Picker */}
                  {activeArmorMeta.hasTalent && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-slate-300">
                        {activeArmorMeta.label} Talent
                      </div>
                      <select
                        value={activeArmorDraft.talent}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            armor: {
                              ...d.armor,
                              [activeArmorMeta.key]: {
                                ...d.armor[activeArmorMeta.key],
                                talent: e.target.value,
                              },
                            },
                          }))
                        }
                        className="w-full px-2 py-1 text-[10.5px] bg-[#0B0E15] border border-white/15 rounded text-white focus:outline-none focus:border-[var(--accent-color)]"
                      >
                        <option value="">Native / None</option>
                        {(activeArmorMeta.key === 'chest'
                          ? talentsBySlot.chest
                          : talentsBySlot.backpack
                        ).map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Gear Mod Quick Toggle (Mask / Backpack / Chest) */}
                  {activeArmorMeta.hasMod && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-slate-300">
                        Gear Mod
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {GEAR_MOD_OPTIONS.map((m) => {
                          const selected = activeArmorDraft.mod === m.label;
                          return (
                            <button
                              key={m.label}
                              type="button"
                              onClick={() =>
                                setDraft((d) => ({
                                  ...d,
                                  armor: {
                                    ...d.armor,
                                    [activeArmorMeta.key]: {
                                      ...d.armor[activeArmorMeta.key],
                                      mod: selected ? '' : m.label,
                                    },
                                  },
                                }))
                              }
                              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition-colors ${
                                selected
                                  ? m.color === 'red'
                                    ? 'bg-red-500/20 border-red-400 text-red-200'
                                    : m.color === 'blue'
                                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                      : 'bg-amber-400/20 border-amber-400 text-amber-200'
                                  : 'bg-black/30 border-white/10 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* WEAPON QUICK CUSTOMIZATION (Talent + 4 Mod Dots) */}
              {isWeaponPicker && activeWeaponDraft && (
                <div className="p-2.5 rounded bg-[#141824] border border-white/10 space-y-2.5">
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-slate-300">
                      Weapon Talent
                    </div>
                    <select
                      value={activeWeaponDraft.talent}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          weapons: {
                            ...d.weapons,
                            [activeSlot as WeaponSlotKey]: {
                              ...d.weapons[activeSlot as WeaponSlotKey],
                              talent: e.target.value,
                            },
                          },
                        }))
                      }
                      className="w-full px-2 py-1 text-[10.5px] bg-[#0B0E15] border border-white/15 rounded text-white focus:outline-none focus:border-[var(--accent-color)]"
                    >
                      <option value="">Native / Default Talent</option>
                      {talentsBySlot.weapon.map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-slate-300">
                      Weapon Mods (4 Attachment Slots)
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {WEAPON_MOD_DEFAULTS.map((modLabel, idx) => {
                        const equipped = activeWeaponDraft.mods[idx];
                        return (
                          <button
                            key={modLabel}
                            type="button"
                            onClick={() =>
                              setDraft((d) => {
                                const cur = d.weapons[activeSlot as WeaponSlotKey];
                                const nextMods: [boolean, boolean, boolean, boolean] = [
                                  ...cur.mods,
                                ] as [boolean, boolean, boolean, boolean];
                                nextMods[idx] = !nextMods[idx];
                                return {
                                  ...d,
                                  weapons: {
                                    ...d.weapons,
                                    [activeSlot as WeaponSlotKey]: {
                                      ...cur,
                                      mods: nextMods,
                                    },
                                  },
                                };
                              })
                            }
                            className={`px-2 py-1 rounded border text-[9.5px] font-medium text-left truncate transition-colors ${
                              equipped
                                ? 'bg-[var(--accent-color)]/18 border-[var(--accent-color)]/70 text-white'
                                : 'bg-black/30 border-white/10 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {modLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SPECIALIZATION LIST */}
              {activeSlot === 'spec' && (
                <div className="space-y-1.5">
                  {specializations.map((spec) => {
                    const active = draft.specialization === spec.name;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => {
                          setDraft((d) => ({ ...d, specialization: spec.name }));
                          setActiveSlot(null);
                        }}
                        className={`w-full text-left p-2.5 rounded border flex items-center gap-2.5 transition-colors ${
                          active
                            ? 'bg-[var(--accent-color)]/15 border-[var(--accent-color)]'
                            : 'bg-[#141824] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <Division2AutoIcon
                          name={spec.name}
                          category="specialization"
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white">
                            {spec.name}
                          </div>
                          <div className="text-[10px] text-slate-300 leading-snug">
                            {SPEC_PERK_SHORT[spec.name] || spec.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* SKILL VARIATIONS SEARCH & LIST */}
              {isSkillPicker && (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Search skill variations (e.g. Hive, Shield, Howl)..."
                      className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#0B0E15] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    {pickerSearch && (
                      <button
                        type="button"
                        onClick={() => setPickerSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    {allSkillVariations
                      .filter((v) => {
                        const q = pickerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          v.name.toLowerCase().includes(q) ||
                          v.family.toLowerCase().includes(q) ||
                          v.roleTag.toLowerCase().includes(q)
                        );
                      })
                      .map((v) => {
                        const active =
                          draft.skills[activeSlot as SkillSlotKey] === v.name;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setDraft((d) => ({
                                ...d,
                                skills: {
                                  ...d.skills,
                                  [activeSlot as SkillSlotKey]: v.name,
                                },
                              }));
                              setActiveSlot(null);
                            }}
                            className={`w-full text-left p-2 rounded border flex items-center gap-2 transition-colors ${
                              active
                                ? 'bg-[var(--accent-color)]/15 border-[var(--accent-color)]'
                                : 'bg-[#141824] border-white/10 hover:border-white/25'
                            }`}
                          >
                            <Division2AutoIcon
                              name={v.name}
                              category="skill"
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold text-white truncate">
                                {v.name}
                              </div>
                              <div className="text-[9.5px] text-slate-400 truncate">
                                {v.family} · {v.roleTag}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* WEAPON OR ARMOR CATALOG PICKER */}
              {(isWeaponPicker || isArmorPicker) && (
                <div className="space-y-2">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder={
                        isWeaponPicker
                          ? 'Search weapons or exotics...'
                          : `Search ${activeArmorMeta?.label} exotics, named, sets, brands...`
                      }
                      className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#0B0E15] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    {pickerSearch && (
                      <button
                        type="button"
                        onClick={() => setPickerSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Quick Category Filter Row */}
                  {(activeSlot === 'primary' || activeSlot === 'secondary') && (
                    <div className="flex flex-wrap gap-1">
                      {['All', 'Exotic', 'AR', 'SMG', 'LMG', 'Rifle', 'Shotgun', 'MMR'].map(
                        (cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => setWeaponClassFilter(cls)}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                              weaponClassFilter === cls
                                ? 'bg-[var(--accent-color)] text-[#0F1117]'
                                : 'bg-white/[0.06] text-slate-300 hover:text-white'
                            }`}
                          >
                            {cls}
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {isArmorPicker && (
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'exotic_named', label: 'Exotic / Named' },
                          { id: 'gear_set', label: 'Gear Sets' },
                          { id: 'brand', label: 'Brands' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setArmorTypeFilter(tab.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                            armorTypeFilter === tab.id
                              ? 'bg-[var(--accent-color)] text-[#0F1117]'
                              : 'bg-white/[0.06] text-slate-300 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Matching Items */}
                  <div className="space-y-1">
                    {pickerItems.map((item) => {
                      const isSelected = isWeaponPicker
                        ? activeWeaponDraft?.name === item.name
                        : activeArmorDraft?.name === item.name;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (isWeaponPicker) {
                              setDraft((d) => ({
                                ...d,
                                weapons: {
                                  ...d.weapons,
                                  [activeSlot as WeaponSlotKey]: {
                                    ...d.weapons[activeSlot as WeaponSlotKey],
                                    name: item.name,
                                    talent: item.talentName || d.weapons[activeSlot as WeaponSlotKey].talent,
                                    mods: [true, true, true, true],
                                  },
                                },
                              }));
                            } else if (activeArmorMeta) {
                              const nativeCore = inferNativeCore(item, item.name);
                              setDraft((d) => ({
                                ...d,
                                armor: {
                                  ...d.armor,
                                  [activeArmorMeta.key]: {
                                    ...d.armor[activeArmorMeta.key],
                                    name: item.name,
                                    coreColor: nativeCore,
                                    talent:
                                      item.talentName ||
                                      (item.category === 'gear_set'
                                        ? ''
                                        : d.armor[activeArmorMeta.key].talent),
                                    attributes:
                                      d.armor[activeArmorMeta.key].attributes.length > 0
                                        ? item.category === 'gear_set'
                                          ? d.armor[activeArmorMeta.key].attributes.slice(0, 1)
                                          : d.armor[activeArmorMeta.key].attributes
                                        : defaultMinorsForRole(
                                            d.role,
                                            item.category === 'gear_set'
                                          ),
                                  },
                                },
                              }));
                            }
                          }}
                          className={`w-full text-left p-2 rounded border flex items-center gap-2 transition-colors ${
                            isSelected
                              ? 'bg-[var(--accent-color)]/16 border-[var(--accent-color)]'
                              : 'bg-[#141824] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <Division2AutoIcon
                            name={item.name}
                            category={item.category}
                            slot={item.slot ?? item.subtype}
                            rarity={item.rarity}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`text-[11px] font-semibold truncate ${
                                  item.rarity === 'Exotic'
                                    ? 'text-orange-300'
                                    : item.rarity === 'Named'
                                      ? 'text-amber-300'
                                      : item.rarity === 'Gear Set'
                                        ? 'text-emerald-300'
                                        : 'text-white'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="text-[9px] text-slate-400 shrink-0">
                                {item.rarity}
                              </span>
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {item.subtype}
                              {item.talentName ? ` · ${item.talentName}` : ''}
                            </div>
                          </div>
                        </button>
                      );
                    })}

                    {pickerItems.length === 0 && (
                      <div className="p-4 text-center text-[11px] text-slate-400 rounded bg-[#141824] border border-white/10 space-y-1">
                        <Sparkles className="w-4 h-4 text-slate-500 mx-auto" />
                        <div>No matching items found for &ldquo;{pickerSearch}&rdquo;.</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
