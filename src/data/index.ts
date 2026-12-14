import { WEAPONS_EXOTICS_CATALOG } from './weaponsExotics';
import { GEAR_CATALOG } from './gearCatalog';
import { TALENTS_SKILLS_SPECS_CATALOG } from './talentsSkillsSpecs';
import { MODS_CATALOG, BUNDLED_WEEKLY_VENDORS } from './modsVendors';
import type {
  CatalogCategory,
  DivisionCatalogItem,
  ModAttributeColor,
} from '../types/lootwatch';

export const FULL_DIVISION2_CATALOG: DivisionCatalogItem[] = [
  ...WEAPONS_EXOTICS_CATALOG,
  ...GEAR_CATALOG,
  ...MODS_CATALOG,
  ...TALENTS_SKILLS_SPECS_CATALOG,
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
    version: 'v1.1.0 — Complete Android Parity Port',
    date: 'Release',
    highlights: [
      'Ported 100% of LootWatch Android Division 2 catalogs (693 items): all Exotics, Named Weapons & Gear, 127 High-End Weapons, 30 Gear Sets, 37 Brand Sets, 77 Talents, 6 Specializations, 12 SHD Skills, 169 Gear/Weapon/Skill Mods, 3 Prototype Caches, and all 14 Vendors (including Cassie Mendoza & Danny Weaver).',
      'Ported all 68+ bespoke Android vector emblems (30 Gear Sets, 38 Brand Sets, 6 Specializations, 12 SHD Skill families & variants, Talents, Mods, Weapon Classes, Armor Slots, and Activities) into Division2AutoIcon.',
      'Aligned Supabase tables & columns 100% with Android SupabaseSocialService.kt (profiles, user_wishlist, user_builds with build_json CustomBuildDraft, shared_builds, and friendships with Friend Code lookup).',
    ],
  },
  {
    version: 'v1.0.0 — Windows Desktop Overlay',
    date: 'Release',
    highlights: [
      'Lightweight frameless transparent Tauri v2 HUD designed for zero FPS impact over The Division 2 (Borderless Windowed).',
      'Native Rust HTTP proxy (fetch_external_url via reqwest) bypassing WebView2 CORS for live ProtoTrack.gg & DivGaming feeds.',
      'Global Windows hotkeys: Alt+L (toggle visibility anywhere) and Alt+K (Click-Through Lock via setIgnoreCursorEvents).',
    ],
  },
];
