import {
  createClient,
  type RealtimeChannel,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';
import { isTauriRuntime, openExternalUrl } from '../lib/tauriOverlay';
import { findCatalogItemByNameOrId } from '../data';
import type {
  AgentProfile,
  ArcadeChallengeInvite,
  ArcadeChallengeResponse,
  ArcadeGameType,
  ArcadeRecord,
  BuildRecord,
  CapturedCharacterStats,
  FeaturedProfileItem,
  FriendRecord,
  SharedBuildRecord,
  WishlistRecord,
} from '../types/lootwatch';

// Sanitize env strings identically to Android SupabaseSocialService.stripInvisibleAndQuotes
function sanitizeEnv(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/[\u200B-\u200F\uFEFF\u00AD]/g, '')
    .trim();
}

const DEFAULT_SUPABASE_URL = 'https://rdzicbqckgdxlgawjrep.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_G0Cg9MaU81aBbcBEpelDQQ_95r0GirZ';
const DEFAULT_TAURI_OAUTH_REDIRECT_URL = 'lootwatch://auth-callback';
const DEFAULT_LOCAL_OAUTH_REDIRECT_URL = 'http://localhost:1420';

const supabaseUrl = (
  sanitizeEnv(import.meta.env.VITE_SUPABASE_URL) || DEFAULT_SUPABASE_URL
).replace(/\/+$/, '');
export const SUPABASE_URL = supabaseUrl;
const supabaseAnonKey =
  sanitizeEnv(import.meta.env.VITE_SUPABASE_ANON_KEY) || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl) &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseUrl.includes('YOUR_SUPABASE_URL') &&
  !supabaseUrl.includes('YOUR_ACTUAL_SUPABASE_URL_HERE') &&
  !supabaseAnonKey.includes('your-supabase-anon-key') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY') &&
  !supabaseAnonKey.includes('YOUR_ACTUAL_SUPABASE_ANON_KEY_HERE');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

const LOCAL_KEYS = {
  profile: 'lootwatch_profile_v2',
  wishlist: 'lootwatch_wishlist_v2',
  wishlistAcquired: 'lootwatch_wishlist_acquired_v1',
  builds: 'lootwatch_builds_v2',
  friends: 'lootwatch_friends_v2',
  sharedBuilds: 'lootwatch_shared_builds_v2',
  walkthroughProgress: 'lootwatch_walkthrough_progress_v1',
  arcadeRecords: 'lootwatch_arcade_records_v2',
};

// Android SocialUtils.normalizeWishlistItemId parity
export function normalizeWishlistItemId(itemName: string, resolvedCatalogId?: string): string {
  if (resolvedCatalogId && resolvedCatalogId.trim()) return resolvedCatalogId.trim();
  const slug = itemName
    .trim()
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug ? `wish_${slug}` : `wish_${Date.now()}`;
}

// Android SocialUtils.generateFriendCode parity (6-char unambiguous alphanumeric)
export function generateFriendCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function isUuid(value?: string): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

// =========================================================================
// ANDROID CustomBuildDraft <-> WINDOWS BuildRecord BIDIRECTIONAL JSON CODEC
// Matches CustomBuildModels.kt (CustomBuildJsonCodec) 100%
// =========================================================================

interface AndroidCustomArmorPiece {
  slot: 'MASK' | 'CHEST' | 'HOLSTER' | 'BACKPACK' | 'GLOVES' | 'KNEEPADS';
  itemId: string;
  itemName: string;
  setOrBrandName: string;
  rarityLabel: string;
  coreType: 'RED' | 'BLUE' | 'YELLOW';
  coreValue: number;
  attribute1Name: string;
  attribute1Value: number;
  attribute2Name: string;
  attribute2Value: number;
  talentName: string;
  gearModName: string;
  gearModValue: number;
}

interface AndroidCustomWeaponSlot {
  role: 'PRIMARY' | 'SECONDARY' | 'SIDEARM';
  itemId: string;
  itemName: string;
  weaponClass: string;
  rarityLabel: string;
  coreStatName: string;
  coreStatValue: number;
  secondStatName: string;
  secondStatValue: number;
  thirdStatName: string;
  thirdStatValue: number;
  talentName: string;
  opticMod: string;
  magazineMod: string;
  underbarrelMod: string;
  muzzleMod: string;
}

interface AndroidCustomGadgetSlot {
  slotNumber: number;
  gadgetFamily: string;
  variantName: string;
  mod1: string;
  mod2: string;
  mod3: string;
}

interface AndroidCustomBuildDraft {
  id?: number;
  name: string;
  notes?: string;
  description?: string;
  combatLoop?: string;
  specializationId?: string;
  specializationName?: string;
  primaryWeapon?: Partial<AndroidCustomWeaponSlot>;
  secondaryWeapon?: Partial<AndroidCustomWeaponSlot>;
  sidearm?: Partial<AndroidCustomWeaponSlot>;
  mask?: Partial<AndroidCustomArmorPiece>;
  chest?: Partial<AndroidCustomArmorPiece>;
  holster?: Partial<AndroidCustomArmorPiece>;
  backpack?: Partial<AndroidCustomArmorPiece>;
  gloves?: Partial<AndroidCustomArmorPiece>;
  kneepads?: Partial<AndroidCustomArmorPiece>;
  skill1?: Partial<AndroidCustomGadgetSlot>;
  skill2?: Partial<AndroidCustomGadgetSlot>;
  modeTag?: string | null;
  mode_tag?: string | null;
  isPublic?: boolean;
  is_public?: boolean;
  cloudBuildId?: string;
  cloud_build_id?: string;
  schemaVersion?: number;
  // Overlay hint fields preserved cleanly alongside Android fields
  role?: BuildRecord['role'];
  gearSummary?: string;
  capturedStats?: CapturedCharacterStats;
}

function makeAndroidWeapon(
  role: 'PRIMARY' | 'SECONDARY' | 'SIDEARM',
  name?: string
): AndroidCustomWeaponSlot {
  const clean = (name ?? '').trim();
  const cat = clean ? findCatalogItemByNameOrId(undefined, clean) : undefined;
  return {
    role,
    itemId: cat?.id ?? '',
    itemName: clean,
    weaponClass: cat?.subtype ?? '',
    rarityLabel: cat?.rarity ?? '',
    coreStatName: 'Weapon Damage',
    coreStatValue: 15,
    secondStatName: '',
    secondStatValue: 0,
    thirdStatName: 'Damage to Targets Out of Cover',
    thirdStatValue: 10,
    talentName: cat?.talentName ?? '',
    opticMod: '',
    magazineMod: '',
    underbarrelMod: '',
    muzzleMod: '',
  };
}

function makeAndroidArmor(
  slot: 'MASK' | 'CHEST' | 'HOLSTER' | 'BACKPACK' | 'GLOVES' | 'KNEEPADS',
  name: string | undefined,
  coreType: 'RED' | 'BLUE' | 'YELLOW'
): AndroidCustomArmorPiece {
  const clean = (name ?? '').trim();
  const cat = clean ? findCatalogItemByNameOrId(undefined, clean) : undefined;
  return {
    slot,
    itemId: cat?.id ?? '',
    itemName: clean,
    setOrBrandName: cat?.category === 'gear_set' || cat?.category === 'brand' ? cat.name : '',
    rarityLabel: cat?.rarity ?? '',
    coreType,
    coreValue: coreType === 'BLUE' ? 170000 : coreType === 'YELLOW' ? 1 : 15,
    attribute1Name: 'Critical Hit Chance',
    attribute1Value: 6,
    attribute2Name: 'Critical Hit Damage',
    attribute2Value: 12,
    talentName: cat?.talentName ?? '',
    gearModName: '',
    gearModValue: 0,
  };
}

function makeAndroidSkill(slotNumber: number, name?: string): AndroidCustomGadgetSlot {
  const clean = (name ?? '').trim();
  return {
    slotNumber,
    gadgetFamily: clean,
    variantName: clean,
    mod1: '',
    mod2: '',
    mod3: '',
  };
}

export function buildRecordToAndroidDraftJson(
  build: Omit<BuildRecord, 'id'> & { id?: string },
  cloudId: string
): AndroidCustomBuildDraft {
  // Distribute core_red / core_blue / core_yellow across the 6 armor slots so Android counts match!
  const cores: Array<'RED' | 'BLUE' | 'YELLOW'> = [];
  for (let i = 0; i < Math.min(6, Math.max(0, build.core_red)); i++) cores.push('RED');
  for (let i = 0; i < Math.min(6 - cores.length, Math.max(0, build.core_blue)); i++) cores.push('BLUE');
  for (let i = 0; i < Math.min(6 - cores.length, Math.max(0, build.core_yellow)); i++) cores.push('YELLOW');
  while (cores.length < 6) cores.push('RED');

  const specSlug = `td2_spec_${build.specialization.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

  return {
    id: 0,
    name: build.name.trim() || 'Untitled SHD Build',
    notes: build.notes ?? '',
    description: build.gear_summary || build.notes || '',
    combatLoop: build.notes ?? '',
    specializationId: specSlug,
    specializationName: build.specialization || 'Gunner',
    primaryWeapon: makeAndroidWeapon('PRIMARY', build.primary_weapon),
    secondaryWeapon: makeAndroidWeapon('SECONDARY', build.secondary_weapon),
    sidearm: makeAndroidWeapon('SIDEARM', build.sidearm),
    mask: makeAndroidArmor('MASK', build.mask, cores[0]),
    chest: makeAndroidArmor('CHEST', build.chest, cores[1]),
    holster: makeAndroidArmor('HOLSTER', build.holster, cores[2]),
    backpack: makeAndroidArmor('BACKPACK', build.backpack, cores[3]),
    gloves: makeAndroidArmor('GLOVES', build.gloves, cores[4]),
    kneepads: makeAndroidArmor('KNEEPADS', build.kneepads, cores[5]),
    skill1: makeAndroidSkill(1, build.skill_1),
    skill2: makeAndroidSkill(2, build.skill_2),
    modeTag: build.mode_tag ?? build.role ?? 'PvE',
    isPublic: build.is_public ?? true,
    cloudBuildId: cloudId,
    schemaVersion: 2,
    role: build.role,
    gearSummary: build.gear_summary,
    capturedStats: build.captured_stats,
  };
}

type RawBuildDict = Record<string, unknown>;

function parseRawBuildJson(raw: unknown): RawBuildDict | null {
  let current: unknown = raw;
  // Unwrap single- or double-encoded JSON strings safely (up to 3 passes)
  for (let depth = 0; depth < 3 && typeof current === 'string'; depth += 1) {
    const trimmed = current.trim();
    if (!trimmed) return null;
    try {
      current = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  if (current && typeof current === 'object' && !Array.isArray(current)) {
    return current as RawBuildDict;
  }
  return null;
}

function readNonEmptyString(
  obj: RawBuildDict | null | undefined,
  ...keys: string[]
): string | undefined {
  if (!obj) return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

function readFiniteNumber(
  obj: RawBuildDict | null | undefined,
  ...keys: string[]
): number | undefined {
  if (!obj) return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return undefined;
}

function readNestedDict(
  obj: RawBuildDict | null | undefined,
  ...keys: string[]
): RawBuildDict | undefined {
  if (!obj) return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      return val as RawBuildDict;
    }
  }
  return undefined;
}

function readWeaponLabel(
  draft: RawBuildDict | null,
  row: RawBuildDict,
  draftKeys: string[],
  rowKeys: string[]
): string | undefined {
  if (draft) {
    for (const key of draftKeys) {
      const val = draft[key];
      if (typeof val === 'string' && val.trim()) return val.trim();
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const rec = val as RawBuildDict;
        const label = readNonEmptyString(
          rec,
          'itemName',
          'item_name',
          'weaponName',
          'weapon_name',
          'name',
          'title'
        );
        if (label) return label;
      }
    }
  }
  for (const key of rowKeys) {
    const val = row[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const rec = val as RawBuildDict;
      const label = readNonEmptyString(
        rec,
        'itemName',
        'item_name',
        'weaponName',
        'weapon_name',
        'name',
        'title'
      );
      if (label) return label;
    }
  }
  return undefined;
}

interface ParsedArmorSlot {
  label?: string;
  coreType?: string;
}

function readArmorSlot(
  draft: RawBuildDict | null,
  row: RawBuildDict,
  slotKey: string
): ParsedArmorSlot {
  const candidateSources: unknown[] = [];
  if (draft) {
    candidateSources.push(draft[slotKey]);
    const armorGroup = readNestedDict(draft, 'armor', 'gear', 'gearSlots', 'gear_slots');
    if (armorGroup) candidateSources.push(armorGroup[slotKey]);
  }
  candidateSources.push(row[slotKey]);

  for (const src of candidateSources) {
    if (!src) continue;
    if (typeof src === 'string' && src.trim()) {
      return { label: src.trim() };
    }
    if (typeof src === 'object' && !Array.isArray(src)) {
      const rec = src as RawBuildDict;
      const label = readNonEmptyString(
        rec,
        'itemName',
        'item_name',
        'name',
        'setOrBrandName',
        'set_or_brand_name',
        'brandName',
        'brand_name',
        'brand',
        'setName',
        'set_name'
      );
      const coreType = readNonEmptyString(rec, 'coreType', 'core_type', 'coreColor', 'core_color', 'core');
      if (label || coreType) {
        return { label, coreType };
      }
    }
  }
  return {};
}

function readSkillLabel(
  draft: RawBuildDict | null,
  row: RawBuildDict,
  draftKeys: string[],
  rowKeys: string[]
): string | undefined {
  if (draft) {
    for (const key of draftKeys) {
      const val = draft[key];
      if (typeof val === 'string' && val.trim()) return val.trim();
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const rec = val as RawBuildDict;
        const label = readNonEmptyString(
          rec,
          'variantName',
          'variant_name',
          'skillName',
          'skill_name',
          'name',
          'gadgetFamily',
          'gadget_family',
          'family'
        );
        if (label) return label;
      }
    }
    const skillsGroup = readNestedDict(draft, 'skills');
    if (skillsGroup) {
      for (const key of draftKeys) {
        const val = skillsGroup[key];
        if (typeof val === 'string' && val.trim()) return val.trim();
      }
    }
  }
  for (const key of rowKeys) {
    const val = row[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return undefined;
}

function inferRoleFromCores(
  red: number,
  blue: number,
  yellow: number,
  modeTag?: string
): BuildRecord['role'] {
  const m = (modeTag ?? '').toLowerCase();
  if (m.includes('heal')) return 'Healer';
  if (m.includes('tank')) return 'Tank';
  if (m.includes('skill')) return 'Skill';
  if (red >= 4) return 'DPS';
  if (blue >= 4) return 'Tank';
  if (yellow >= 4) return 'Skill';
  return 'Hybrid';
}

export function androidRowToBuildRecord(
  row: Record<string, unknown>,
  fallbackUserId?: string
): BuildRecord {
  const draft = parseRawBuildJson(
    row.build_json ?? row.build_snapshot ?? row.build_data ?? row.payload
  );

  const maskSlot = readArmorSlot(draft, row, 'mask');
  const chestSlot = readArmorSlot(draft, row, 'chest');
  const holsterSlot = readArmorSlot(draft, row, 'holster');
  const backpackSlot = readArmorSlot(draft, row, 'backpack');
  const glovesSlot = readArmorSlot(draft, row, 'gloves');
  const kneepadsSlot = readArmorSlot(draft, row, 'kneepads');

  const armorSlots = [
    maskSlot,
    chestSlot,
    holsterSlot,
    backpackSlot,
    glovesSlot,
    kneepadsSlot,
  ];

  let coreRed = 0;
  let coreBlue = 0;
  let coreYellow = 0;
  let countedAnyArmor = false;

  for (const piece of armorSlots) {
    const itemName = (piece.label ?? '').trim();
    const coreNorm = (piece.coreType ?? '').trim().toUpperCase();
    if (!itemName && !coreNorm) continue;
    countedAnyArmor = true;
    const lower = itemName.toLowerCase();
    if (lower === 'memento' || lower === 'ninjabike messenger backpack') {
      coreRed += 1;
      coreBlue += 1;
      coreYellow += 1;
    } else if (coreNorm === 'BLUE' || coreNorm === 'ARMOR') {
      coreBlue += 1;
    } else if (coreNorm === 'YELLOW' || coreNorm === 'SKILL') {
      coreYellow += 1;
    } else {
      coreRed += 1;
    }
  }

  const explicitRed =
    readFiniteNumber(draft, 'coreRed', 'core_red') ??
    readFiniteNumber(row, 'core_red', 'coreRed');
  const explicitBlue =
    readFiniteNumber(draft, 'coreBlue', 'core_blue') ??
    readFiniteNumber(row, 'core_blue', 'coreBlue');
  const explicitYellow =
    readFiniteNumber(draft, 'coreYellow', 'core_yellow') ??
    readFiniteNumber(row, 'core_yellow', 'coreYellow');

  if (!countedAnyArmor) {
    coreRed = explicitRed ?? 6;
    coreBlue = explicitBlue ?? 0;
    coreYellow = explicitYellow ?? 0;
  } else if (
    !armorSlots.some((p) => Boolean(p.coreType)) &&
    (explicitRed !== undefined || explicitBlue !== undefined || explicitYellow !== undefined)
  ) {
    // If flat armor names were saved without per-piece coreType, prefer saved explicit core counts
    coreRed = explicitRed ?? coreRed;
    coreBlue = explicitBlue ?? coreBlue;
    coreYellow = explicitYellow ?? coreYellow;
  }

  const specName =
    readNonEmptyString(
      draft,
      'specializationName',
      'specialization_name',
      'specialization',
      'spec'
    ) ??
    readNonEmptyString(
      row,
      'specialization',
      'specialization_name',
      'specializationName',
      'spec'
    ) ??
    'Gunner';

  if (
    specName.toLowerCase() === 'technician' &&
    countedAnyArmor &&
    armorSlots.some((p) => Boolean(p.coreType)) &&
    coreYellow < 6
  ) {
    coreYellow += 1;
  }

  const modeTag =
    readNonEmptyString(row, 'mode_tag', 'modeTag') ??
    readNonEmptyString(draft, 'modeTag', 'mode_tag');

  const validRoles = ['DPS', 'Tank', 'Skill', 'Hybrid', 'Healer'] as const;
  const candidateRole =
    readNonEmptyString(draft, 'role') ?? readNonEmptyString(row, 'role') ?? '';
  const role: BuildRecord['role'] = validRoles.includes(
    candidateRole as (typeof validRoles)[number]
  )
    ? (candidateRole as BuildRecord['role'])
    : inferRoleFromCores(coreRed, coreBlue, coreYellow, modeTag);

  const mask = maskSlot.label;
  const chest = chestSlot.label;
  const holster = holsterSlot.label;
  const backpack = backpackSlot.label;
  const gloves = glovesSlot.label;
  const kneepads = kneepadsSlot.label;

  const summaryParts = [mask, chest, backpack, holster, gloves, kneepads].filter(Boolean);
  const gearSummary =
    readNonEmptyString(draft, 'gearSummary', 'gear_summary', 'description') ??
    readNonEmptyString(row, 'gear_summary', 'gearSummary', 'description') ??
    (summaryParts.length > 0 ? summaryParts.slice(0, 3).join(' · ') : 'Custom SHD Build');

  const primaryWeapon =
    readWeaponLabel(
      draft,
      row,
      ['primaryWeapon', 'primary_weapon', 'primary'],
      ['primary_weapon', 'primaryWeapon']
    ) ?? "St. Elmo's Engine";

  const secondaryWeapon = readWeaponLabel(
    draft,
    row,
    ['secondaryWeapon', 'secondary_weapon', 'secondary'],
    ['secondary_weapon', 'secondaryWeapon']
  );

  const sidearm = readWeaponLabel(
    draft,
    row,
    ['sidearm', 'sidearmWeapon', 'sidearm_weapon', 'pistol'],
    ['sidearm', 'sidearm_weapon', 'sidearmWeapon']
  );

  const skill1 = readSkillLabel(
    draft,
    row,
    ['skill1', 'skill_1'],
    ['skill_1', 'skill1']
  );

  const skill2 = readSkillLabel(
    draft,
    row,
    ['skill2', 'skill_2'],
    ['skill_2', 'skill2']
  );

  const capturedStats = (draft?.capturedStats ??
    draft?.captured_stats ??
    row.captured_stats ??
    row.capturedStats) as BuildRecord['captured_stats'];

  const resolvedId =
    readNonEmptyString(row, 'id') ??
    readNonEmptyString(draft, 'cloudBuildId', 'cloud_build_id', 'id') ??
    crypto.randomUUID();

  const resolvedName =
    readNonEmptyString(row, 'build_name', 'buildName', 'name', 'title') ??
    readNonEmptyString(draft, 'name', 'build_name', 'buildName', 'title') ??
    'Untitled SHD Build';

  const resolvedPublic =
    row.is_public !== undefined
      ? Boolean(row.is_public)
      : draft?.isPublic !== undefined
        ? Boolean(draft.isPublic)
        : draft?.is_public !== undefined
          ? Boolean(draft.is_public)
          : true;

  return {
    id: resolvedId,
    user_id: readNonEmptyString(row, 'user_id', 'userId') ?? fallbackUserId,
    name: resolvedName,
    specialization: specName,
    role,
    primary_weapon: primaryWeapon,
    secondary_weapon: secondaryWeapon,
    sidearm,
    mask,
    chest,
    holster,
    backpack,
    gloves,
    kneepads,
    skill_1: skill1,
    skill_2: skill2,
    gear_summary: gearSummary,
    core_red: coreRed,
    core_blue: coreBlue,
    core_yellow: coreYellow,
    notes:
      readNonEmptyString(draft, 'notes', 'combatLoop', 'combat_loop') ??
      readNonEmptyString(row, 'notes', 'combat_loop'),
    captured_stats: capturedStats,
    mode_tag: modeTag,
    is_public: resolvedPublic,
    is_showcased: Boolean(row.is_showcased ?? draft?.is_showcased ?? draft?.isShowcased ?? false),
    updated_at:
      readNonEmptyString(row, 'updated_at', 'updatedAt', 'created_at', 'createdAt') ??
      readNonEmptyString(draft, 'updated_at', 'updatedAt'),
  };
}

// =========================================================================
// LOCAL OFFLINE FALLBACK STORAGE
// =========================================================================

const DEFAULT_WISHLIST: WishlistRecord[] = [
  {
    id: 'td2_item_st_elmo',
    item_id: 'td2_item_st_elmo',
    item_name: "St. Elmo's Engine",
    category: 'Exotic',
    rarity: 'Exotic',
    drop_source: 'AR Targeted Loot (Countdown / The Summit) & Exotic Caches',
    notes: '15% AR Damage • 21% Health Damage • 10% DTTOC',
    acquired: false,
  },
  {
    id: 'td2_gmod_pfe',
    item_id: 'td2_gmod_pfe',
    item_name: 'Protection from Elites Mod',
    category: 'Blue Gear Mod',
    rarity: 'Gear Mod',
    drop_source: 'Gear System Mods Targeted Loot (Countdown / The Summit / Open World)',
    notes: '+13.0% Protection from Elites',
    acquired: false,
  },
  {
    id: 'td2_item_foxs_prayer',
    item_id: 'td2_item_foxs_prayer',
    item_name: "Fox's Prayer",
    category: 'Named',
    rarity: 'Named',
    drop_source: 'Overlord Armaments / Kneepads Targeted Loot & Named Item Caches',
    notes: '8% DTTOC + 12% CHD',
    acquired: false,
  },
];

const DEFAULT_BUILDS: BuildRecord[] = [
  {
    id: 'local-b-1',
    name: "Striker's Countdown DPS",
    specialization: 'Gunner',
    role: 'DPS',
    primary_weapon: "St. Elmo's Engine",
    secondary_weapon: 'Lefty',
    sidearm: 'TDI "Kard" Custom',
    mask: "Coyote's Mask",
    chest: 'Ceska Vyroba (Obliterate)',
    holster: "Striker's Battlegear",
    backpack: "Striker's Battlegear",
    gloves: "Striker's Battlegear",
    kneepads: "Striker's Battlegear",
    skill_1: 'Reviver Hive',
    skill_2: 'Crusader Shield',
    gear_summary: "4pc Striker's · Coyote's Mask · Ceska Obliterate Chest",
    core_red: 6,
    core_blue: 0,
    core_yellow: 0,
    notes: 'Stack to 100 on Hunters with Lefty, then swap to St. Elmo for shock CC.',
    mode_tag: 'Countdown',
    is_public: true,
    is_showcased: true,
  },
  {
    id: 'local-b-2',
    name: 'Heartbreaker Technician Hybrid',
    specialization: 'Technician',
    role: 'Hybrid',
    primary_weapon: 'Kingbreaker',
    secondary_weapon: "Rock n' Roll",
    sidearm: 'TDI "Kard" Custom',
    mask: 'Heartbreaker',
    chest: 'Closer',
    holster: 'Heartbreaker',
    backpack: 'Memento',
    gloves: 'Heartbreaker',
    kneepads: 'Heartbreaker',
    skill_1: 'Crusader Shield',
    skill_2: 'Reviver Hive',
    gear_summary: '4pc Heartbreaker · Closer Chest · Memento Backpack',
    core_red: 2,
    core_blue: 4,
    core_yellow: 1,
    notes: 'Linked Laser Pointer auto-pulses every target for instant Heartbreaker stacks.',
    mode_tag: 'Countdown',
    is_public: true,
    is_showcased: true,
  },
];

const DEFAULT_PROFILE: AgentProfile = {
  id: 'local-agent',
  username: 'shd_agent',
  display_name: 'Local SHD Agent',
  friend_code: 'SHD420',
  favorite_role: 'DPS',
  favorite_weapon: "St. Elmo's Engine",
  favorite_gear: "Striker's Battlegear",
  showcased_build_ids: ['local-b-1'],
  featured_items: [
    {
      id: 'td2_item_st_elmo',
      name: "St. Elmo's Engine",
      source: 'wishlist',
      category: 'Exotic',
      subtitle: 'Wishlist Target',
    },
  ],
};

const DEFAULT_FRIENDS: FriendRecord[] = [
  {
    id: 'fr-1',
    friend_user_id: 'agent-kyuox',
    username: 'Kyuox',
    display_name: 'Kyuox',
    friend_code: 'KYU0XX',
    is_playing_division_2: true,
    current_activity: 'Countdown',
    favorite_role: 'DPS',
    favorite_weapon: 'Ouroboros',
    favorite_gear: 'Memento',
    status: 'accepted',
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function loadAcquiredMap(): Record<string, boolean> {
  return readJson<Record<string, boolean>>(LOCAL_KEYS.wishlistAcquired, {});
}
function setAcquiredLocal(itemKey: string, acquired: boolean): void {
  const map = loadAcquiredMap();
  map[itemKey] = acquired;
  writeJson(LOCAL_KEYS.wishlistAcquired, map);
}

export function loadLocalProfile(): AgentProfile {
  return readJson<AgentProfile>(LOCAL_KEYS.profile, DEFAULT_PROFILE);
}
export function saveLocalProfile(profile: AgentProfile): void {
  writeJson(LOCAL_KEYS.profile, profile);
}

export function loadLocalWishlist(): WishlistRecord[] {
  return readJson<WishlistRecord[]>(LOCAL_KEYS.wishlist, DEFAULT_WISHLIST);
}
export function saveLocalWishlist(items: WishlistRecord[]): void {
  writeJson(LOCAL_KEYS.wishlist, items);
}

export function loadLocalBuilds(): BuildRecord[] {
  return readJson<BuildRecord[]>(LOCAL_KEYS.builds, DEFAULT_BUILDS);
}
export function saveLocalBuilds(builds: BuildRecord[]): void {
  writeJson(LOCAL_KEYS.builds, builds);
}

export function loadLocalFriends(): FriendRecord[] {
  return readJson<FriendRecord[]>(LOCAL_KEYS.friends, DEFAULT_FRIENDS);
}
export function saveLocalFriends(friends: FriendRecord[]): void {
  writeJson(LOCAL_KEYS.friends, friends);
}

export function loadLocalSharedBuilds(): SharedBuildRecord[] {
  return readJson<SharedBuildRecord[]>(LOCAL_KEYS.sharedBuilds, []);
}
export function saveLocalSharedBuilds(shared: SharedBuildRecord[]): void {
  writeJson(LOCAL_KEYS.sharedBuilds, shared);
}

export function loadLocalWalkthroughProgress(): string[] {
  return readJson<string[]>(LOCAL_KEYS.walkthroughProgress, []);
}
export function saveLocalWalkthroughProgress(ids: string[]): void {
  writeJson(LOCAL_KEYS.walkthroughProgress, ids);
}

export function loadLocalArcadeRecords(): ArcadeRecord[] {
  return readJson<ArcadeRecord[]>(LOCAL_KEYS.arcadeRecords, []);
}
export function saveLocalArcadeRecords(records: ArcadeRecord[]): void {
  writeJson(LOCAL_KEYS.arcadeRecords, records);
}

export function extractWalkthroughProgressFromUser(user: User): string[] {
  const raw = user.user_metadata?.lootwatch_walkthrough_progress;
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v)).filter(Boolean);
  }
  return [];
}

/**
 * Persists Walkthrough completion (Hunter Masks, Raid/Incursion encounters, and step checklists)
 * to the authenticated user's Supabase profile metadata without altering Android public table schemas.
 */
export async function syncWalkthroughProgressToSupabase(ids: string[]): Promise<void> {
  saveLocalWalkthroughProgress(ids);
  if (!supabase) return;
  try {
    await supabase.auth.updateUser({
      data: { lootwatch_walkthrough_progress: ids },
    });
  } catch {
    // Non-fatal: localStorage always retains completion state
  }
}

export function clearAllLocalCaches(): void {
  Object.values(LOCAL_KEYS).forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}

// =========================================================================
// DISCORD OAUTH (Matches SupabaseSocialService.kt: PKCE + scopes="identify")
// =========================================================================

export function mapAuthUserToProfile(user: User): AgentProfile {
  const meta = user.user_metadata ?? {};
  const customClaims =
    meta.custom_claims && typeof meta.custom_claims === 'object'
      ? (meta.custom_claims as Record<string, unknown>)
      : {};

  // Exact Android SupabaseSocialService.extractSessionFromUserJson precedence
  const username =
    String(
      customClaims.global_name ||
        meta.full_name ||
        meta.user_name ||
        meta.name ||
        meta.preferred_username ||
        (user.email ? user.email.split('@')[0] : '') ||
        'Agent'
    ).trim();

  const loadoutMeta =
    meta.lootwatch_loadout && typeof meta.lootwatch_loadout === 'object'
      ? (meta.lootwatch_loadout as Record<string, unknown>)
      : {};

  return {
    id: user.id,
    discord_id: meta.provider_id
      ? String(meta.provider_id)
      : meta.sub
      ? String(meta.sub)
      : undefined,
    username,
    display_name: username,
    avatar_url: meta.avatar_url
      ? String(meta.avatar_url)
      : meta.picture
      ? String(meta.picture)
      : undefined,
    favorite_role: normalizeFavoriteRole(loadoutMeta.favorite_role),
    favorite_weapon: loadoutMeta.favorite_weapon
      ? String(loadoutMeta.favorite_weapon)
      : undefined,
    favorite_gear: loadoutMeta.favorite_gear
      ? String(loadoutMeta.favorite_gear)
      : undefined,
    showcased_build_ids: [],
    featured_items: [],
  };
}

/**
 * Discord OAuth sign-in matching Android SupabaseSocialService.kt:
 * - PKCE flow
 * - `scopes: 'identify'`
 * - Redirects to `lootwatch://auth-callback` in Tauri Windows builds (or active origin in browser preview).
 */
export async function signInWithDiscord(): Promise<{ error?: string }> {
  if (!supabase) {
    return {
      error:
        'Set DEFAULT_SUPABASE_URL and DEFAULT_SUPABASE_ANON_KEY in src/services/supabase.ts (or .env) to link Discord with your LootWatch Supabase project.',
    };
  }

  const configuredRedirect = sanitizeEnv(import.meta.env.VITE_OAUTH_REDIRECT_URL);
  // Desktop Tauri builds always default to lootwatch://auth-callback with zero manual config;
  // local dev defaults automatically to http://localhost:1420.
  const redirectTo = isTauriRuntime()
    ? DEFAULT_TAURI_OAUTH_REDIRECT_URL
    : configuredRedirect ||
      (import.meta.env.DEV
        ? DEFAULT_LOCAL_OAUTH_REDIRECT_URL
        : typeof window !== 'undefined' && window.location?.origin
          ? window.location.origin
          : DEFAULT_LOCAL_OAUTH_REDIRECT_URL);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'discord',
    options: {
      redirectTo,
      scopes: 'identify',
      skipBrowserRedirect: isTauriRuntime(),
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (isTauriRuntime() && data?.url) {
    await openExternalUrl(data.url);
  }

  return {};
}

/**
 * Completes Discord OAuth callback from either PKCE `?code=...` or implicit `#access_token=...`
 * (matching SupabaseSocialService.completeOAuthCallback) and surfaces any OAuth/exchange errors.
 */
export async function handleDeepLinkAuthCallback(
  callbackUrl: string
): Promise<{ error?: string }> {
  if (!supabase) {
    return {
      error:
        'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }
  try {
    const parsed = new URL(callbackUrl);
    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));

    const oauthError =
      parsed.searchParams.get('error') || hashParams.get('error');
    const oauthErrorDesc =
      parsed.searchParams.get('error_description') ||
      hashParams.get('error_description');
    if (oauthError || oauthErrorDesc) {
      return {
        error: `Discord sign-in failed: ${oauthErrorDesc || oauthError}`,
      };
    }

    const code = parsed.searchParams.get('code') || hashParams.get('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return { error: `Discord OAuth exchange failed: ${error.message}` };
      }
      return {};
    }

    const accessToken =
      hashParams.get('access_token') || parsed.searchParams.get('access_token');
    const refreshToken =
      hashParams.get('refresh_token') || parsed.searchParams.get('refresh_token');
    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) {
        return { error: `Discord session restore failed: ${error.message}` };
      }
      return {};
    }

    return {
      error: 'Discord OAuth callback did not contain an authorization code or session token.',
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? `Malformed OAuth callback URL: ${err.message}`
          : 'Malformed OAuth callback URL.',
    };
  }
}

export async function signOutDiscord(userId?: string): Promise<void> {
  if (!supabase) return;
  if (userId) {
    await updatePresence(userId, false);
  }
  await supabase.auth.signOut();
}

// =========================================================================
// SUPABASE TABLES (100% EXACT ANDROID SCHEMA PARITY WITH SupabaseSocialService.kt)
// =========================================================================

function parseStringList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try {
      const arr = JSON.parse(raw) as unknown[];
      return Array.isArray(arr) ? arr.map((v) => String(v).trim()).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function hydrateFeaturedItems(ids: string[]): FeaturedProfileItem[] {
  return ids.slice(0, 4).map((rawId) => {
    const cleanId = rawId.replace(/^(?:wish:|build:)/, '');
    const cat = findCatalogItemByNameOrId(cleanId, cleanId);
    return {
      id: rawId,
      name: cat?.name ?? cleanId,
      source: rawId.startsWith('build:') ? 'build' : 'wishlist',
      category: cat?.rarity ?? 'Featured',
      subtitle: cat?.subtype ?? 'Synced from LootWatch',
    };
  });
}

const LOADOUT_PREFIX = 'LW_LOADOUT:';

function normalizeFavoriteRole(raw: unknown): AgentProfile['favorite_role'] {
  if (raw === 'Tank' || raw === 'DPS' || raw === 'Support' || raw === 'Healer') {
    return raw;
  }
  return undefined;
}

function extractLoadoutFromProfileRow(row: Record<string, unknown> | null | undefined): {
  favorite_role?: AgentProfile['favorite_role'];
  favorite_weapon?: string;
  favorite_gear?: string;
} {
  if (!row) return {};
  const directRole = normalizeFavoriteRole(row.favorite_role);
  const directWeapon = row.favorite_weapon ? String(row.favorite_weapon).trim() : undefined;
  const directGear = row.favorite_gear ? String(row.favorite_gear).trim() : undefined;

  if (directRole || directWeapon || directGear) {
    return {
      favorite_role: directRole,
      favorite_weapon: directWeapon || undefined,
      favorite_gear: directGear || undefined,
    };
  }

  const rawLegacy = row.favorite_activity ? String(row.favorite_activity) : '';
  if (rawLegacy.startsWith(LOADOUT_PREFIX)) {
    try {
      const parsed = JSON.parse(rawLegacy.slice(LOADOUT_PREFIX.length)) as Record<string, unknown>;
      return {
        favorite_role: normalizeFavoriteRole(parsed.r),
        favorite_weapon: parsed.w ? String(parsed.w).trim() : undefined,
        favorite_gear: parsed.g ? String(parsed.g).trim() : undefined,
      };
    } catch {
      return {};
    }
  }
  return {};
}

function encodeLoadoutFallback(profile: AgentProfile): string | null {
  if (!profile.favorite_role && !profile.favorite_weapon && !profile.favorite_gear) {
    return null;
  }
  return `${LOADOUT_PREFIX}${JSON.stringify({
    r: profile.favorite_role ?? '',
    w: profile.favorite_weapon ?? '',
    g: profile.favorite_gear ?? '',
  })}`;
}

/**
 * Ensures & fetches the signed-in user's row in `public.profiles` using exact Android columns
 * plus optional LootWatch loadout showcase fields (`favorite_role`, `favorite_weapon`, `favorite_gear`).
 */
export async function fetchProfile(
  userId: string,
  fallback: AgentProfile
): Promise<AgentProfile> {
  if (!supabase) return loadLocalProfile();

  const { data: existing } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  const row = (existing as Record<string, unknown> | null) ?? null;
  const friendCode =
    row && row.friend_code && String(row.friend_code).trim()
      ? String(row.friend_code).trim()
      : fallback.friend_code || generateFriendCode();
  const username =
    (row?.username ? String(row.username).trim() : '') ||
    fallback.username ||
    'Agent';
  const discordId =
    fallback.discord_id || (row?.discord_id ? String(row.discord_id) : undefined);
  const avatarUrl =
    fallback.avatar_url || (row?.avatar_url ? String(row.avatar_url) : undefined);

  const nowIso = new Date().toISOString();

  // Mirror Android ensureAndFetchProfile upsert on `on_conflict=id`
  const ensurePayload: Record<string, unknown> = {
    id: userId,
    username,
    friend_code: friendCode,
    is_playing_division_2: Boolean(row?.is_playing_division_2 ?? false),
    last_played_at: nowIso,
  };
  if (discordId) ensurePayload.discord_id = discordId;
  if (avatarUrl) ensurePayload.avatar_url = avatarUrl;
  if (row?.current_activity) ensurePayload.current_activity = row.current_activity;
  if (row?.active_build_name) ensurePayload.active_build_name = row.active_build_name;

  const { data: upserted } = await supabase
    .from('profiles')
    .upsert(ensurePayload, { onConflict: 'id' })
    .select('*')
    .maybeSingle();

  const finalRow = (upserted as Record<string, unknown> | null) ?? row ?? ensurePayload;
  const featuredIds = parseStringList(finalRow.featured_item_ids);
  const loadout = extractLoadoutFromProfileRow(finalRow);

  return {
    id: userId,
    discord_id: finalRow.discord_id ? String(finalRow.discord_id) : discordId,
    username: String(finalRow.username ?? username),
    display_name: String(finalRow.username ?? username),
    avatar_url: finalRow.avatar_url ? String(finalRow.avatar_url) : avatarUrl,
    friend_code: finalRow.friend_code ? String(finalRow.friend_code) : friendCode,
    is_playing_division_2: Boolean(finalRow.is_playing_division_2 ?? false),
    last_played_at: finalRow.last_played_at ? String(finalRow.last_played_at) : nowIso,
    current_activity: finalRow.current_activity
      ? String(finalRow.current_activity)
      : undefined,
    active_build_name: finalRow.active_build_name
      ? String(finalRow.active_build_name)
      : undefined,
    favorite_role: loadout.favorite_role ?? fallback.favorite_role,
    favorite_weapon: loadout.favorite_weapon ?? fallback.favorite_weapon,
    favorite_gear: loadout.favorite_gear ?? fallback.favorite_gear,
    app_tag:
      finalRow.app_tag === 'DEV' || finalRow.app_tag === 'TESTER'
        ? finalRow.app_tag
        : null,
    ubisoft_connect: finalRow.ubisoft_connect ? String(finalRow.ubisoft_connect) : null,
    banner_theme: finalRow.banner_theme ? String(finalRow.banner_theme) : null,
    pinned_tags: parseStringList(finalRow.pinned_tags).slice(0, 3),
    showcased_build_ids: parseStringList(finalRow.showcased_build_ids),
    featured_items: hydrateFeaturedItems(featuredIds),
  };
}

export async function updatePresence(
  userId: string,
  isPlayingDivision2: boolean,
  currentActivity?: string,
  activeBuildName?: string
): Promise<void> {
  if (!supabase || userId === 'local-agent') return;
  const patch: Record<string, unknown> = {
    is_playing_division_2: isPlayingDivision2,
    last_played_at: new Date().toISOString(),
  };
  if (currentActivity !== undefined) patch.current_activity = currentActivity || null;
  if (activeBuildName !== undefined) patch.active_build_name = activeBuildName || null;
  await supabase.from('profiles').update(patch).eq('id', userId);
}

/**
 * Updates `public.profiles` showcase columns (`favorite_role`, `favorite_weapon`,
 * `favorite_gear`, `showcased_build_ids`, `featured_item_ids`), gracefully encoding
 * loadout fields into `favorite_activity` if the remote table doesn't yet have the
 * dedicated loadout columns so friends always sync across devices.
 */
export async function upsertProfile(profile: AgentProfile): Promise<{ error?: string }> {
  saveLocalProfile(profile);
  if (!supabase || profile.id === 'local-agent') {
    return {};
  }

  const featuredItemIds = profile.featured_items
    .slice(0, 4)
    .map((f) => f.id)
    .filter(Boolean);

  const basePayload: Record<string, unknown> = {
    id: profile.id,
    username: profile.username,
    friend_code: profile.friend_code || generateFriendCode(),
    showcased_build_ids: profile.showcased_build_ids,
    featured_item_ids: featuredItemIds,
    is_playing_division_2: Boolean(profile.is_playing_division_2),
    last_played_at: new Date().toISOString(),
  };
  if (profile.discord_id) basePayload.discord_id = profile.discord_id;
  if (profile.avatar_url) basePayload.avatar_url = profile.avatar_url;

  const fullPayload: Record<string, unknown> = {
    ...basePayload,
    favorite_role: profile.favorite_role ?? null,
    favorite_weapon: profile.favorite_weapon?.trim() || null,
    favorite_gear: profile.favorite_gear?.trim() || null,
  };

  void supabase.auth
    .updateUser({
      data: {
        lootwatch_loadout: {
          favorite_role: profile.favorite_role ?? null,
          favorite_weapon: profile.favorite_weapon?.trim() || null,
          favorite_gear: profile.favorite_gear?.trim() || null,
        },
      },
    })
    .catch(() => {});

  const primary = await supabase
    .from('profiles')
    .upsert(fullPayload, { onConflict: 'id' });

  if (!primary.error) {
    return {};
  }

  // Fallback for schemas with only original Android columns: store compact loadout JSON in favorite_activity
  const fallbackPayload: Record<string, unknown> = {
    ...basePayload,
    favorite_activity: encodeLoadoutFallback(profile),
  };
  const fallbackRes = await supabase
    .from('profiles')
    .upsert(fallbackPayload, { onConflict: 'id' });

  return fallbackRes.error ? { error: fallbackRes.error.message } : {};
}

// ---------------- public.user_wishlist (Exact Android Columns) ----------------

export async function fetchUserWishlist(
  userId: string
): Promise<{ data: WishlistRecord[]; error?: string }> {
  if (!supabase) return { data: loadLocalWishlist() };

  const { data, error } = await supabase
    .from('user_wishlist')
    .select('user_id,item_id,item_name,category,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };

  const acquiredMap = loadAcquiredMap();

  return {
    data: (data ?? []).map((raw) => {
      const row = raw as Record<string, unknown>;
      const itemName = String(row.item_name ?? 'Unnamed Item').trim();
      const itemId = row.item_id
        ? String(row.item_id).trim()
        : normalizeWishlistItemId(itemName);
      const catalogMatch = findCatalogItemByNameOrId(itemId, itemName);

      return {
        id: itemId,
        user_id: userId,
        item_id: itemId,
        item_name: itemName,
        category: String(row.category ?? catalogMatch?.rarity ?? 'General'),
        rarity: catalogMatch?.rarity,
        drop_source: catalogMatch?.obtainGuide ?? 'Targeted Loot / Countdown / The Summit',
        notes: catalogMatch?.maxLv40Roll,
        acquired: Boolean(acquiredMap[itemId]),
        icon_url: catalogMatch?.iconUrl,
        created_at: row.created_at ? String(row.created_at) : undefined,
      };
    }),
  };
}

/**
 * Upserts into `public.user_wishlist` using exact Android schema:
 * `{ user_id, item_id, item_name, category }` with `onConflict: 'user_id,item_id'`
 */
export async function insertUserWishlist(
  userId: string,
  item: Omit<WishlistRecord, 'id'>
): Promise<{ data?: WishlistRecord; error?: string }> {
  if (!supabase) return { error: 'Supabase not configured' };

  const cleanName = item.item_name.trim().slice(0, 120);
  const catalogMatch = findCatalogItemByNameOrId(item.item_id, cleanName);
  const resolvedItemId = normalizeWishlistItemId(cleanName, item.item_id ?? catalogMatch?.id);
  const cleanCategory = (item.category || catalogMatch?.rarity || 'General').trim().slice(0, 60);

  const { error } = await supabase.from('user_wishlist').upsert(
    {
      user_id: userId,
      item_id: resolvedItemId,
      item_name: cleanName,
      category: cleanCategory,
    },
    { onConflict: 'user_id,item_id' }
  );

  if (error) return { error: error.message };

  return {
    data: {
      id: resolvedItemId,
      user_id: userId,
      item_id: resolvedItemId,
      item_name: cleanName,
      category: cleanCategory,
      rarity: item.rarity ?? catalogMatch?.rarity,
      drop_source:
        item.drop_source || catalogMatch?.obtainGuide || 'Targeted Loot / Countdown',
      notes: item.notes ?? catalogMatch?.maxLv40Roll,
      acquired: Boolean(item.acquired),
      icon_url: item.icon_url ?? catalogMatch?.iconUrl,
      created_at: new Date().toISOString(),
    },
  };
}

export async function updateUserWishlistAcquired(
  itemId: string,
  acquired: boolean
): Promise<{ error?: string }> {
  // Android `public.user_wishlist` has (user_id, item_id, item_name, category, created_at) without an `acquired` column;
  // persist acquired checkmarks locally so toggling never throws Postgres column errors.
  setAcquiredLocal(itemId, acquired);
  return {};
}

/**
 * Deletes from `public.user_wishlist` matching Android `removeWishlistItem`
 * (by user_id + item_id, plus fallback by user_id + item_name).
 */
export async function deleteUserWishlist(
  id: string,
  userId?: string,
  itemName?: string
): Promise<{ error?: string }> {
  if (!supabase) return {};
  if (userId) {
    const { error } = await supabase
      .from('user_wishlist')
      .delete()
      .eq('user_id', userId)
      .eq('item_id', id);
    if (itemName) {
      await supabase
        .from('user_wishlist')
        .delete()
        .eq('user_id', userId)
        .eq('item_name', itemName);
    }
    return error ? { error: error.message } : {};
  }
  const { error } = await supabase.from('user_wishlist').delete().eq('item_id', id);
  return error ? { error: error.message } : {};
}

// ---------------- public.user_builds (Exact Android Columns + build_json) ----------------

export async function fetchUserBuilds(
  userId: string
): Promise<{ data: BuildRecord[]; error?: string }> {
  if (!supabase) return { data: loadLocalBuilds() };

  let result = await supabase
    .from('user_builds')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  // Fall back gracefully if `updated_at` column is absent or not sortable
  if (result.error) {
    result = await supabase
      .from('user_builds')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  }

  if (result.error) {
    result = await supabase
      .from('user_builds')
      .select('*')
      .eq('user_id', userId);
  }

  if (result.error) return { data: [], error: result.error.message };

  return {
    data: (result.data ?? []).map((raw) =>
      androidRowToBuildRecord(raw as Record<string, unknown>, userId)
    ),
  };
}

/**
 * Upserts into `public.user_builds` using exact Android columns:
 * `{ id, user_id, build_name, build_json, mode_tag, is_public, updated_at }` on conflict `id`
 */
export async function upsertUserBuild(
  userId: string,
  build: Omit<BuildRecord, 'id'> & { id?: string }
): Promise<{ data?: BuildRecord; error?: string }> {
  if (!supabase) return { error: 'Supabase not configured' };

  const cloudId = isUuid(build.id) ? build.id! : crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const cleanName = (build.name || 'Untitled SHD Build').trim().slice(0, 120);
  const draftJson = buildRecordToAndroidDraftJson(build, cloudId);

  const payload: Record<string, unknown> = {
    id: cloudId,
    user_id: userId,
    build_name: cleanName,
    build_json: draftJson,
    mode_tag: build.mode_tag ?? build.role ?? 'PvE',
    is_public: build.is_public ?? true,
    updated_at: nowIso,
  };

  const { data, error } = await supabase
    .from('user_builds')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) return { error: error.message };

  return {
    data: androidRowToBuildRecord(data as Record<string, unknown>, userId),
  };
}

export async function deleteUserBuild(
  id: string,
  userId?: string
): Promise<{ error?: string }> {
  if (!supabase) return {};
  const q = supabase.from('user_builds').delete().eq('id', id);
  const { error } = userId ? await q.eq('user_id', userId) : await q;
  return error ? { error: error.message } : {};
}

// ---------------- public.friendships (Exact Android Joined Profiles Query) ----------------

export async function fetchFriendships(userId: string): Promise<FriendRecord[]> {
  if (!supabase) return loadLocalFriends();

  const { data, error } = await supabase
    .from('friendships')
    .select(
      'id,requester_id,addressee_id,status,created_at,requester:profiles!requester_id(*),addressee:profiles!addressee_id(*)'
    )
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((raw) => {
    const row = raw as Record<string, unknown>;
    const isRequester = String(row.requester_id) === userId;
    const otherId = isRequester
      ? String(row.addressee_id)
      : String(row.requester_id);
    const otherProfile = (
      isRequester ? row.addressee : row.requester
    ) as Record<string, unknown> | null;

    const username = otherProfile?.username
      ? String(otherProfile.username)
      : otherId.slice(0, 10);
    const loadout = extractLoadoutFromProfileRow(otherProfile);

    return {
      id: String(row.id),
      friend_user_id: otherId,
      username,
      display_name: username,
      avatar_url: otherProfile?.avatar_url ? String(otherProfile.avatar_url) : undefined,
      friend_code: otherProfile?.friend_code ? String(otherProfile.friend_code) : undefined,
      is_playing_division_2: Boolean(otherProfile?.is_playing_division_2),
      last_played_at: otherProfile?.last_played_at
        ? String(otherProfile.last_played_at)
        : undefined,
      current_activity: otherProfile?.current_activity
        ? String(otherProfile.current_activity)
        : undefined,
      active_build_name: otherProfile?.active_build_name
        ? String(otherProfile.active_build_name)
        : undefined,
      favorite_role: loadout.favorite_role,
      favorite_weapon: loadout.favorite_weapon,
      favorite_gear: loadout.favorite_gear,
      app_tag:
        otherProfile?.app_tag === 'DEV' || otherProfile?.app_tag === 'TESTER'
          ? otherProfile.app_tag
          : null,
      ubisoft_connect: otherProfile?.ubisoft_connect
        ? String(otherProfile.ubisoft_connect)
        : null,
      banner_theme: otherProfile?.banner_theme
        ? String(otherProfile.banner_theme)
        : null,
      pinned_tags: parseStringList(otherProfile?.pinned_tags).slice(0, 3),
      status: row.status === 'pending' ? 'pending' : 'accepted',
      is_incoming: !isRequester && row.status === 'pending',
    };
  });
}

/**
 * Exact Android `sendFriendRequest`: looks up `profiles` by `friend_code` or `username`
 * and inserts `{ requester_id, addressee_id, status: 'pending' }` into `public.friendships`.
 */
export async function sendFriendRequest(
  myUserId: string,
  friendCodeOrUsername: string
): Promise<{ friend?: FriendRecord; error?: string }> {
  const query = friendCodeOrUsername.trim();
  if (!query) return { error: 'Enter a Friend Code or Discord username.' };

  if (!supabase || myUserId === 'local-agent') {
    const localFriend: FriendRecord = {
      id: `fr-${Date.now()}`,
      friend_user_id: `agent-${query.toLowerCase().replace(/\s+/g, '')}`,
      username: query,
      display_name: query,
      is_playing_division_2: true,
      current_activity: 'Free Roam',
      favorite_role: 'DPS',
      status: 'accepted',
    };
    const next = [localFriend, ...loadLocalFriends()];
    saveLocalFriends(next);
    return { friend: localFriend };
  }

  const sanitized = query.replace(/[,()]/g, '');
  const { data: matches, error: lookupError } = await supabase
    .from('profiles')
    .select('*')
    .or(`friend_code.ilike.${sanitized.toUpperCase()},username.ilike.${sanitized}`)
    .limit(5);

  if (lookupError) return { error: lookupError.message };
  if (!matches || matches.length === 0) {
    return { error: `No player found matching "${query}".` };
  }

  const target = matches[0] as Record<string, unknown>;
  const targetId = String(target.id);
  if (targetId === myUserId) {
    return { error: 'You cannot add yourself as a friend.' };
  }

  const { data: inserted, error: insertError } = await supabase
    .from('friendships')
    .insert({
      requester_id: myUserId,
      addressee_id: targetId,
      status: 'pending',
    })
    .select('*')
    .single();

  if (insertError) {
    return {
      error: insertError.code === '23505'
        ? `Friend request already exists with ${String(target.username ?? query)}.`
        : insertError.message,
    };
  }

  const targetLoadout = extractLoadoutFromProfileRow(target);

  return {
    friend: {
      id: String((inserted as Record<string, unknown>).id),
      friend_user_id: targetId,
      username: String(target.username ?? query),
      display_name: String(target.username ?? query),
      avatar_url: target.avatar_url ? String(target.avatar_url) : undefined,
      friend_code: target.friend_code ? String(target.friend_code) : undefined,
      is_playing_division_2: Boolean(target.is_playing_division_2),
      current_activity: target.current_activity
        ? String(target.current_activity)
        : undefined,
      favorite_role: targetLoadout.favorite_role,
      favorite_weapon: targetLoadout.favorite_weapon,
      favorite_gear: targetLoadout.favorite_gear,
      app_tag:
        target.app_tag === 'DEV' || target.app_tag === 'TESTER'
          ? target.app_tag
          : null,
      ubisoft_connect: target.ubisoft_connect
        ? String(target.ubisoft_connect)
        : null,
      banner_theme: target.banner_theme ? String(target.banner_theme) : null,
      pinned_tags: parseStringList(target.pinned_tags).slice(0, 3),
      status: 'pending',
      is_incoming: false,
    },
  };
}

export async function updateProfileBannerMeta(
  userId: string,
  meta: {
    ubisoft_connect?: string | null;
    banner_theme?: string | null;
    pinned_tags?: string[];
  }
): Promise<{ error?: string }> {
  if (!supabase || !userId || userId === 'local-agent') return {};
  const payload: Record<string, unknown> = {};
  if ('ubisoft_connect' in meta) {
    payload.ubisoft_connect = meta.ubisoft_connect?.trim() || null;
  }
  if ('banner_theme' in meta) {
    payload.banner_theme = meta.banner_theme?.trim() || null;
  }
  if ('pinned_tags' in meta) {
    payload.pinned_tags = (meta.pinned_tags ?? []).slice(0, 3);
  }
  const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
  return error ? { error: error.message } : {};
}

export async function deleteSharedBuild(sharedBuildId: string): Promise<{ error?: string }> {
  if (!supabase || !sharedBuildId) return {};
  const { error } = await supabase.from('shared_builds').delete().eq('id', sharedBuildId);
  return error ? { error: error.message } : {};
}

export async function acceptFriendRequest(friendshipId: string): Promise<{ error?: string }> {
  if (!supabase) return {};
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);
  return error ? { error: error.message } : {};
}

export async function declineOrRemoveFriendship(
  friendshipId: string
): Promise<{ error?: string }> {
  if (!supabase) return {};
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId);
  return error ? { error: error.message } : {};
}

// ---------------- public.shared_builds (Exact Android Columns + build_json) ----------------

export async function fetchSharedBuilds(userId: string): Promise<SharedBuildRecord[]> {
  if (!supabase) return loadLocalSharedBuilds();

  const { data, error } = await supabase
    .from('shared_builds')
    .select(
      'id,sender_id,recipient_id,build_name,build_json,note,created_at,sender:profiles!sender_id(*)'
    )
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((raw) => {
    const row = raw as Record<string, unknown>;
    const senderObj = row.sender as Record<string, unknown> | null;
    const senderName = senderObj?.username
      ? String(senderObj.username)
      : String(row.sender_id ?? 'SHD Agent').slice(0, 10);
    const decodedBuild = androidRowToBuildRecord(row, String(row.sender_id ?? userId));

    return {
      id: String(row.id),
      sender_id: String(row.sender_id ?? ''),
      sender_name: senderName,
      recipient_id: String(row.recipient_id ?? ''),
      recipient_name:
        String(row.recipient_id) === userId ? 'You' : String(row.recipient_id).slice(0, 10),
      build_id: decodedBuild.id,
      build_snapshot: decodedBuild,
      message: row.note ? String(row.note) : undefined,
      created_at: String(row.created_at ?? new Date().toISOString()),
    };
  });
}

/**
 * Exact Android `sendBuildToFriend`: inserts `{ sender_id, recipient_id, build_name, build_json, note }`
 */
export async function shareBuildWithFriend(
  sender: AgentProfile,
  friend: FriendRecord,
  build: BuildRecord,
  message?: string
): Promise<{ data?: SharedBuildRecord; error?: string }> {
  const newRecord: SharedBuildRecord = {
    id: `sb-${Date.now()}`,
    sender_id: sender.id,
    sender_name: sender.display_name,
    recipient_id: friend.friend_user_id,
    recipient_name: friend.display_name,
    build_id: build.id,
    build_snapshot: build,
    message: message?.trim() || undefined,
    created_at: new Date().toISOString(),
  };

  if (!supabase || sender.id === 'local-agent') {
    const updated = [newRecord, ...loadLocalSharedBuilds()];
    saveLocalSharedBuilds(updated);
    return { data: newRecord };
  }

  const draftJson = buildRecordToAndroidDraftJson(build, '');
  const payload: Record<string, unknown> = {
    sender_id: sender.id,
    recipient_id: friend.friend_user_id,
    build_name: build.name.trim() || 'Untitled SHD Build',
    build_json: draftJson,
  };
  if (message?.trim()) {
    payload.note = message.trim().slice(0, 280);
  }

  const { data, error } = await supabase
    .from('shared_builds')
    .insert(payload)
    .select('id,created_at')
    .single();

  if (error) return { error: error.message };
  return {
    data: {
      ...newRecord,
      id: String((data as Record<string, unknown>).id ?? newRecord.id),
      created_at: String((data as Record<string, unknown>).created_at ?? newRecord.created_at),
    },
  };
}

// ---------------- public.arcade_records (Queue Arcade Head-to-Head W/L) ----------------

function sanitizeCount(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

function mapArcadeRecordRow(row: Record<string, unknown>): ArcadeRecord {
  return {
    id: String(row.id ?? `${String(row.user_id ?? '')}:${String(row.friend_id ?? '')}`),
    user_id: String(row.user_id ?? ''),
    friend_id: String(row.friend_id ?? ''),
    battleship_wins: sanitizeCount(row.battleship_wins),
    battleship_losses: sanitizeCount(row.battleship_losses),
    tictactoe_wins: sanitizeCount(row.tictactoe_wins ?? row.pong_wins),
    tictactoe_losses: sanitizeCount(row.tictactoe_losses ?? row.pong_losses),
    pool_wins: sanitizeCount(row.pool_wins),
    pool_losses: sanitizeCount(row.pool_losses),
    tetris_wins: sanitizeCount(row.tetris_wins),
    tetris_losses: sanitizeCount(row.tetris_losses),
    connect4_wins: sanitizeCount(row.connect4_wins),
    connect4_losses: sanitizeCount(row.connect4_losses),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mergeExtendedArcadeColumns(
  mapped: ArcadeRecord,
  rawRow: Record<string, unknown>,
  fallbackRec?: ArcadeRecord
): ArcadeRecord {
  if (!fallbackRec) return mapped;
  if (!('pool_wins' in rawRow)) {
    mapped.pool_wins = fallbackRec.pool_wins ?? 0;
    mapped.pool_losses = fallbackRec.pool_losses ?? 0;
  }
  if (!('tetris_wins' in rawRow)) {
    mapped.tetris_wins = fallbackRec.tetris_wins ?? 0;
    mapped.tetris_losses = fallbackRec.tetris_losses ?? 0;
  }
  if (!('connect4_wins' in rawRow)) {
    mapped.connect4_wins = fallbackRec.connect4_wins ?? 0;
    mapped.connect4_losses = fallbackRec.connect4_losses ?? 0;
  }
  return mapped;
}

function applyLocalArcadeDelta(
  userId: string,
  friendId: string,
  gameType: ArcadeGameType,
  didWin: boolean
): ArcadeRecord {
  const existing = loadLocalArcadeRecords();
  const idx = existing.findIndex(
    (r) => r.user_id === userId && r.friend_id === friendId
  );
  const rawBase = idx >= 0 ? (existing[idx] as unknown as Record<string, unknown>) : null;
  const base: ArcadeRecord = rawBase
    ? mapArcadeRecordRow(rawBase)
    : {
        id: `local-ar-${userId}-${friendId}`,
        user_id: userId,
        friend_id: friendId,
        battleship_wins: 0,
        battleship_losses: 0,
        tictactoe_wins: 0,
        tictactoe_losses: 0,
        pool_wins: 0,
        pool_losses: 0,
        tetris_wins: 0,
        tetris_losses: 0,
        connect4_wins: 0,
        connect4_losses: 0,
      };

  const updated: ArcadeRecord = {
    ...base,
    battleship_wins:
      base.battleship_wins + (gameType === 'battleship' && didWin ? 1 : 0),
    battleship_losses:
      base.battleship_losses + (gameType === 'battleship' && !didWin ? 1 : 0),
    tictactoe_wins:
      base.tictactoe_wins + (gameType === 'tictactoe' && didWin ? 1 : 0),
    tictactoe_losses:
      base.tictactoe_losses + (gameType === 'tictactoe' && !didWin ? 1 : 0),
    pool_wins: (base.pool_wins ?? 0) + (gameType === 'pool' && didWin ? 1 : 0),
    pool_losses: (base.pool_losses ?? 0) + (gameType === 'pool' && !didWin ? 1 : 0),
    tetris_wins: (base.tetris_wins ?? 0) + (gameType === 'tetris' && didWin ? 1 : 0),
    tetris_losses: (base.tetris_losses ?? 0) + (gameType === 'tetris' && !didWin ? 1 : 0),
    connect4_wins:
      (base.connect4_wins ?? 0) + (gameType === 'connect4' && didWin ? 1 : 0),
    connect4_losses:
      (base.connect4_losses ?? 0) + (gameType === 'connect4' && !didWin ? 1 : 0),
    updated_at: new Date().toISOString(),
  };

  const next =
    idx >= 0
      ? existing.map((r, i) => (i === idx ? updated : r))
      : [updated, ...existing];
  saveLocalArcadeRecords(next);
  return updated;
}

/**
 * Fetches all head-to-head Queue Arcade records for the authenticated user
 * from `public.arcade_records`, falling back to localStorage offline.
 */
export async function fetchArcadeRecords(userId: string): Promise<ArcadeRecord[]> {
  const localRecords = loadLocalArcadeRecords().map((r) =>
    mapArcadeRecordRow(r as unknown as Record<string, unknown>)
  );

  if (!supabase || !userId || userId === 'local-agent') {
    return localRecords;
  }

  const { data, error } = await supabase
    .from('arcade_records')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error || !data) {
    return localRecords;
  }

  const localByFriend = new Map(localRecords.map((r) => [r.friend_id, r]));
  const mapped = data.map((row) => {
    const rawRow = row as Record<string, unknown>;
    const rec = mapArcadeRecordRow(rawRow);
    const localRec = localByFriend.get(rec.friend_id);
    return mergeExtendedArcadeColumns(rec, rawRow, localRec);
  });
  saveLocalArcadeRecords(mapped);
  return mapped;
}

/**
 * Records a completed Queue Arcade match ONCE at match finish (zero per-turn writes).
 * Supports Battleship, Tic-Tac-Toe, 8-Ball Pool, Tetris VS, and Connect 4.
 */
export async function recordArcadeMatchResult(params: {
  userId: string;
  friendId: string;
  gameType: ArcadeGameType;
  didWin: boolean;
  updateBothViaRpc?: boolean;
}): Promise<{ data: ArcadeRecord; syncedToCloud: boolean; error?: string }> {
  const { userId, friendId, gameType, didWin, updateBothViaRpc = true } = params;
  if (
    gameType !== 'battleship' &&
    gameType !== 'tictactoe' &&
    gameType !== 'pool' &&
    gameType !== 'tetris' &&
    gameType !== 'connect4'
  ) {
    throw new Error('Invalid arcade game type');
  }
  if (!userId || !friendId || userId === friendId) {
    throw new Error('Invalid arcade match participants');
  }

  // Always update local cache immediately for responsive offline fallback
  const localUpdated = applyLocalArcadeDelta(userId, friendId, gameType, didWin);

  if (
    !supabase ||
    userId === 'local-agent' ||
    !isUuid(userId) ||
    !isUuid(friendId)
  ) {
    return { data: localUpdated, syncedToCloud: false };
  }

  const winnerId = didWin ? userId : friendId;
  const loserId = didWin ? friendId : userId;

  // 1. Try atomic SECURITY DEFINER RPC (increments winner's wins & loser's losses in 1 call)
  if (updateBothViaRpc) {
    const { error: rpcError } = await supabase.rpc('record_arcade_match_result', {
      p_winner_id: winnerId,
      p_loser_id: loserId,
      p_game_type: gameType,
    });

    if (!rpcError) {
      const { data: refreshed } = await supabase
        .from('arcade_records')
        .select('*')
        .eq('user_id', userId)
        .eq('friend_id', friendId)
        .maybeSingle();

      if (refreshed) {
        const rawRefreshed = refreshed as Record<string, unknown>;
        const mapped = mergeExtendedArcadeColumns(
          mapArcadeRecordRow(rawRefreshed),
          rawRefreshed,
          localUpdated
        );
        const allLocal = loadLocalArcadeRecords();
        const merged = allLocal.some(
          (r) => r.user_id === userId && r.friend_id === friendId
        )
          ? allLocal.map((r) =>
              r.user_id === userId && r.friend_id === friendId ? mapped : r
            )
          : [mapped, ...allLocal];
        saveLocalArcadeRecords(merged);
        return { data: mapped, syncedToCloud: true };
      }
      return { data: localUpdated, syncedToCloud: true };
    }
  }

  // 2. RLS-safe fallback: read + upsert only the authenticated caller's `(user_id, friend_id)` row
  const { data: existingRow } = await supabase
    .from('arcade_records')
    .select('*')
    .eq('user_id', userId)
    .eq('friend_id', friendId)
    .maybeSingle();

  const cur = existingRow
    ? mapArcadeRecordRow(existingRow as Record<string, unknown>)
    : null;

  const basePayload: Record<string, unknown> = {
    user_id: userId,
    friend_id: friendId,
    battleship_wins:
      (cur?.battleship_wins ?? 0) + (gameType === 'battleship' && didWin ? 1 : 0),
    battleship_losses:
      (cur?.battleship_losses ?? 0) + (gameType === 'battleship' && !didWin ? 1 : 0),
    tictactoe_wins:
      (cur?.tictactoe_wins ?? 0) + (gameType === 'tictactoe' && didWin ? 1 : 0),
    tictactoe_losses:
      (cur?.tictactoe_losses ?? 0) + (gameType === 'tictactoe' && !didWin ? 1 : 0),
    updated_at: new Date().toISOString(),
  };

  const extendedPayload: Record<string, unknown> =
    gameType === 'pool'
      ? {
          ...basePayload,
          pool_wins: (cur?.pool_wins ?? 0) + (didWin ? 1 : 0),
          pool_losses: (cur?.pool_losses ?? 0) + (!didWin ? 1 : 0),
        }
      : gameType === 'tetris'
        ? {
            ...basePayload,
            tetris_wins: (cur?.tetris_wins ?? 0) + (didWin ? 1 : 0),
            tetris_losses: (cur?.tetris_losses ?? 0) + (!didWin ? 1 : 0),
          }
        : gameType === 'connect4'
          ? {
              ...basePayload,
              connect4_wins: (cur?.connect4_wins ?? 0) + (didWin ? 1 : 0),
              connect4_losses: (cur?.connect4_losses ?? 0) + (!didWin ? 1 : 0),
            }
          : basePayload;

  const upsertRes = await supabase
    .from('arcade_records')
    .upsert(extendedPayload, { onConflict: 'user_id,friend_id' })
    .select('*')
    .single();

  if (
    upsertRes.error &&
    (gameType === 'pool' || gameType === 'tetris' || gameType === 'connect4')
  ) {
    return {
      data: localUpdated,
      syncedToCloud: false,
      error: upsertRes.error.message,
    };
  }

  if (upsertRes.error || !upsertRes.data) {
    return {
      data: localUpdated,
      syncedToCloud: false,
      error: upsertRes.error?.message,
    };
  }

  const rawUpserted = upsertRes.data as Record<string, unknown>;
  const mapped = mergeExtendedArcadeColumns(
    mapArcadeRecordRow(rawUpserted),
    rawUpserted,
    localUpdated
  );
  return { data: mapped, syncedToCloud: true };
}

// ---------------- Supabase Realtime Broadcast: `arcade-invites` ----------------

let activeArcadeInvitesChannel: RealtimeChannel | null = null;
let arcadeInvitesSubscribed = false;

/**
 * Subscribes continuously to `supabase.channel('arcade-invites')` so invited friends
 * receive live Battleship / Tic-Tac-Toe challenges even while their main overlay is hidden.
 */
export function subscribeArcadeInvites(
  currentUserId: string,
  handlers: {
    onInviteReceived: (invite: ArcadeChallengeInvite) => void;
    onInviteResponse?: (response: ArcadeChallengeResponse) => void;
  }
): () => void {
  if (!supabase || !currentUserId || currentUserId === 'local-agent') {
    return () => {};
  }

  const client = supabase;
  if (activeArcadeInvitesChannel) {
    void client.removeChannel(activeArcadeInvitesChannel);
    activeArcadeInvitesChannel = null;
    arcadeInvitesSubscribed = false;
  }

  const seenInviteIds = new Set<string>();

  const channel = client
    .channel('arcade-invites', {
      config: { broadcast: { self: false } },
    })
    .on('broadcast', { event: 'challenge_invite' }, ({ payload }) => {
      const invite = payload as ArcadeChallengeInvite | undefined;
      if (!invite || !invite.inviteId || invite.toUserId !== currentUserId) {
        return;
      }
      if (seenInviteIds.has(invite.inviteId)) return;
      seenInviteIds.add(invite.inviteId);
      handlers.onInviteReceived(invite);
    })
    .on('broadcast', { event: 'challenge_response' }, ({ payload }) => {
      const res = payload as ArcadeChallengeResponse | undefined;
      if (!res || !res.inviteId || res.toUserId !== currentUserId) {
        return;
      }
      handlers.onInviteResponse?.(res);
    })
    .subscribe((status) => {
      arcadeInvitesSubscribed = status === 'SUBSCRIBED';
    });

  activeArcadeInvitesChannel = channel;

  return () => {
    if (activeArcadeInvitesChannel === channel) {
      activeArcadeInvitesChannel = null;
      arcadeInvitesSubscribed = false;
    }
    void client.removeChannel(channel);
  };
}

/**
 * Broadcasts a live 8-Bit Arcade challenge invite to a friend over `supabase.channel('arcade-invites')`.
 */
export async function sendArcadeChallengeInvite(
  invite: ArcadeChallengeInvite
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase offline — invite simulated locally.' };
  }

  if (activeArcadeInvitesChannel && arcadeInvitesSubscribed) {
    const status = await activeArcadeInvitesChannel.send({
      type: 'broadcast',
      event: 'challenge_invite',
      payload: invite,
    });
    return status === 'ok'
      ? { ok: true }
      : { ok: false, error: `Broadcast status: ${status}` };
  }

  // Fallback ephemeral join-and-send if called before main subscription settles
  const client = supabase;
  const tempChannel = client.channel('arcade-invites', {
    config: { broadcast: { self: false } },
  });

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: { ok: boolean; error?: string }) => {
      if (settled) return;
      settled = true;
      window.setTimeout(() => {
        void client.removeChannel(tempChannel);
      }, 300);
      resolve(result);
    };

    tempChannel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        void tempChannel
          .send({
            type: 'broadcast',
            event: 'challenge_invite',
            payload: invite,
          })
          .then((res) =>
            finish(
              res === 'ok'
                ? { ok: true }
                : { ok: false, error: `Broadcast status: ${res}` }
            )
          );
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        finish({ ok: false, error: `Realtime channel ${status}` });
      }
    });

    window.setTimeout(() => finish({ ok: false, error: 'Invite broadcast timed out.' }), 4500);
  });
}

/**
 * Broadcasts ACCEPT / DECLINE back to the challenger over `supabase.channel('arcade-invites')`.
 */
export async function sendArcadeChallengeResponse(
  response: ArcadeChallengeResponse
): Promise<void> {
  if (!supabase) return;

  if (activeArcadeInvitesChannel && arcadeInvitesSubscribed) {
    await activeArcadeInvitesChannel.send({
      type: 'broadcast',
      event: 'challenge_response',
      payload: response,
    });
    return;
  }

  const client = supabase;
  const tempChannel = client.channel('arcade-invites', {
    config: { broadcast: { self: false } },
  });

  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.setTimeout(() => {
        void client.removeChannel(tempChannel);
      }, 300);
      resolve();
    };

    tempChannel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        void tempChannel
          .send({
            type: 'broadcast',
            event: 'challenge_response',
            payload: response,
          })
          .then(finish);
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        finish();
      }
    });

    window.setTimeout(finish, 3000);
  });
}

// =========================================================================
// TWO-WAY SUPABASE REALTIME CHANNELS (ALL ANDROID TABLES + ARCADE RECORDS)
// =========================================================================

export function subscribeTwoWayRealtime(
  userId: string,
  callbacks: {
    onWishlistChange: () => void;
    onBuildsChange: () => void;
    onProfileChange: () => void;
    onSharedBuildsChange: () => void;
    onFriendshipsChange?: () => void;
    onArcadeRecordsChange?: () => void;
    onStatusChange: (connected: boolean, statusLabel: string) => void;
  }
): () => void {
  if (!supabase) {
    callbacks.onStatusChange(false, 'Local Offline Cache');
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel(`lootwatch-realtime-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_wishlist',
        filter: `user_id=eq.${userId}`,
      },
      () => callbacks.onWishlistChange()
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_builds',
        filter: `user_id=eq.${userId}`,
      },
      () => callbacks.onBuildsChange()
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'profiles',
      },
      (payload) => {
        const changedId = String(
          (payload.new as Record<string, unknown> | null)?.id ??
            (payload.old as Record<string, unknown> | null)?.id ??
            ''
        );
        if (changedId === userId) {
          callbacks.onProfileChange();
        } else {
          // Refresh friend list live presence & loadout showcase when a friend updates their profile
          callbacks.onFriendshipsChange?.();
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'shared_builds',
        filter: `recipient_id=eq.${userId}`,
      },
      () => callbacks.onSharedBuildsChange()
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'friendships',
        filter: `addressee_id=eq.${userId}`,
      },
      () => callbacks.onFriendshipsChange?.()
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'friendships',
        filter: `requester_id=eq.${userId}`,
      },
      () => callbacks.onFriendshipsChange?.()
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'arcade_records',
        filter: `user_id=eq.${userId}`,
      },
      () => callbacks.onArcadeRecordsChange?.()
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        callbacks.onStatusChange(true, 'Supabase Realtime • Live');
      } else {
        callbacks.onStatusChange(false, `Realtime ${status}`);
      }
    });

  return () => {
    void client.removeChannel(channel);
  };
}

// =========================================================================
// LIVE CLOUD MAP PIN OVERRIDES (`map_pin_overrides`)
// Syncs exact (x%, y%) coordinates for Polar Light, D.C., and NYC across all users.
// =========================================================================

export interface MapPinOverrideRow {
  map_id: string;
  pin_id: string;
  x: number;
  y: number;
  updated_at?: string;
}

const MAP_PIN_OVERRIDES_CACHE_KEY = 'lootwatch_map_pin_overrides_v2';

function clampPct(value: number): number {
  return Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;
}

function normalizeCloudMapId(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === 'interactive-nyc' || trimmed === 'polar-light' || trimmed === 'nyc') {
    return 'nyc';
  }
  if (trimmed === 'interactive-dc' || trimmed === 'dc') {
    return 'dc';
  }
  return trimmed;
}

function normalizeMapPinRow(raw: Record<string, unknown> | null | undefined): MapPinOverrideRow | null {
  if (!raw) return null;
  const rawMapId = typeof raw.map_id === 'string' ? raw.map_id.trim() : '';
  const rawPinId =
    typeof raw.pin_id === 'string'
      ? raw.pin_id.trim()
      : typeof raw.pin_id === 'number' && Number.isFinite(raw.pin_id)
        ? String(Math.round(raw.pin_id))
        : '';
  const x = Number(raw.x);
  const y = Number(raw.y);
  if (!rawMapId || !rawPinId || !Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }
  const mapId = normalizeCloudMapId(rawMapId);
  const pinId =
    rawMapId.trim().toLowerCase() === 'polar-light' && !rawPinId.startsWith('polarizer-')
      ? `polarizer-${rawPinId}`
      : rawPinId;
  return {
    map_id: mapId,
    pin_id: pinId,
    x: clampPct(x),
    y: clampPct(y),
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
  };
}

export function loadCachedMapPinOverrides(): MapPinOverrideRow[] {
  try {
    const raw =
      localStorage.getItem(MAP_PIN_OVERRIDES_CACHE_KEY) ||
      localStorage.getItem('lootwatch_map_pin_overrides_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: MapPinOverrideRow[] = [];
    for (const item of parsed) {
      const normalized = normalizeMapPinRow(item as Record<string, unknown>);
      if (normalized) out.push(normalized);
    }
    return out;
  } catch {
    return [];
  }
}

export function saveCachedMapPinOverrides(rows: MapPinOverrideRow[]): void {
  try {
    localStorage.setItem(MAP_PIN_OVERRIDES_CACHE_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage limits
  }
}

export async function fetchMapPinOverrides(): Promise<MapPinOverrideRow[]> {
  const client = supabase;
  if (!client) return loadCachedMapPinOverrides();
  try {
    const { data, error } = await client
      .from('map_pin_overrides')
      .select('*')
      .in('map_id', ['nyc', 'dc']);
    if (error || !Array.isArray(data)) {
      return loadCachedMapPinOverrides();
    }
    const normalized: MapPinOverrideRow[] = [];
    for (const item of data) {
      const row = normalizeMapPinRow(item as Record<string, unknown>);
      if (row) normalized.push(row);
    }
    saveCachedMapPinOverrides(normalized);
    return normalized;
  } catch {
    return loadCachedMapPinOverrides();
  }
}

export async function upsertMapPinOverrides(
  rows: MapPinOverrideRow[]
): Promise<{ ok: boolean; count: number; error?: string }> {
  const sanitized: MapPinOverrideRow[] = rows
    .filter(
      (r) =>
        Boolean(r.map_id.trim()) &&
        Boolean(String(r.pin_id).trim()) &&
        Number.isFinite(r.x) &&
        Number.isFinite(r.y)
    )
    .map((r) => ({
      map_id: normalizeCloudMapId(r.map_id),
      pin_id: String(r.pin_id).trim(),
      x: clampPct(r.x),
      y: clampPct(r.y),
      updated_at: new Date().toISOString(),
    }));

  if (sanitized.length === 0) {
    return { ok: true, count: 0 };
  }

  const merged = new Map<string, MapPinOverrideRow>();
  for (const existing of loadCachedMapPinOverrides()) {
    merged.set(`${existing.map_id}:${existing.pin_id}`, existing);
  }
  for (const row of sanitized) {
    merged.set(`${row.map_id}:${row.pin_id}`, row);
  }

  const client = supabase;
  if (!client) {
    return {
      ok: false,
      count: 0,
      error: 'Supabase is not configured in this environment.',
    };
  }

  try {
    const { error } = await client
      .from('map_pin_overrides')
      .upsert(sanitized, { onConflict: 'map_id,pin_id' });
    if (error) {
      return {
        ok: false,
        count: 0,
        error: error.message || 'Failed to publish pin positions to Supabase.',
      };
    }
    saveCachedMapPinOverrides(Array.from(merged.values()));
    return { ok: true, count: sanitized.length };
  } catch (err) {
    return {
      ok: false,
      count: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function subscribeMapPinOverrides(
  onChange: (event: {
    type: 'INSERT' | 'UPDATE' | 'DELETE';
    row: MapPinOverrideRow | null;
    mapId?: string;
    pinId?: string;
  }) => void
): () => void {
  const client = supabase;
  if (!client) return () => {};

  const channel = client
    .channel(`map-pin-overrides-live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'map_pin_overrides',
      },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          const oldRec = payload.old as Record<string, unknown> | null;
          const rawMapId = typeof oldRec?.map_id === 'string' ? oldRec.map_id : undefined;
          const rawPinId =
            typeof oldRec?.pin_id === 'string'
              ? oldRec.pin_id.trim()
              : typeof oldRec?.pin_id === 'number' && Number.isFinite(oldRec.pin_id)
                ? String(Math.round(oldRec.pin_id))
                : undefined;
          onChange({
            type: 'DELETE',
            row: null,
            mapId: rawMapId ? normalizeCloudMapId(rawMapId) : undefined,
            pinId: rawPinId,
          });
          return;
        }
        const normalized = normalizeMapPinRow(payload.new as Record<string, unknown> | null);
        if (normalized) {
          onChange({
            type: payload.eventType === 'INSERT' ? 'INSERT' : 'UPDATE',
            row: normalized,
          });
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

// =========================================================================
// AUTHORIZED ADMINS (`app_admins`) & UNIFIED CONTENT OVERRIDES (`content_overrides`)
// Server-side RLS ensures only rows in `app_admins` can INSERT/UPDATE/DELETE.
// =========================================================================

export type AppAdminRole = 'owner' | 'editor';

export interface AppAdminStatus {
  isAdmin: boolean;
  role: AppAdminRole | null;
  discordId: string | null;
}

export type ContentOverrideEntityType =
  | 'map_pin'
  | 'item'
  | 'walkthrough_step'
  | 'walkthrough_section';

export interface ContentOverrideRow {
  entity_type: ContentOverrideEntityType;
  entity_id: string;
  title?: string | null;
  description?: string | null;
  detail?: string | null;
  icon_url?: string | null;
  image_url?: string | null;
  icon_kind?: string | null;
  metadata?: Record<string, unknown>;
  updated_by?: string | null;
  updated_at?: string;
}

const CONTENT_OVERRIDES_CACHE_KEY = 'lootwatch_content_overrides_v1';

/** Checks Supabase `app_admins` for the currently signed-in user. */
export async function checkIsAppAdmin(): Promise<AppAdminStatus> {
  const client = supabase;
  if (!client) return { isAdmin: false, role: null, discordId: null };
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user?.id) return { isAdmin: false, role: null, discordId: null };

    const { data, error } = await client
      .from('app_admins')
      .select('role, discord_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) {
      return { isAdmin: false, role: null, discordId: null };
    }
    const role: AppAdminRole = data.role === 'owner' ? 'owner' : 'editor';
    return {
      isAdmin: true,
      role,
      discordId: typeof data.discord_id === 'string' ? data.discord_id : null,
    };
  } catch {
    return { isAdmin: false, role: null, discordId: null };
  }
}

export function loadCachedContentOverrides(): ContentOverrideRow[] {
  try {
    const raw = localStorage.getItem(CONTENT_OVERRIDES_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ContentOverrideRow[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedContentOverrides(rows: ContentOverrideRow[]): void {
  try {
    localStorage.setItem(CONTENT_OVERRIDES_CACHE_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchContentOverrides(
  entityType?: ContentOverrideEntityType
): Promise<ContentOverrideRow[]> {
  const client = supabase;
  if (!client) return loadCachedContentOverrides();
  try {
    let query = client.from('content_overrides').select('*');
    if (entityType) query = query.eq('entity_type', entityType);
    const { data, error } = await query;
    if (error || !Array.isArray(data)) return loadCachedContentOverrides();
    const rows = data as ContentOverrideRow[];
    if (!entityType) saveCachedContentOverrides(rows);
    return rows;
  } catch {
    return loadCachedContentOverrides();
  }
}

export async function upsertContentOverride(
  row: ContentOverrideRow
): Promise<{ ok: boolean; error?: string }> {
  const client = supabase;
  if (!client) {
    return { ok: false, error: 'Supabase is not configured in this environment.' };
  }
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    const payload = {
      entity_type: row.entity_type,
      entity_id: row.entity_id.trim(),
      title: row.title ?? null,
      description: row.description ?? null,
      detail: row.detail ?? null,
      icon_url: row.icon_url ?? null,
      image_url: row.image_url ?? null,
      icon_kind: row.icon_kind ?? null,
      metadata: row.metadata ?? {},
      updated_by: user?.id ?? null,
      updated_at: new Date().toISOString(),
    };
    const { error } = await client
      .from('content_overrides')
      .upsert(payload, { onConflict: 'entity_type,entity_id' });
    if (error) {
      return { ok: false, error: error.message || 'Blocked by RLS or save failed.' };
    }
    const existing = loadCachedContentOverrides().filter(
      (r) => !(r.entity_type === payload.entity_type && r.entity_id === payload.entity_id)
    );
    saveCachedContentOverrides([...existing, payload]);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteContentOverride(
  entityType: ContentOverrideEntityType,
  entityId: string
): Promise<{ ok: boolean; error?: string }> {
  const client = supabase;
  if (!client) {
    return { ok: false, error: 'Supabase is not configured in this environment.' };
  }
  try {
    const { error } = await client
      .from('content_overrides')
      .delete()
      .eq('entity_type', entityType)
      .eq('entity_id', entityId);
    if (error) return { ok: false, error: error.message || 'Delete failed.' };
    const existing = loadCachedContentOverrides().filter(
      (r) => !(r.entity_type === entityType && r.entity_id === entityId)
    );
    saveCachedContentOverrides(existing);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function subscribeContentOverrides(
  onChange: (event: {
    type: 'INSERT' | 'UPDATE' | 'DELETE';
    row: ContentOverrideRow | null;
    entityType?: ContentOverrideEntityType;
    entityId?: string;
  }) => void
): () => void {
  const client = supabase;
  if (!client) return () => {};

  const channel = client
    .channel(`content-overrides-live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'content_overrides',
      },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          const oldRec = payload.old as Record<string, unknown> | null;
          onChange({
            type: 'DELETE',
            row: null,
            entityType: oldRec?.entity_type as ContentOverrideEntityType | undefined,
            entityId: typeof oldRec?.entity_id === 'string' ? oldRec.entity_id : undefined,
          });
          return;
        }
        const rec = payload.new as ContentOverrideRow | null;
        if (rec?.entity_type && rec?.entity_id) {
          onChange({
            type: payload.eventType === 'INSERT' ? 'INSERT' : 'UPDATE',
            row: rec,
          });
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}



