import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  ChevronRight,
  ChevronDown,
  Check,
  MapPin,
  SlidersHorizontal,
  Heart,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  FULL_DIVISION2_CATALOG,
  getCatalogVersion,
  subscribeCatalogUpdates,
} from '../data';
import {
  getWeaponClassKey,
  isArmorItem,
  isWeaponItem,
  type WeaponClassKey,
} from '../data/itemDetailEnricher';
import {
  getModInlineBreakdown,
  getSkillModFamilyName,
  getWeaponModGroupId,
  groupModsBySlotAndType,
  isModCategory,
  SKILL_MOD_ORDER,
  WEAPON_MOD_GROUPS,
  type WeaponModGroupId,
} from '../data/modBreakdownHelper';
import { getSkillVariations } from '../data/skillVariations';
import { findVerifiedGearStats } from '../data/verifiedGearStats';
import { Division2AutoIcon } from './Division2AutoIcon';
import type { DivisionCatalogItem, ModAttributeColor } from '../types/lootwatch';

interface SearchTabProps {
  wishlistedNames: Set<string>;
  compact: boolean;
  selectedItemId: string | null;
  prototypeMode?: boolean;
  onSelectItem: (item: DivisionCatalogItem) => void;
  onAddToWishlist: (item: DivisionCatalogItem) => void;
}

type PrimarySearchTab = 'all' | 'weapons' | 'armor' | 'mods_talents' | 'skills';
type WeaponSubSort = 'all' | 'exotic' | 'named' | 'high_end';
type ArmorSubSort = 'all' | 'exotic' | 'named' | 'brand' | 'gear_set';
type ModsTalentsSubSort = 'all' | 'weapon_mod' | 'gear_mod' | 'skill_mod' | 'talent';

const PRIMARY_TABS: Array<{ id: PrimarySearchTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'weapons', label: 'Weapons' },
  { id: 'armor', label: 'Armor' },
  { id: 'mods_talents', label: 'Mods & Talents' },
  { id: 'skills', label: 'Skills' },
];

const WEAPON_SUB_SORTS: Array<{ id: WeaponSubSort; label: string }> = [
  { id: 'all', label: 'All Weapons' },
  { id: 'exotic', label: 'Exotics' },
  { id: 'named', label: 'Named' },
  { id: 'high_end', label: 'High-End' },
];

const WEAPON_CLASS_FILTERS: Array<{ id: 'all' | WeaponClassKey; label: string }> = [
  { id: 'all', label: 'All Types' },
  { id: 'AR', label: 'AR' },
  { id: 'SMG', label: 'SMG' },
  { id: 'LMG', label: 'LMG' },
  { id: 'Rifle', label: 'Rifle' },
  { id: 'MMR', label: 'MMR' },
  { id: 'Shotgun', label: 'Shotgun' },
  { id: 'Pistol', label: 'Pistol' },
];

const ARMOR_SUB_SORTS: Array<{ id: ArmorSubSort; label: string }> = [
  { id: 'all', label: 'All Armor' },
  { id: 'exotic', label: 'Exotics' },
  { id: 'named', label: 'Named' },
  { id: 'brand', label: 'Brand Sets' },
  { id: 'gear_set', label: 'Gear Sets' },
];

const MODS_TALENTS_SUB_SORTS: Array<{ id: ModsTalentsSubSort; label: string }> = [
  { id: 'all', label: 'All Grouped' },
  { id: 'weapon_mod', label: 'Weapon Mods' },
  { id: 'gear_mod', label: 'Gear Mods' },
  { id: 'skill_mod', label: 'Skill Mods' },
  { id: 'talent', label: 'Talents' },
];

function normalizeText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

function getRarityNameClass(item: DivisionCatalogItem): string {
  if (item.category === 'gear_mod') {
    if (item.modColor === 'red') return 'text-red-300';
    if (item.modColor === 'blue') return 'text-blue-300';
    if (item.modColor === 'yellow') return 'text-amber-200';
  }
  switch (item.rarity) {
    case 'Exotic':
      return 'text-[#FF8C3A]';
    case 'Gear Set':
      return 'text-emerald-300';
    case 'Named':
      return 'text-amber-200';
    case 'Skill':
      return 'text-teal-200';
    case 'Skill Mod':
      return 'text-teal-200';
    case 'Weapon Mod':
      return 'text-slate-100';
    case 'Talent':
      return 'text-sky-200';
    default:
      return 'text-slate-100';
  }
}

function getGroupHeadingTone(
  accent: 'red' | 'blue' | 'yellow' | 'orange' | 'teal' | 'sky'
): string {
  switch (accent) {
    case 'red':
      return 'text-red-300';
    case 'blue':
      return 'text-blue-300';
    case 'yellow':
      return 'text-amber-300';
    case 'teal':
      return 'text-teal-300';
    case 'sky':
      return 'text-sky-300';
    default:
      return 'text-[#FF8C3A]';
  }
}

function getModBadgeTextTone(
  tone: 'red' | 'blue' | 'yellow' | 'orange' | 'teal'
): string {
  switch (tone) {
    case 'red':
      return 'text-red-300';
    case 'blue':
      return 'text-blue-300';
    case 'yellow':
      return 'text-amber-300';
    case 'teal':
      return 'text-teal-300';
    default:
      return 'text-[#FF8C3A]';
  }
}

function findMatchingSetBonus(
  item: DivisionCatalogItem,
  qNorm: string
): string | null {
  if (!qNorm) return null;
  const verified = findVerifiedGearStats(item.name);
  const bonuses = verified?.bonuses;
  if (!bonuses || bonuses.length === 0) return null;
  // Normalize possessive/plural variations (e.g. "explosive's damage" -> "explosive damage")
  const cleanTokens = qNorm
    .replace(/\bs\b/g, '')
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => (t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t));
  if (cleanTokens.length === 0) return null;

  for (let i = 0; i < bonuses.length; i++) {
    const raw = bonuses[i];
    const bonusNorm = normalizeText(raw);
    const allMatch = cleanTokens.every((tok) => bonusNorm.includes(tok));
    if (allMatch) {
      const pieceLabel =
        verified?.kind === 'gear_set'
          ? i === 0
            ? '2pc'
            : i === 1
              ? '3pc'
              : '4pc'
          : `${i + 1}pc`;
      return `${pieceLabel} · ${raw}`;
    }
  }
  return null;
}

export function SearchTab({
  wishlistedNames,
  compact,
  selectedItemId,
  prototypeMode = false,
  onSelectItem,
  onAddToWishlist,
}: SearchTabProps) {
  const [catalogVer, setCatalogVer] = useState<number>(() => getCatalogVersion());
  useEffect(() => subscribeCatalogUpdates(() => setCatalogVer(getCatalogVersion())), []);

  const searchableCatalog = useMemo(
    () =>
      FULL_DIVISION2_CATALOG.filter(
        (item) => item.category !== 'specialization' && item.category !== 'cache'
      ),
    [catalogVer]
  );

  const [query, setQuery] = useState('');
  const [primaryTab, setPrimaryTab] = useState<PrimarySearchTab>('all');
  const [weaponSub, setWeaponSub] = useState<WeaponSubSort>('all');
  const [weaponClass, setWeaponClass] = useState<'all' | WeaponClassKey>('all');
  const [armorSub, setArmorSub] = useState<ArmorSubSort>('all');
  const [modsSub, setModsSub] = useState<ModsTalentsSubSort>('all');
  const [modColor, setModColor] = useState<'all' | ModAttributeColor>('all');
  const [weaponModSlotFilter, setWeaponModSlotFilter] = useState<'all' | WeaponModGroupId>('all');
  const [skillModFamilyFilter, setSkillModFamilyFilter] = useState<string>('all');

  // Inline expandable state (NEVER opens side-by-side pop-out for Mods, Talents, or Skills)
  const [expandedInlineId, setExpandedInlineId] = useState<string | null>(null);
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);
  const [expandedVariationId, setExpandedVariationId] = useState<string | null>(null);
  const [allSort, setAllSort] = useState<'rarity' | 'name'>('rarity');
  const [collapsedAllGroups, setCollapsedAllGroups] = useState<Record<string, boolean>>({});

  const toggleAllGroup = (groupId: string) => {
    setCollapsedAllGroups((prev) => {
      const current = prev[groupId] ?? groupId !== 'exotic_weapons';
      return {
        ...prev,
        [groupId]: !current,
      };
    });
  };

  const results = useMemo(() => {
    const qRaw = query.trim().toLowerCase();
    const qNorm = normalizeText(query);

    const filtered = searchableCatalog.filter((item) => {
      // 1. Primary + secondary category filtering
      if (primaryTab === 'weapons') {
        if (!isWeaponItem(item)) return false;
        if (weaponSub === 'exotic' && item.rarity !== 'Exotic') return false;
        if (weaponSub === 'named' && item.rarity !== 'Named') return false;
        if (weaponSub === 'high_end' && item.rarity !== 'High-End') return false;
        if (weaponClass !== 'all' && getWeaponClassKey(item) !== weaponClass) {
          return false;
        }
      } else if (primaryTab === 'armor') {
        if (!isArmorItem(item)) return false;
        if (armorSub === 'exotic' && item.rarity !== 'Exotic') return false;
        if (armorSub === 'named' && item.category !== 'named_gear') return false;
        if (armorSub === 'brand' && item.category !== 'brand') return false;
        if (armorSub === 'gear_set' && item.category !== 'gear_set') return false;
      } else if (primaryTab === 'mods_talents') {
        const isModOrTalent = isModCategory(item.category) || item.category === 'talent';
        if (!isModOrTalent) return false;
        if (modsSub !== 'all' && item.category !== modsSub) return false;
        if (modsSub === 'gear_mod' && modColor !== 'all' && item.modColor !== modColor) {
          return false;
        }
        if (
          modsSub === 'weapon_mod' &&
          weaponModSlotFilter !== 'all' &&
          getWeaponModGroupId(item) !== weaponModSlotFilter
        ) {
          return false;
        }
        if (
          modsSub === 'skill_mod' &&
          skillModFamilyFilter !== 'all' &&
          getSkillModFamilyName(item) !== skillModFamilyFilter
        ) {
          return false;
        }
      } else if (primaryTab === 'skills') {
        if (item.category !== 'skill') return false;
      }

      // 2. Search query filter (also matches Skill Variation names for base skills)
      if (!qNorm) return true;
      const nameNorm = normalizeText(item.name);
      if (
        nameNorm.includes(qNorm) ||
        item.name.toLowerCase().includes(qRaw) ||
        item.subtype.toLowerCase().includes(qRaw) ||
        (item.slot?.toLowerCase().includes(qRaw) ?? false) ||
        (item.maxLv40Roll?.toLowerCase().includes(qRaw) ?? false) ||
        (item.talentName?.toLowerCase().includes(qRaw) ?? false) ||
        (item.perfectName?.toLowerCase().includes(qRaw) ?? false) ||
        item.description.toLowerCase().includes(qRaw) ||
        item.tags.some((t) => t.toLowerCase().includes(qRaw)) ||
        Boolean(findMatchingSetBonus(item, qNorm))
      ) {
        return true;
      }

      if (item.category === 'skill') {
        const variations = getSkillVariations(item.id);
        return variations.some(
          (v) =>
            normalizeText(v.name).includes(qNorm) ||
            v.description.toLowerCase().includes(qRaw)
        );
      }
      return false;
    });

    if (!qNorm) {
      return [...filtered].sort((a, b) => {
        const aTalent = a.category === 'talent' ? 1 : 0;
        const bTalent = b.category === 'talent' ? 1 : 0;
        return aTalent - bTalent;
      });
    }

    const scoreItem = (item: DivisionCatalogItem): number => {
      const name = normalizeText(item.name);
      let score = 0;
      if (name === qNorm) score += 1000;
      else if (name.startsWith(qNorm)) score += 600;
      else if (name.includes(qNorm)) score += 350;
      else if (item.talentName && normalizeText(item.talentName).includes(qNorm)) score += 180;
      else if (findMatchingSetBonus(item, qNorm)) score += 260;
      else score += 80;

      if (item.category !== 'talent') score += 450;
      return score;
    };

    return [...filtered].sort((a, b) => scoreItem(b) - scoreItem(a));
  }, [
    primaryTab,
    weaponSub,
    weaponClass,
    armorSub,
    modsSub,
    modColor,
    weaponModSlotFilter,
    skillModFamilyFilter,
    query,
  ]);

  // Strict grouped mod buckets when browsing Mods & Talents
  const groupedModBuckets = useMemo(() => {
    if (primaryTab !== 'mods_talents') return null;
    return groupModsBySlotAndType(results, modsSub);
  }, [primaryTab, results, modsSub]);

  // Collapsible category sections for the All tab
  const allCategoryGroups = useMemo(() => {
    if (primaryTab !== 'all') return null;

    const defs: Array<{
      id: string;
      title: string;
      accent: 'orange' | 'red' | 'blue' | 'yellow' | 'teal' | 'sky';
      items: DivisionCatalogItem[];
    }> = [
      { id: 'exotics', title: 'Exotics', accent: 'orange', items: [] },
      { id: 'named_weapons', title: 'Named Weapons', accent: 'yellow', items: [] },
      { id: 'high_end_weapons', title: 'High-End Weapons', accent: 'sky', items: [] },
      { id: 'named_gear', title: 'Named Gear', accent: 'yellow', items: [] },
      { id: 'gear_sets', title: 'Gear Sets', accent: 'teal', items: [] },
      { id: 'brands', title: 'Brand Sets', accent: 'sky', items: [] },
      { id: 'mods', title: 'Mods', accent: 'blue', items: [] },
      { id: 'talents', title: 'Talents', accent: 'sky', items: [] },
      { id: 'skills', title: 'Skills', accent: 'yellow', items: [] },
    ];
    const byId = new Map(defs.map((d) => [d.id, d]));

    for (const item of results) {
      if (item.category === 'exotic' || item.rarity === 'Exotic') {
        byId.get('exotics')?.items.push(item);
      } else if (isWeaponItem(item) && item.rarity === 'Named') {
        byId.get('named_weapons')?.items.push(item);
      } else if (isWeaponItem(item)) {
        byId.get('high_end_weapons')?.items.push(item);
      } else if (item.category === 'named_gear') {
        byId.get('named_gear')?.items.push(item);
      } else if (item.category === 'gear_set' || item.rarity === 'Gear Set') {
        byId.get('gear_sets')?.items.push(item);
      } else if (item.category === 'brand') {
        byId.get('brands')?.items.push(item);
      } else if (isModCategory(item.category)) {
        byId.get('mods')?.items.push(item);
      } else if (item.category === 'talent') {
        byId.get('talents')?.items.push(item);
      } else if (item.category === 'skill') {
        byId.get('skills')?.items.push(item);
      } else {
        byId.get('high_end_weapons')?.items.push(item);
      }
    }

    const active = defs.filter((g) => g.items.length > 0);
    if (allSort === 'name') {
      for (const g of active) {
        g.items.sort((a, b) => a.name.localeCompare(b.name));
      }
    }
    return active;
  }, [primaryTab, results, allSort]);

  const handleToggleSkill = (skill: DivisionCatalogItem) => {
    setExpandedSkillId((prev) => {
      const next = prev === skill.id ? null : skill.id;
      if (next !== prev) {
        setExpandedVariationId(null);
      }
      return next;
    });
  };

  const handleToggleInlineModOrTalent = (item: DivisionCatalogItem) => {
    setExpandedInlineId((prev) => (prev === item.id ? null : item.id));
  };

  const renderInlineModDropdown = (item: DivisionCatalogItem, isSaved: boolean) => {
    const info = getModInlineBreakdown(item);
    return (
      <div className="px-3 pb-3 pt-2.5 rounded bg-[#10141E] border border-white/12 space-y-2.5 text-[11px]">
        {/* 1. Core Color / Slot & Lv.40 Max Percentages */}
        <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/[0.08]">
          <div className="min-w-0 space-y-0.5">
            <div className={`text-[10px] font-semibold ${getModBadgeTextTone(info.badgeTone)}`}>
              {info.slotOrColorLabel}
            </div>
            <div className="font-mono tabular-nums text-xs font-bold text-white">
              {info.maxRoll}
            </div>
            {info.tradeoff && (
              <div className="flex items-center gap-1 text-[10px] text-rose-300 pt-0.5">
                <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Trade-off: {info.tradeoff}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToWishlist(item)}
            disabled={isSaved}
            className={`px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 shrink-0 whitespace-nowrap border transition-colors ${
              isSaved
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 cursor-default'
                : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border-white/12'
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>Tracked</span>
              </>
            ) : (
              <>
                <Heart className="w-3 h-3 text-[var(--accent-color)]" aria-hidden="true" />
                <span>Wishlist</span>
              </>
            )}
          </button>
        </div>

        {/* 2. What the Mod Does */}
        <div className="space-y-0.5">
          <div className="text-[10px] font-semibold text-slate-400">
            What This Mod Does
          </div>
          <p className="text-slate-200 leading-relaxed">{info.whatItDoes}</p>
        </div>

        {/* 3. What It Applies To (Explicit Compatibility List) */}
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
            <Layers className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
            <span>What It Applies To (Compatibility)</span>
          </div>
          <ul className="space-y-1 text-[10.5px] text-slate-200 bg-black/25 border border-white/[0.07] rounded px-2.5 py-2">
            {info.compatibilityList.map((entry, idx) => (
              <li key={`${item.id}-compat-${idx}`} className="flex items-start gap-1.5 leading-snug">
                <span className="text-[var(--accent-color)] font-mono shrink-0">·</span>
                <span>{entry}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Source / Blueprint Guide */}
        <div className="px-2.5 py-1.5 rounded bg-emerald-950/40 border border-emerald-500/25 space-y-0.5">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>How &amp; Where To Obtain</span>
          </div>
          <div className="text-[10.5px] text-emerald-100/95 leading-snug">
            {info.obtainGuide}
          </div>
        </div>
      </div>
    );
  };

  const renderInlineTalentDropdown = (item: DivisionCatalogItem) => {
    const compatStat = item.stats?.find((s) => s.label === 'Compatible')?.value;
    return (
      <div className="px-3 pb-3 pt-2.5 rounded bg-[#10141E] border border-white/12 space-y-2 text-[11px]">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/[0.08]">
          <span className="text-[10.5px] font-semibold text-sky-300">{item.subtype}</span>
          {item.perfectName && (
            <span className="text-[10px] font-semibold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{item.perfectName}</span>
            </span>
          )}
        </div>

        <p className="text-slate-200 leading-relaxed">{item.description}</p>

        {compatStat && (
          <div className="text-[10.5px] text-slate-300">
            <span className="text-slate-400 font-semibold">Applies To: </span>
            <span>{compatStat}</span>
          </div>
        )}

        {item.perfectItems && item.perfectItems.length > 0 && (
          <div className="text-[10.5px] text-amber-200">
            <span className="text-slate-400 font-semibold">Perfect Named Items: </span>
            <span>{item.perfectItems.join(' · ')}</span>
          </div>
        )}

        <div className="px-2.5 py-1.5 rounded bg-emerald-950/40 border border-emerald-500/25 text-[10.5px] text-emerald-100/95">
          {item.obtainGuide}
        </div>
      </div>
    );
  };

  const renderItemRow = (item: DivisionCatalogItem) => {
    const isWeaponOrArmor = isWeaponItem(item) || isArmorItem(item);
    const isSkill = item.category === 'skill';
    const isMod = isModCategory(item.category);
    const isTalent = item.category === 'talent';

    const isExpandedSkill = isSkill && expandedSkillId === item.id;
    const isExpandedInline = (isMod || isTalent) && expandedInlineId === item.id;
    const isSelectedPopout = isWeaponOrArmor && item.id === selectedItemId;
    const isSaved = wishlistedNames.has(item.name.toLowerCase());
    const variations = isSkill ? getSkillVariations(item.id) : [];

    // Compact right-side value hint for Mods (e.g. "+6.0% CHC" or "+20 Rounds")
    const modQuickRoll = isMod
      ? item.stats?.find((s) => s.label === 'Bonus' || s.label === 'Max Lv.40 Roll')?.value ||
        item.maxLv40Roll?.split('(')[0]?.trim()
      : undefined;

    return (
      <div key={item.id} className="space-y-1">
        <button
          type="button"
          onClick={() => {
            if (isWeaponOrArmor) {
              onSelectItem(item);
            } else if (isSkill) {
              handleToggleSkill(item);
            } else {
              handleToggleInlineModOrTalent(item);
            }
          }}
          aria-expanded={
            isSkill ? isExpandedSkill : isMod || isTalent ? isExpandedInline : undefined
          }
          className={`group w-full text-left flex items-center justify-between gap-2 rounded border transition-colors ${
            compact ? 'px-2.5 py-1.5' : 'px-2.5 py-2'
          } ${
            isSelectedPopout || isExpandedSkill || isExpandedInline
              ? prototypeMode && item.classifiedMaxRoll
                ? 'bg-purple-500/20 border-purple-400/75'
                : 'bg-[var(--accent-color)]/14 border-[var(--accent-color)]/65'
              : prototypeMode && item.classifiedMaxRoll
                ? 'bg-purple-950/25 border-purple-500/45 hover:bg-purple-950/40 hover:border-purple-400/70'
                : 'bg-[#13161F] border-white/[0.08] hover:bg-[#191D28] hover:border-white/20'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Division2AutoIcon
              name={item.name}
              itemId={item.id}
              category={item.category}
              slot={
                item.slot && item.subtype && item.slot !== item.subtype
                  ? `${item.slot} ${item.subtype}`
                  : item.slot || item.subtype
              }
              rarity={item.rarity}
              modColor={item.modColor}
              isPerfect={item.name.toLowerCase().startsWith('perfect')}
              isPrototype={Boolean(prototypeMode && item.classifiedMaxRoll)}
              remoteUrl={item.iconUrl}
              size="sm"
              className="w-7 h-7 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`text-[12.5px] font-semibold truncate leading-tight ${
                    prototypeMode && item.classifiedMaxRoll
                      ? 'text-purple-300'
                      : isSelectedPopout || isExpandedSkill || isExpandedInline
                        ? 'text-white'
                        : getRarityNameClass(item)
                  }`}
                >
                  {item.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-[10px] leading-none min-w-0">
                {item.coreType && (
                  <span
                    title={`Core: ${item.coreType}`}
                    className="inline-flex items-center gap-0.5 shrink-0"
                    aria-label={`${item.coreType} core`}
                  >
                    {item.coreType === 'Omni' ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      </>
                    ) : (
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.coreType === 'Red'
                            ? 'bg-red-500'
                            : item.coreType === 'Blue'
                              ? 'bg-blue-500'
                              : 'bg-amber-400'
                        }`}
                      />
                    )}
                  </span>
                )}
                <span
                  className={`font-semibold shrink-0 ${
                    prototypeMode && item.classifiedMaxRoll
                      ? 'text-purple-300'
                      : 'text-slate-400'
                  }`}
                >
                  {item.rarity}
                </span>
                {item.subtype && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400 truncate">{item.subtype}</span>
                  </>
                )}
              </div>
              {query.trim().length > 0 && (() => {
                const matchedBonus = findMatchingSetBonus(item, normalizeText(query));
                if (!matchedBonus) return null;
                return (
                  <div className="mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/12 border border-emerald-400/35 text-[9.5px] font-medium text-emerald-300 max-w-full truncate">
                    <span className="truncate">{matchedBonus}</span>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {modQuickRoll && (
              <span className="font-mono tabular-nums text-[10px] text-slate-300 max-w-[110px] truncate hidden sm:inline">
                {modQuickRoll}
              </span>
            )}
            {isSaved && !isSkill && (
              <Check
                className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                aria-label="In Wishlist"
              />
            )}
            {isWeaponOrArmor ? (
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${
                  isSelectedPopout
                    ? 'text-[var(--accent-color)] translate-x-0.5'
                    : 'text-slate-500 group-hover:text-slate-300'
                }`}
                aria-hidden="true"
              />
            ) : (
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  isExpandedSkill || isExpandedInline
                    ? 'rotate-180 text-[var(--accent-color)]'
                    : 'text-slate-500 group-hover:text-slate-300'
                }`}
                aria-hidden="true"
              />
            )}
          </div>
        </button>

        {/* Inline Expandable Mod Breakdown (Never Opens Side Pop-Out) */}
        {isMod && isExpandedInline && renderInlineModDropdown(item, isSaved)}

        {/* Inline Expandable Talent Breakdown (Never Opens Side Pop-Out) */}
        {isTalent && isExpandedInline && renderInlineTalentDropdown(item)}

        {/* Expandable Skill Variations Pullout directly underneath Base Skill */}
        {isExpandedSkill && variations.length > 0 && (
          <div className="ml-3 pl-2.5 border-l border-white/15 space-y-1 py-1">
            {variations.map((variation) => {
              const varOpen = expandedVariationId === variation.id;
              return (
                <div
                  key={variation.id}
                  className={`rounded border transition-colors ${
                    varOpen
                      ? 'bg-[#10141E] border-[var(--accent-color)]/45'
                      : 'bg-[#12151E] border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedVariationId((prev) =>
                        prev === variation.id ? null : variation.id
                      )
                    }
                    aria-expanded={varOpen}
                    className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Division2AutoIcon
                        name={variation.name}
                        itemId={variation.id}
                        category="skill"
                        slot={variation.roleTag}
                        rarity="Skill"
                        size="sm"
                        className="w-7 h-7 shrink-0"
                      />
                      <span
                        className={`text-xs font-semibold truncate ${
                          varOpen ? 'text-[var(--accent-color)]' : 'text-slate-100'
                        }`}
                      >
                        {variation.name}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                        varOpen
                          ? 'rotate-180 text-[var(--accent-color)]'
                          : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {varOpen && (
                    <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-white/[0.08] text-[11px]">
                      <div className="text-[10px] font-medium text-teal-300/90">
                        {variation.roleTag}
                      </div>

                      <div className="space-y-0.5">
                        <div className="text-[10px] font-semibold text-slate-400">
                          Description
                        </div>
                        <p className="text-slate-200 leading-relaxed">
                          {variation.description}
                        </p>
                      </div>

                      <div className="px-2.5 py-1.5 rounded bg-emerald-950/45 border border-emerald-500/30 space-y-0.5">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Where It Is Acquired</span>
                        </div>
                        <div className="text-[10.5px] text-emerald-100/95 leading-snug">
                          {variation.acquiredFrom}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                          <SlidersHorizontal
                            className="w-3 h-3 text-amber-300 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Available Skill Mods (Lv.40 Max)</span>
                        </div>
                        <div className="divide-y divide-white/[0.06] rounded bg-black/30 border border-white/[0.07]">
                          {variation.availableMods.map((mod, idx) => (
                            <div
                              key={`${variation.id}-mod-${idx}`}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[10.5px]"
                            >
                              <div className="min-w-0">
                                <span className="text-slate-200 font-medium">
                                  {mod.name}
                                </span>
                                <span className="text-slate-500 mx-1">·</span>
                                <span className="text-slate-400 text-[10px]">
                                  {mod.slot}
                                </span>
                              </div>
                              <span className="font-mono tabular-nums font-semibold text-amber-300 shrink-0">
                                {mod.maxBonus}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const helperHint =
    primaryTab === 'skills'
      ? 'Tap a skill to expand variations inline'
      : primaryTab === 'mods_talents'
        ? 'Tap any mod or talent to expand inline details'
        : 'Weapons & Armor open side-by-side · Mods/Skills expand inline';

  return (
    <div className="space-y-2.5">
      {/* Instant Search Input */}
      <div className="relative">
        <Search
          className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search weapons, armor, mods, talents, skills..."
          aria-label="Search Division 2 catalog"
          className="w-full pl-8 pr-8 py-2 text-xs text-white placeholder:text-slate-500 bg-[#141720] border border-white/12 rounded focus:outline-none focus:border-[var(--accent-color)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Primary Category Tabs */}
      <div
        role="tablist"
        aria-label="Primary catalog categories"
        className="flex items-center gap-1 p-1 rounded bg-[#0E1118] border border-white/10 overflow-x-auto no-scrollbar"
      >
        {PRIMARY_TABS.map((tab) => {
          const active = primaryTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setPrimaryTab(tab.id);
                if (tab.id !== 'mods_talents') {
                  setModColor('all');
                  setWeaponModSlotFilter('all');
                  setSkillModFamilyFilter('all');
                }
              }}
              className={`px-2 py-1 text-[10.5px] font-semibold rounded whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--accent-color)] text-[#0F1117]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Secondary Sub-Sort Controls */}
      {primaryTab === 'weapons' && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {WEAPON_SUB_SORTS.map((sub) => {
              const active = weaponSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setWeaponSub(sub.id)}
                  className={`px-2 py-1 text-[10px] font-medium rounded whitespace-nowrap shrink-0 border transition-colors ${
                    active
                      ? 'bg-white/15 text-white border-[var(--accent-color)]/70 font-semibold'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200 hover:bg-white/[0.07]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {WEAPON_CLASS_FILTERS.map((cls) => {
              const active = weaponClass === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setWeaponClass(cls.id)}
                  className={`px-1.5 py-0.5 text-[9.5px] font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--accent-color)]/20 text-[var(--accent-color)] border border-[var(--accent-color)]/45'
                      : 'text-slate-400 hover:text-slate-200 bg-white/[0.02] border border-white/[0.06]'
                  }`}
                >
                  {cls.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {primaryTab === 'armor' && (
        <div className="flex flex-wrap items-center gap-1">
          {ARMOR_SUB_SORTS.map((sub) => {
            const active = armorSub === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setArmorSub(sub.id)}
                className={`px-2 py-1 text-[10px] font-medium rounded whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-white/15 text-white border-[var(--accent-color)]/70 font-semibold'
                    : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200 hover:bg-white/[0.07]'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      )}

      {primaryTab === 'mods_talents' && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {MODS_TALENTS_SUB_SORTS.map((sub) => {
              const active = modsSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setModsSub(sub.id);
                    if (sub.id !== 'gear_mod') setModColor('all');
                    if (sub.id !== 'weapon_mod') setWeaponModSlotFilter('all');
                    if (sub.id !== 'skill_mod') setSkillModFamilyFilter('all');
                  }}
                  className={`px-2 py-1 text-[10px] font-medium rounded whitespace-nowrap shrink-0 border transition-colors ${
                    active
                      ? 'bg-white/15 text-white border-[var(--accent-color)]/70 font-semibold'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200 hover:bg-white/[0.07]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>

          {/* Weapon Mod Slot Quick Filter */}
          {modsSub === 'weapon_mod' && (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setWeaponModSlotFilter('all')}
                className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap transition-colors ${
                  weaponModSlotFilter === 'all'
                    ? 'bg-slate-200 text-[#0F1117] border-slate-200'
                    : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                All Slots
              </button>
              {WEAPON_MOD_GROUPS.map((grp) => {
                const active = weaponModSlotFilter === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => setWeaponModSlotFilter(grp.id)}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)]'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                    }`}
                  >
                    {grp.title}
                  </button>
                );
              })}
            </div>
          )}

          {/* Gear System Mod Core Color Quick Filter */}
          {modsSub === 'gear_mod' && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400">Core Color</span>
              <div className="flex items-center gap-1">
                {(['all', 'red', 'blue', 'yellow'] as const).map((color) => {
                  const active = modColor === color;
                  const cls = {
                    all: active
                      ? 'bg-slate-200 text-[#0F1117] border-slate-200'
                      : 'bg-white/[0.04] text-slate-300 border-white/10',
                    red: active
                      ? 'bg-red-500 text-white border-red-400'
                      : 'bg-red-500/12 text-red-300 border-red-500/35 hover:bg-red-500/20',
                    blue: active
                      ? 'bg-blue-500 text-white border-blue-400'
                      : 'bg-blue-500/12 text-blue-300 border-blue-500/35 hover:bg-blue-500/20',
                    yellow: active
                      ? 'bg-amber-400 text-[#0F1117] border-amber-300'
                      : 'bg-amber-400/12 text-amber-300 border-amber-400/35 hover:bg-amber-400/20',
                  }[color];
                  const label = {
                    all: 'All',
                    red: 'Offensive Red',
                    blue: 'Defensive Blue',
                    yellow: 'Utility Yellow',
                  }[color];
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setModColor(color)}
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap transition-colors ${cls}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Skill Mod Parent Skill Quick Filter */}
          {modsSub === 'skill_mod' && (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setSkillModFamilyFilter('all')}
                className={`px-2 py-0.5 text-[9.5px] font-semibold rounded border whitespace-nowrap transition-colors ${
                  skillModFamilyFilter === 'all'
                    ? 'bg-slate-200 text-[#0F1117] border-slate-200'
                    : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                All Skills
              </button>
              {SKILL_MOD_ORDER.map((skillName) => {
                const active = skillModFamilyFilter === skillName;
                return (
                  <button
                    key={skillName}
                    type="button"
                    onClick={() => setSkillModFamilyFilter(skillName)}
                    className={`px-1.5 py-0.5 text-[9.5px] font-medium rounded border whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-teal-400 text-[#0F1117] border-teal-300 font-semibold'
                        : 'bg-white/[0.03] text-slate-300 border-white/[0.08] hover:text-white'
                    }`}
                  >
                    {skillName}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Compact Results Meta */}
      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
        <span className="font-mono tabular-nums shrink-0">
          {results.length} {primaryTab === 'skills' ? 'base skills' : 'items'}
        </span>
        {primaryTab === 'all' ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[9.5px] uppercase tracking-wider text-slate-500">Sort</span>
            <button
              type="button"
              onClick={() => setAllSort('rarity')}
              className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                allSort === 'rarity'
                  ? 'bg-white/15 text-white border-white/25'
                  : 'bg-transparent text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              Default
            </button>
            <button
              type="button"
              onClick={() => setAllSort('name')}
              className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                allSort === 'name'
                  ? 'bg-white/15 text-white border-white/25'
                  : 'bg-transparent text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              A–Z
            </button>
          </div>
        ) : (
          <span className="truncate">{helperHint}</span>
        )}
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="py-8 px-4 text-center rounded bg-[#141720] border border-white/10">
          <p className="text-xs font-medium text-slate-300">
            No items match "{query}".
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Try "St. Elmo", "Fox's Prayer", "5.56 Mag", "PFE", "Obliterate", or "Hive".
          </p>
        </div>
      ) : groupedModBuckets ? (
        /* Strictly Grouped Mod & Talent View */
        <div className="space-y-4">
          {groupedModBuckets.map((bucket) => (
            <section key={bucket.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 pb-1 border-b border-white/10">
                <div className="min-w-0">
                  <h3 className={`text-[11.5px] font-bold tracking-tight ${getGroupHeadingTone(bucket.accent)}`}>
                    {bucket.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 truncate">
                    {bucket.subtitle}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                  {bucket.items.length}
                </span>
              </div>
              <div className="space-y-1">
                {bucket.items.map((item) => renderItemRow(item))}
              </div>
            </section>
          ))}
        </div>
      ) : allCategoryGroups ? (
        /* Collapsible Category Sections for All Tab */
        <div className="space-y-2.5">
          {allCategoryGroups.map((group) => {
            const isSearching = query.trim().length > 0;
            const isCollapsed =
              !isSearching && (collapsedAllGroups[group.id] ?? group.id !== 'exotic_weapons');
            return (
              <section
                key={group.id}
                className="rounded-md border border-white/[0.08] bg-white/[0.015] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleAllGroup(group.id)}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-left"
                  aria-expanded={!isCollapsed}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <h3 className={`text-[11.5px] font-bold tracking-tight truncate ${getGroupHeadingTone(group.accent)}`}>
                      {group.title}
                    </h3>
                  </div>
                  <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-black/35 text-slate-300 border border-white/[0.08] shrink-0">
                    {group.items.length}
                  </span>
                </button>
                {!isCollapsed && (
                  group.id === 'high_end_weapons' ? (
                    <div className="p-1.5 space-y-1.5">
                      {(
                        [
                          { key: 'AR', label: 'Assault Rifles' },
                          { key: 'SMG', label: 'Submachine Guns' },
                          { key: 'LMG', label: 'Light Machine Guns' },
                          { key: 'Rifle', label: 'Rifles' },
                          { key: 'MMR', label: 'Marksman Rifles' },
                          { key: 'Shotgun', label: 'Shotguns' },
                          { key: 'Pistol', label: 'Pistols & Sidearms' },
                        ] as const
                      ).map(({ key, label }) => {
                        const subItems = group.items.filter(
                          (item) => getWeaponClassKey(item) === key
                        );
                        if (subItems.length === 0) return null;
                        const subId = `he_sub_${key}`;
                        const subCollapsed =
                          !isSearching && (collapsedAllGroups[subId] ?? true);
                        return (
                          <div
                            key={subId}
                            className="rounded border border-white/[0.06] bg-black/20 overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() => toggleAllGroup(subId)}
                              className="w-full flex items-center justify-between gap-2 px-2 py-1 bg-white/[0.025] hover:bg-white/[0.055] transition-colors text-left"
                              aria-expanded={!subCollapsed}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                {subCollapsed ? (
                                  <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                                )}
                                <span className="text-[10.5px] font-semibold text-slate-200 truncate">
                                  {label}
                                </span>
                              </div>
                              <span className="font-mono tabular-nums text-[9.5px] px-1.5 py-0.5 rounded bg-black/35 text-slate-400 border border-white/[0.06] shrink-0">
                                {subItems.length}
                              </span>
                            </button>
                            {!subCollapsed && (
                              <div className="p-1 space-y-1">
                                {subItems.map((item) => renderItemRow(item))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {/* Catch-all for any uncategorized weapon items */}
                      {(() => {
                        const knownKeys = new Set<WeaponClassKey>([
                          'AR',
                          'SMG',
                          'LMG',
                          'Rifle',
                          'MMR',
                          'Shotgun',
                          'Pistol',
                        ]);
                        const otherItems = group.items.filter((item) => {
                          const k = getWeaponClassKey(item);
                          return !k || !knownKeys.has(k);
                        });
                        if (otherItems.length === 0) return null;
                        return (
                          <div className="space-y-1 pt-0.5">
                            {otherItems.map((item) => renderItemRow(item))}
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="p-1.5 space-y-1">
                      {group.items.map((item) => renderItemRow(item))}
                    </div>
                  )
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-1">
          {results.map((item) => renderItemRow(item))}
        </div>
      )}
    </div>
  );
}
