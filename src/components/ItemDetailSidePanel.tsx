import { useEffect, useMemo, useState } from 'react';
import {
  X,
  MapPin,
  Plus,
  Check,
  BarChart3,
  Sparkles,
  Wrench,
  Crosshair,
  GitCompareArrows,
  Layers,
  Sliders,
  Lock,
  RefreshCw,
  ChevronDown,
  Shield,
  BatteryCharging,
  Zap,
  Flame,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { findCustomTalentIcon } from './icons/customDiv2Icons';
import { findWikiItemRender } from '../data/wikiItemRenders';
import { getSetBonusIntel } from '../data/setIntelHelper';
import { getBestUsedWith } from '../data/bestUsedWithHelper';
import {
  overrideKey,
  useAppAdminStatus,
  useContentOverrides,
} from '../lib/contentOverrides';
import { DevOverrideEditorModal } from './DevOverrideEditorModal';
import { MODS_CATALOG } from '../data/modsVendors';
import {
  getItemDetailBlueprint,
  type BaseStatTile,
  type ItemStatBar,
  type RollableAttributeEntry,
  type StatBarColor,
} from '../data/itemDetailEnricher';
import type { DivisionCatalogItem } from '../types/lootwatch';

interface ItemDetailSidePanelProps {
  item: DivisionCatalogItem;
  isSaved: boolean;
  compareOpen: boolean;
  compareItem: DivisionCatalogItem | null;
  overlapStats: boolean;
  prototypeMode?: boolean;
  devEditEnabled?: boolean;
  onToggleCompare: () => void;
  onToggleOverlapStats: () => void;
  onAddToWishlist: (item: DivisionCatalogItem) => void;
  onClose: () => void;
  widthPx?: number;
}

const BAR_FILL_CLASSES: Record<StatBarColor, string> = {
  accent: 'bg-[var(--accent-color)]',
  red: 'bg-red-500',
  blue: 'bg-blue-500',
  yellow: 'bg-amber-400',
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
};

const ATTR_COLOR_TEXT: Record<RollableAttributeEntry['color'], string> = {
  red: 'text-red-300',
  blue: 'text-sky-300',
  yellow: 'text-amber-300',
  neutral: 'text-slate-200',
};

const CORE_BANNER_STYLES: Record<
  'Red' | 'Blue' | 'Yellow' | 'Omni',
  { container: string; dot: string; text: string; sub: string }
> = {
  Red: {
    container: 'bg-red-950/65 border-red-500/60 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.18)]',
    dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]',
    text: 'text-red-200',
    sub: 'text-red-300/90',
  },
  Blue: {
    container: 'bg-blue-950/65 border-blue-500/60 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.18)]',
    dot: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]',
    text: 'text-blue-200',
    sub: 'text-blue-300/90',
  },
  Yellow: {
    container: 'bg-amber-950/60 border-amber-400/60 shadow-[inset_0_0_0_1px_rgba(251,191,36,0.18)]',
    dot: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]',
    text: 'text-amber-200',
    sub: 'text-amber-300/90',
  },
  Omni: {
    container:
      'bg-gradient-to-r from-red-950/70 via-blue-950/70 to-amber-950/70 border-white/35 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]',
    dot: 'bg-gradient-to-tr from-red-500 via-blue-400 to-amber-400',
    text: 'text-white',
    sub: 'text-slate-200',
  },
};

const BASE_TILE_VALUE_CLASSES: Record<NonNullable<BaseStatTile['accent']>, string> = {
  red: 'text-red-300',
  blue: 'text-sky-300',
  yellow: 'text-amber-300',
  emerald: 'text-emerald-300',
  sky: 'text-cyan-300',
  neutral: 'text-white',
};

export function computeStatDelta(
  baseBar: ItemStatBar,
  otherBar?: ItemStatBar
): { text: string; tone: 'better' | 'worse' | 'neutral' } | null {
  if (
    !otherBar ||
    baseBar.numericValue === undefined ||
    otherBar.numericValue === undefined
  ) {
    return null;
  }
  const a = baseBar.numericValue;
  const b = otherBar.numericValue;
  const diff = b - a;
  if (Math.abs(diff) < 0.05) {
    return { text: '0%', tone: 'neutral' };
  }

  const higherIsBetter = baseBar.higherIsBetter !== false;
  const isBetter = higherIsBetter ? diff > 0 : diff < 0;

  // For Reload Speed (seconds), show exact seconds delta; for others show percentage delta if base > 0
  if (baseBar.unit === 's') {
    const sign = diff > 0 ? '+' : '';
    return {
      text: `${sign}${diff.toFixed(1)}s`,
      tone: isBetter ? 'better' : 'worse',
    };
  }

  if (a > 0 && baseBar.unit !== '') {
    const pct = Math.round((diff / a) * 100);
    if (pct !== 0) {
      const sign = pct > 0 ? '+' : '';
      return {
        text: `${sign}${pct}%`,
        tone: isBetter ? 'better' : 'worse',
      };
    }
  }

  const rounded = Number.isInteger(diff) ? diff : Number(diff.toFixed(1));
  const sign = rounded > 0 ? '+' : '';
  return {
    text: `${sign}${rounded}${baseBar.unit ?? ''}`,
    tone: isBetter ? 'better' : 'worse',
  };
}

function getRarityHeaderColor(item: DivisionCatalogItem): string {
  if (item.modColor === 'red') return 'text-red-400';
  if (item.modColor === 'blue') return 'text-blue-400';
  if (item.modColor === 'yellow') return 'text-amber-300';
  switch (item.rarity) {
    case 'Exotic':
      return 'text-[#FF6B00]';
    case 'Gear Set':
      return 'text-emerald-400';
    case 'Named':
      return 'text-amber-300';
    case 'Talent':
      return 'text-sky-300';
    default:
      return 'text-yellow-300';
  }
}

const WEAPON_MOD_SLOTS = ['Optic', 'Magazine', 'Underbarrel', 'Muzzle'] as const;
type WeaponModSlot = (typeof WEAPON_MOD_SLOTS)[number];

interface ModStatDelta {
  chc: number;
  chd: number;
  hsd: number;
  mag: number;
  rpmPct: number;
  reloadPct: number;
  rangePct: number;
  dmgPct: number;
  extraNotes: string[];
}

function emptyModDelta(): ModStatDelta {
  return {
    chc: 0,
    chd: 0,
    hsd: 0,
    mag: 0,
    rpmPct: 0,
    reloadPct: 0,
    rangePct: 0,
    dmgPct: 0,
    extraNotes: [],
  };
}

/** Parses numeric stat bonuses/penalties from a Division 2 mod's maxLv40Roll text. */
function parseModBonusesInto(rollText: string, acc: ModStatDelta): void {
  const parts = rollText.split(/[·•,;/]/).map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const m = part.match(/([+-]?\d+(?:\.\d+)?)\s*(%|rds?|rounds?)?\s*(.+)/i);
    if (!m) continue;
    const val = parseFloat(m[1]);
    if (!Number.isFinite(val)) continue;
    const label = m[3].toLowerCase();

    if (label.includes('critical hit chance') || label.includes('chc')) {
      acc.chc += val;
    } else if (label.includes('critical hit damage') || label.includes('chd')) {
      acc.chd += val;
    } else if (label.includes('headshot damage') || label.includes('hsd')) {
      acc.hsd += val;
    } else if (label.includes('round') || label.includes('mag')) {
      acc.mag += val;
    } else if (label.includes('rate of fire') || label.includes('rpm')) {
      acc.rpmPct += val;
    } else if (label.includes('reload')) {
      acc.reloadPct += val;
    } else if (label.includes('optimal range') || label.includes('range')) {
      acc.rangePct += val;
    } else if (label.includes('weapon damage') || label.includes('damage to target')) {
      acc.dmgPct += val;
    } else {
      acc.extraNotes.push(part);
    }
  }
}

function getStatCoreTone(label: string, fallbackColor?: StatBarColor): 'red' | 'blue' | 'yellow' | 'neutral' {
  const l = label.toLowerCase();
  if (l.includes('headshot') || l.includes('(hsd)')) return 'red';
  if (
    l.includes('base damage') ||
    l.includes('weapon damage') ||
    l.includes('rpm') ||
    l.includes('rate of fire') ||
    l.includes('mag') ||
    l.includes('chc') ||
    l.includes('chd') ||
    l.includes('crit')
  ) {
    return 'red';
  }
  if (
    l.includes('skill') ||
    l.includes('repair') ||
    l.includes('status') ||
    l.includes('haste') ||
    l.includes('duration')
  ) {
    return 'yellow';
  }
  if (
    l.includes('armor') ||
    l.includes('health') ||
    l.includes('hazard') ||
    l.includes('protection')
  ) {
    return 'blue';
  }
  if (
    l.includes('range') ||
    l.includes('reload') ||
    l.includes('accuracy') ||
    l.includes('stability') ||
    l.includes('fire mode')
  ) {
    return 'neutral';
  }
  if (fallbackColor === 'red' || fallbackColor === 'blue' || fallbackColor === 'yellow') {
    return fallbackColor;
  }
  return 'neutral';
}

export function ItemDetailSidePanel({
  item,
  isSaved,
  compareOpen,
  compareItem,
  overlapStats,
  prototypeMode = false,
  devEditEnabled = false,
  onToggleCompare,
  onToggleOverlapStats,
  onAddToWishlist,
  onClose,
  widthPx,
}: ItemDetailSidePanelProps) {
  const [showAllTalents, setShowAllTalents] = useState(false);
  const [whereToFindOpen, setWhereToFindOpen] = useState(false);
  const [allStatsOpen, setAllStatsOpen] = useState(false);
  const [modsOpen, setModsOpen] = useState(false);
  const [equippedMods, setEquippedMods] = useState<Record<string, string>>({});
  const [renderFailed, setRenderFailed] = useState(false);
  const [renderLoaded, setRenderLoaded] = useState(false);
  const [devEditOpen, setDevEditOpen] = useState(false);
  const adminStatus = useAppAdminStatus();
  const contentOverrides = useContentOverrides();
  const itemOverride = contentOverrides.get(overrideKey('item', item.id));

  const blueprint = useMemo(() => getItemDetailBlueprint(item), [item]);
  const setIntel = useMemo(() => getSetBonusIntel(item), [item]);
  const bestUsedWith = useMemo(() => getBestUsedWith(item), [item]);
  const wikiRenderUrl = useMemo(() => {
    if (blueprint.kind !== 'weapon') return null;
    return itemOverride?.image_url || findWikiItemRender(item.name);
  }, [blueprint.kind, itemOverride?.image_url, item.name]);

  useEffect(() => {
    setShowAllTalents(false);
    setWhereToFindOpen(false);
    setAllStatsOpen(false);
    setModsOpen(false);
    setEquippedMods({});
    setRenderFailed(false);
    setRenderLoaded(false);
  }, [item.id, wikiRenderUrl]);

  const compareBlueprint = useMemo(
    () => (compareItem ? getItemDetailBlueprint(compareItem) : null),
    [compareItem]
  );

  const canCompare = blueprint.kind === 'weapon' || blueprint.kind === 'armor';

  // Classify weapon mods by primary stat added so dropdowns are cleanly sorted via <optgroup>
  const getModStatGroup = (mod: DivisionCatalogItem): string => {
    const roll = (mod.maxLv40Roll ?? '').toLowerCase();
    if (roll.includes('critical hit chance') || roll.includes('chc')) return 'Crit Hit Chance (CHC)';
    if (roll.includes('critical hit damage') || roll.includes('chd')) return 'Crit Hit Damage (CHD)';
    if (roll.includes('headshot damage') || roll.includes('hsd')) return 'Headshot Damage (HSD)';
    if (roll.includes('round') || roll.includes('mag')) return 'Magazine Size';
    if (roll.includes('reload')) return 'Reload Speed';
    if (roll.includes('range')) return 'Optimal Range';
    if (roll.includes('rate of fire') || roll.includes('rpm')) return 'Rate of Fire (RPM)';
    if (roll.includes('stability')) return 'Stability';
    if (roll.includes('accuracy')) return 'Accuracy';
    return 'Other Bonuses';
  };

  // Available real mods from MODS_CATALOG grouped by stat (weapons) and core (armor)
  const weaponModsBySlot = useMemo(() => {
    const out: Record<WeaponModSlot, Array<{ group: string; mods: DivisionCatalogItem[] }>> = {
      Optic: [],
      Magazine: [],
      Underbarrel: [],
      Muzzle: [],
    };
    const buckets: Record<WeaponModSlot, Map<string, DivisionCatalogItem[]>> = {
      Optic: new Map(),
      Magazine: new Map(),
      Underbarrel: new Map(),
      Muzzle: new Map(),
    };
    for (const mod of MODS_CATALOG) {
      if (mod.category !== 'weapon_mod') continue;
      const slotRaw = (mod.slot ?? '').toLowerCase();
      let slotKey: WeaponModSlot | null = null;
      if (slotRaw.includes('optic')) slotKey = 'Optic';
      else if (slotRaw.includes('mag')) slotKey = 'Magazine';
      else if (slotRaw.includes('under')) slotKey = 'Underbarrel';
      else if (slotRaw.includes('muzzle')) slotKey = 'Muzzle';
      if (!slotKey) continue;
      const group = getModStatGroup(mod);
      const list = buckets[slotKey].get(group) ?? [];
      list.push(mod);
      buckets[slotKey].set(group, list);
    }
    for (const slot of WEAPON_MOD_SLOTS) {
      out[slot] = Array.from(buckets[slot].entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([group, mods]) => ({
          group,
          mods: mods.sort((a, b) => a.name.localeCompare(b.name)),
        }));
    }
    return out;
  }, []);

  const gearModsByCore = useMemo(() => {
    const groups: Array<{ core: string; mods: DivisionCatalogItem[] }> = [
      { core: 'Offensive (Red Core)', mods: [] },
      { core: 'Defensive (Blue Core)', mods: [] },
      { core: 'Utility (Yellow Core)', mods: [] },
    ];
    for (const mod of MODS_CATALOG) {
      if (mod.category !== 'gear_mod') continue;
      if (mod.modColor === 'red') groups[0].mods.push(mod);
      else if (mod.modColor === 'blue') groups[1].mods.push(mod);
      else groups[2].mods.push(mod);
    }
    for (const g of groups) {
      g.mods.sort((a, b) => (a.maxLv40Roll ?? a.name).localeCompare(b.maxLv40Roll ?? b.name));
    }
    return groups.filter((g) => g.mods.length > 0);
  }, []);

  const equippedModItems = useMemo(() => {
    const activeIds = Object.values(equippedMods).filter(Boolean);
    if (activeIds.length === 0) return [];
    const byId = new Map(MODS_CATALOG.map((m) => [m.id, m]));
    return activeIds
      .map((id) => byId.get(id))
      .filter((m): m is DivisionCatalogItem => Boolean(m));
  }, [equippedMods]);

  const modDelta = useMemo(() => {
    const acc = emptyModDelta();
    for (const mod of equippedModItems) {
      if (mod.maxLv40Roll) parseModBonusesInto(mod.maxLv40Roll, acc);
    }
    return acc;
  }, [equippedModItems]);

  const adjustedStatBars = useMemo(() => {
    const isZeroValue = (value: string, numeric?: number): boolean => {
      if (numeric !== undefined) return Math.abs(numeric) < 0.0001;
      const cleaned = value.trim().toLowerCase();
      return /^0(\.0+)?\s*(%|k|m|s|rds?|rpm)?(\s*\(.*\))?$/.test(cleaned);
    };

    const getWeaponPriority = (label: string): number => {
      const l = label.toLowerCase();
      if (l.includes('base damage') || l === 'damage') return 1;
      if (l.includes('headshot') || l.includes('(hsd)')) return 2;
      if (l.includes('rate of fire') || l.includes('rpm')) return 3;
      if (l.includes('magazine') || l.includes('mag')) return 4;
      if (l.includes('accuracy')) return 5;
      if (l.includes('stability')) return 6;
      if (l.includes('range')) return 7;
      if (l.includes('fire mode')) return 8;
      if (l.includes('reload')) return 9;
      return 20;
    };

    const baseList = blueprint.statBars.map((bar) => {
      if (equippedModItems.length === 0) {
        return { bar, deltaLabel: null as string | null };
      }
      const label = bar.label.toLowerCase();
      const baseNum = bar.numericValue;
      if (baseNum === undefined) {
        return { bar, deltaLabel: null as string | null };
      }
      let nextNum = baseNum;
      let deltaText: string | null = null;
      let nextUnit = bar.unit ?? '';

      if (label.includes('crit hit chance') || label.includes('(chc)')) {
        if (modDelta.chc !== 0) {
          nextNum = Math.min(60, Math.max(0, baseNum + modDelta.chc));
          deltaText = `${modDelta.chc > 0 ? '+' : ''}${Number(modDelta.chc.toFixed(1))}%`;
          nextUnit = '%';
        }
      } else if (label.includes('crit hit damage') || label.includes('(chd)')) {
        if (modDelta.chd !== 0) {
          nextNum = Math.max(0, baseNum + modDelta.chd);
          deltaText = `${modDelta.chd > 0 ? '+' : ''}${Number(modDelta.chd.toFixed(1))}%`;
          nextUnit = '%';
        }
      } else if (label.includes('headshot damage') || label.includes('(hsd)')) {
        if (modDelta.hsd !== 0) {
          nextNum = Math.max(0, baseNum + modDelta.hsd);
          deltaText = `${modDelta.hsd > 0 ? '+' : ''}${Number(modDelta.hsd.toFixed(1))}%`;
          nextUnit = '%';
        }
      } else if (label.includes('magazine')) {
        if (modDelta.mag !== 0) {
          nextNum = Math.max(1, Math.round(baseNum + modDelta.mag));
          deltaText = `${modDelta.mag > 0 ? '+' : ''}${Math.round(modDelta.mag)} rds`;
          nextUnit = ' rds';
        }
      } else if (label.includes('rate of fire') || label.includes('rpm')) {
        if (modDelta.rpmPct !== 0) {
          nextNum = Math.max(1, Math.round(baseNum * (1 + modDelta.rpmPct / 100)));
          deltaText = `${modDelta.rpmPct > 0 ? '+' : ''}${Number(modDelta.rpmPct.toFixed(1))}%`;
          nextUnit = ' RPM';
        }
      } else if (label.includes('reload')) {
        if (modDelta.reloadPct !== 0) {
          nextNum = Math.max(0.4, Number((baseNum / (1 + modDelta.reloadPct / 100)).toFixed(2)));
          deltaText = `${modDelta.reloadPct > 0 ? '+' : ''}${Number(modDelta.reloadPct.toFixed(1))}%`;
          nextUnit = 's';
        }
      } else if (label.includes('optimal range')) {
        if (modDelta.rangePct !== 0) {
          nextNum = Math.max(1, Math.round(baseNum * (1 + modDelta.rangePct / 100)));
          deltaText = `${modDelta.rangePct > 0 ? '+' : ''}${Number(modDelta.rangePct.toFixed(1))}%`;
          nextUnit = 'm';
        }
      } else if (label.includes('base damage')) {
        if (modDelta.dmgPct !== 0) {
          nextNum = Number((baseNum * (1 + modDelta.dmgPct / 100)).toFixed(1));
          deltaText = `${modDelta.dmgPct > 0 ? '+' : ''}${Number(modDelta.dmgPct.toFixed(1))}%`;
        }
      }

      if (!deltaText) {
        return { bar, deltaLabel: null as string | null };
      }

      const ratio = baseNum > 0 ? nextNum / baseNum : 1;
      const nextPercent = Math.min(100, Math.max(4, Math.round(bar.percent * ratio)));
      const displayVal =
        nextUnit === ' rds' || nextUnit === ' RPM' || nextUnit === 'm'
          ? `${Math.round(nextNum)}${nextUnit}`
          : nextUnit === 's'
            ? `${nextNum.toFixed(1)}s`
            : nextUnit === '%'
              ? `${Number.isInteger(nextNum) ? nextNum : nextNum.toFixed(1)}%`
              : `${nextNum.toFixed(1)}k`;

      return {
        bar: {
          ...bar,
          value: displayVal,
          numericValue: nextNum,
          percent: nextPercent,
        },
        deltaLabel: deltaText,
      };
    });

    if (blueprint.kind === 'armor') {
      // Hide 0-value armor stats (e.g. 0% Weapon Damage or 0 Bonus Armor) so only active stats appear
      return baseList.filter(({ bar }) => !isZeroValue(bar.value, bar.numericValue));
    }

    if (blueprint.kind === 'weapon') {
      // Add Fire Mode row if not already present, derived cleanly from weapon subtype/name
      const hasFireMode = baseList.some(({ bar }) =>
        bar.label.toLowerCase().includes('fire mode')
      );
      if (!hasFireMode) {
        const sub = `${item.subtype} ${item.name}`.toLowerCase();
        const fireMode =
          sub.includes('bolt') || sub.includes('nemesis') || sub.includes('white death') || sub.includes('m44') || sub.includes('m700')
            ? 'Bolt-Action'
            : sub.includes('pump') || sub.includes('m870') || sub.includes('ksg') || sub.includes('sweet dreams')
              ? 'Pump-Action'
              : sub.includes('burst')
                ? 'Burst'
                : sub.includes('pistol') || sub.includes('revolver') || sub.includes('rifle') && !sub.includes('assault')
                  ? 'Semi-Auto'
                  : 'Full-Auto';
        baseList.push({
          bar: {
            key: 'fire-mode',
            label: 'Fire Mode',
            value: fireMode,
            percent: 100,
            color: 'sky',
          },
          deltaLabel: null,
        });
      }
      return [...baseList].sort(
        (a, b) => getWeaponPriority(a.bar.label) - getWeaponPriority(b.bar.label)
      );
    }

    return baseList;
  }, [blueprint.kind, blueprint.statBars, equippedModItems.length, item.name, item.subtype, modDelta]);
  const build = blueprint.recommendedBuild;
  const totalCores = Math.max(1, build.coreRed + build.coreBlue + build.coreYellow);

  const visibleTalents = showAllTalents
    ? blueprint.availableTalents
    : blueprint.availableTalents.slice(0, 5);

  const isOverlapping = Boolean(overlapStats && compareItem && compareBlueprint);
  const lockedAttrCount = blueprint.rollableAttributes.filter((a) => !a.rerollable).length;
  const rerollableAttrCount = blueprint.rollableAttributes.filter((a) => a.rerollable).length;
  const coreStyle = blueprint.coreType ? CORE_BANNER_STYLES[blueprint.coreType] : null;

  return (
    <aside
      aria-label={`${item.name} Item Details and Stat Diagrams`}
      className={`${
        widthPx ? 'shrink-0' : 'flex-1'
      } min-w-0 h-full border-l border-white/15 bg-[#0D1017]/95 flex flex-col overflow-hidden animate-slide-in-right`}
      style={widthPx ? { width: `${widthPx}px` } : undefined}
    >
      {/* Side Panel Header Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 shrink-0 bg-[#0A0C12]/80">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair
            className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
            aria-hidden="true"
          />
          <span
            className="text-xs font-bold tracking-wider uppercase text-slate-200 truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Item Details
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canCompare && (
            <button
              type="button"
              onClick={onToggleCompare}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                compareOpen
                  ? 'bg-[#00E5FF] text-[#0A0D14]'
                  : 'bg-white/[0.08] text-slate-200 hover:bg-[var(--accent-color)] hover:text-[#0F1117]'
              }`}
              title={`Compare ${item.name} side-by-side`}
            >
              <GitCompareArrows className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{compareOpen ? 'Comparing' : 'Compare'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Close Item Detail Window"
            aria-label="Close item detail side panel"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Detail Content */}
      <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3.5 space-y-3.5">
        {/* 1. Item Header & Where It Drops */}
        <section className="space-y-2.5">
          <div className="flex items-start gap-3">
            <Division2AutoIcon
              name={item.name}
              itemId={item.id}
              category={item.category}
              slot={item.subtype}
              rarity={item.rarity}
              modColor={item.modColor}
              isPrototype={Boolean(prototypeMode && item.classifiedMaxRoll)}
              remoteUrl={item.iconUrl}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2
                  className={`text-[15.5px] font-bold leading-tight ${
                    prototypeMode && item.classifiedMaxRoll ? 'text-purple-200' : 'text-white'
                  }`}
                >
                  {itemOverride?.title || item.name}
                </h2>
                {adminStatus.isAdmin && devEditEnabled && (
                  <button
                    type="button"
                    onClick={() => setDevEditOpen(true)}
                    title="Edit item override (Admin)"
                    className="px-1.5 py-0.5 rounded text-[9px] font-semibold border border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 shrink-0"
                  >
                    Edit
                  </button>
                )}
              </div>
              {devEditOpen && adminStatus.isAdmin && devEditEnabled && (
                <DevOverrideEditorModal
                  entityType="item"
                  entityId={item.id}
                  heading={item.name}
                  initial={itemOverride}
                  onClose={() => setDevEditOpen(false)}
                />
              )}
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] mt-1">
                {prototypeMode && item.classifiedMaxRoll && (
                  <>
                    <span className="relative group inline-flex items-center">
                      <span
                        tabIndex={0}
                        className="font-semibold text-purple-300 underline decoration-dotted decoration-purple-400/70 underline-offset-2 cursor-help focus:outline-none"
                      >
                        Prototype
                      </span>
                      <div
                        role="tooltip"
                        className="hidden group-hover:block group-focus-within:block absolute left-0 top-full mt-1.5 z-50 w-64 rounded-md border border-purple-400/65 bg-[#0D0B16]/98 shadow-2xl p-2.5 space-y-1.5 pointer-events-none"
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-200 border-b border-purple-400/25 pb-1">
                          <Sparkles className="w-3 h-3 text-purple-300 shrink-0" aria-hidden="true" />
                          <span>Prototype Stat Changes</span>
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-[9.5px] uppercase tracking-wider text-purple-300/80 font-semibold">
                            Prototype Roll
                          </div>
                          <div className="text-[11px] font-semibold text-purple-100 leading-snug">
                            {item.classifiedMaxRoll}
                          </div>
                        </div>
                        {item.maxLv40Roll && (
                          <div className="space-y-0.5 pt-1 border-t border-white/[0.08]">
                            <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                              Standard Lv.40 Max
                            </div>
                            <div className="text-[10.5px] text-slate-200 leading-snug">
                              {item.maxLv40Roll}
                            </div>
                          </div>
                        )}
                      </div>
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                  </>
                )}
                <span
                  className={`font-semibold ${
                    prototypeMode && item.classifiedMaxRoll
                      ? 'text-purple-200/90'
                      : getRarityHeaderColor(item)
                  }`}
                >
                  {item.modColor
                    ? `${item.modColor.charAt(0).toUpperCase()}${item.modColor.slice(1)} Gear Mod`
                    : item.rarity}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-slate-300">{item.subtype}</span>
                {item.slot && item.slot.toLowerCase() !== item.subtype.toLowerCase() && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400">{item.slot}</span>
                  </>
                )}
              </div>
              {item.exclusiveTag && (
                <div className="text-[10.5px] font-semibold text-[#FF8C3A] mt-0.5">
                  {item.exclusiveTag}
                </div>
              )}
            </div>
          </div>

          {/* Lazy-loaded 3D Wiki Render (0 extra MB in installer; hides cleanly on fallback) */}
          {wikiRenderUrl && !renderFailed && (
            <div
              className={`relative rounded-md border overflow-hidden flex items-center justify-center bg-[#090B10]/90 px-3 py-2 ${
                prototypeMode && item.classifiedMaxRoll
                  ? 'border-purple-400/35'
                  : item.rarity === 'Exotic'
                  ? 'border-[#FF6B00]/35'
                  : item.rarity === 'Gear Set'
                  ? 'border-emerald-400/30'
                  : 'border-white/[0.10]'
              }`}
            >
              <img
                src={wikiRenderUrl}
                alt={item.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setRenderLoaded(true)}
                onError={() => setRenderFailed(true)}
                className={`max-h-32 w-full object-contain select-none transition-opacity duration-200 ${
                  renderLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          )}

          {/* Collapsible "Where to Find ▾" Pull-Out Checklist */}
          <div className="rounded bg-[#111816]/85 border border-emerald-500/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setWhereToFindOpen((prev) => !prev)}
              aria-expanded={whereToFindOpen}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-emerald-500/10 transition-colors"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-emerald-300 truncate">
                  Where to Find
                </span>
                <span className="font-mono text-[9.5px] text-emerald-200/75 bg-emerald-500/15 border border-emerald-500/30 rounded px-1.5 py-0.2 shrink-0">
                  {blueprint.sources.length}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-emerald-300 shrink-0 transition-transform duration-150 ${
                  whereToFindOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {whereToFindOpen && (
              <div className="px-3 pb-2.5 pt-1.5 border-t border-emerald-500/20 space-y-1.5 text-[11px] leading-snug animate-accordion-in">
                <ul className="space-y-1">
                  {blueprint.sources.map((src, idx) => (
                    <li key={`${src}-${idx}`} className="flex items-start gap-2 text-emerald-100/95">
                      <span
                        className="mt-[5px] w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{src}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* 1b. Complete Brand Set & Gear Set Bonuses, Weapon Synergy, Core & Popularity Grade */}
        {setIntel && (
          <section className="rounded-md border border-white/15 bg-[#0F131C] overflow-hidden">
            <div className="px-3 py-1.5 bg-white/[0.05] border-b border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-wide text-white">
                {setIntel.kind === 'brand' ? 'Brand Set Bonuses' : 'Gear Set Bonuses'}
              </span>
              {setIntel.popularityGrade && (
                <span
                  title={setIntel.popularityNote}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[9.5px] font-bold border shrink-0 ${
                    setIntel.popularityGrade === 'S'
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                      : setIntel.popularityGrade === 'A'
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                        : setIntel.popularityGrade === 'B'
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                          : 'bg-slate-500/20 border-slate-400/50 text-slate-300'
                  }`}
                >
                  <span>Meta Grade</span>
                  <span className="text-[11px] font-extrabold">{setIntel.popularityGrade}</span>
                </span>
              )}
            </div>

            <div className="p-2.5 space-y-2 text-[10.5px]">
              {/* Piece-by-Piece Bonuses (1pc/2pc/3pc or 2pc/3pc/4pc Talent) */}
              <div className="divide-y divide-white/[0.07] rounded border border-white/[0.08] bg-black/25">
                {setIntel.pieceBonuses.map((bonus) => (
                  <div key={bonus.label} className="px-2.5 py-1.5 flex items-start gap-2.5">
                    <span className="font-mono font-bold text-[9.5px] text-[var(--accent-color)] whitespace-nowrap shrink-0 w-14 pt-0.5">
                      {bonus.label}
                    </span>
                    <span className="text-slate-100 leading-snug flex-1 min-w-0">
                      {bonus.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Weapon Type & Core Utilization */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="px-2 py-1.5 rounded border border-white/[0.08] bg-black/25 min-w-0">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                    Best Weapons
                  </div>
                  <div className="text-[10.5px] font-semibold text-white leading-snug mt-0.5">
                    {setIntel.weaponSynergy}
                  </div>
                </div>
                <div className="px-2 py-1.5 rounded border border-white/[0.08] bg-black/25 min-w-0">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                    Core Fit
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-white leading-snug mt-0.5">
                    {setIntel.coreTone === 'red' && (
                      <Crosshair className="w-3.5 h-3.5 text-red-500 shrink-0" aria-hidden="true" />
                    )}
                    {setIntel.coreTone === 'blue' && (
                      <Shield className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                    )}
                    {setIntel.coreTone === 'yellow' && (
                      <BatteryCharging className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                    {setIntel.coreTone === 'omni' && (
                      <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{setIntel.coreLabel}</span>
                  </div>
                </div>
              </div>

              {setIntel.popularityNote && (
                <p className="text-[10px] text-slate-300 leading-snug pt-0.5">
                  <span className="font-semibold text-slate-200">Popularity:</span>{' '}
                  {setIntel.popularityNote}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 2. Wiki-Style Core Statistics Table (At-a-Glance + Expandable Bars + Optional Mods Pull-Out) */}
        <section className="rounded-md border border-white/15 bg-[#0B0E14] overflow-hidden">
          {/* Bold Section Banner */}
          <div
            className="px-3 py-1.5 flex items-center justify-between gap-2"
            style={{
              backgroundColor:
                prototypeMode && item.classifiedMaxRoll
                  ? 'rgba(168, 85, 247, 0.85)'
                  : 'var(--accent-color)',
            }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <BarChart3 className="w-3.5 h-3.5 text-[#0B0E14] shrink-0" aria-hidden="true" />
              <span className="text-[11.5px] font-bold tracking-wide text-[#0B0E14] truncate">
                {blueprint.kind === 'weapon' ? 'Core Statistics' : blueprint.sectionTitle}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {compareItem && canCompare && (
                <button
                  type="button"
                  onClick={onToggleOverlapStats}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-bold whitespace-nowrap border transition-colors ${
                    overlapStats
                      ? 'bg-[#0B0E14] text-[#00E5FF] border-[#0B0E14]'
                      : 'bg-black/20 text-[#0B0E14] border-black/25 hover:bg-black/35'
                  }`}
                >
                  <Layers className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span>Overlap</span>
                </button>
              )}
              <span className="font-mono text-[9.5px] font-bold text-[#0B0E14]/85">
                {equippedModItems.length > 0
                  ? `+${equippedModItems.length} Mod${equippedModItems.length === 1 ? '' : 's'}`
                  : 'Base'}
              </span>
            </div>
          </div>

          {/* High-Contrast Legend when Overlap Stats is Active */}
          {isOverlapping && compareItem && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-black/55 border-b border-white/10 text-[10px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2 rounded-xs bg-[#FF6B00] shrink-0" />
                <span className="text-[#FF8C3A] font-semibold truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2 rounded-xs bg-[#00E5FF] shrink-0" />
                <span className="text-[#00E5FF] font-semibold truncate">{compareItem.name}</span>
              </div>
            </div>
          )}

          {/* Divided At-a-Glance Grid (Click anywhere to expand/collapse full bars) */}
          {(() => {
            const findStat = (matchFn: (l: string) => boolean) =>
              adjustedStatBars.find(({ bar }) => matchFn(bar.label.toLowerCase()));

            const renderCell = (
              entry: (typeof adjustedStatBars)[number] | undefined,
              displayLabel: string,
              fallback = '—'
            ) => {
              const bar = entry?.bar;
              const deltaLabel = entry?.deltaLabel ?? null;
              const core = bar ? getStatCoreTone(bar.label, bar.color) : 'neutral';
              const valueColor = deltaLabel
                ? 'text-cyan-200'
                : core === 'red'
                  ? 'text-red-200'
                  : core === 'blue'
                    ? 'text-blue-200'
                    : core === 'yellow'
                      ? 'text-amber-200'
                      : 'text-white';
              const dotColor =
                core === 'red'
                  ? 'bg-red-500'
                  : core === 'blue'
                    ? 'bg-blue-500'
                    : core === 'yellow'
                      ? 'bg-amber-400'
                      : null;

              return (
                <div className="px-2 py-2.5 text-center flex flex-col items-center justify-center min-w-0">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-200 truncate">
                    {dotColor && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{displayLabel}</span>
                  </div>
                  <div className="flex items-baseline justify-center gap-1 mt-0.5 font-mono tabular-nums">
                    <span className={`text-[12px] font-semibold ${valueColor}`}>
                      {bar?.value ?? fallback}
                    </span>
                    {deltaLabel && (
                      <span className="text-[8.5px] font-bold text-cyan-300 shrink-0">
                        {deltaLabel}
                      </span>
                    )}
                  </div>
                </div>
              );
            };

            if (blueprint.kind === 'weapon') {
              const dmg = findStat((l) => l.includes('base damage') || l === 'damage');
              const hsd = findStat((l) => l.includes('headshot') || l.includes('(hsd)'));
              const rpm = findStat((l) => l.includes('rate of fire') || l.includes('rpm'));
              const mag = findStat((l) => l.includes('magazine') || /\bmag\b/.test(l));
              const acc = findStat((l) => l.includes('accuracy'));
              const stab = findStat((l) => l.includes('stability'));
              const rng = findStat((l) => l.includes('range'));
              const mode = findStat((l) => l.includes('fire mode'));
              const rld = findStat((l) => l.includes('reload'));

              return (
                <button
                  type="button"
                  onClick={() => setAllStatsOpen((prev) => !prev)}
                  aria-expanded={allStatsOpen}
                  className="w-full text-left divide-y divide-white/10 hover:bg-white/[0.02] transition-colors cursor-pointer"
                  title={allStatsOpen ? 'Click to collapse full stat bars' : 'Click to inspect all stats'}
                >
                  <div className="grid grid-cols-2 divide-x divide-white/10">
                    {renderCell(dmg, 'Damage')}
                    {renderCell(hsd, 'Headshot DMG')}
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-white/10">
                    {renderCell(rpm, 'Rate of Fire')}
                    {renderCell(mag, 'Magazine')}
                  </div>
                  <div className="grid grid-cols-3 divide-x divide-white/10">
                    {renderCell(acc, 'Accuracy')}
                    {renderCell(stab, 'Stability')}
                    {renderCell(rng, 'Range')}
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-white/10">
                    {renderCell(mode, 'Fire Mode')}
                    {renderCell(rld, 'Reload Time')}
                  </div>
                </button>
              );
            }

            // Armor & other items: clean 2-column divided table showing only active non-zero stats
            return (
              <button
                type="button"
                onClick={() => setAllStatsOpen((prev) => !prev)}
                aria-expanded={allStatsOpen}
                className="w-full text-left grid grid-cols-2 divide-x divide-y divide-white/10 hover:bg-white/[0.02] transition-colors cursor-pointer"
                title={allStatsOpen ? 'Click to collapse full stat bars' : 'Click to inspect all stats'}
              >
                {adjustedStatBars.slice(0, 8).map((entry) => (
                  <div key={`tbl-${entry.bar.key}`}>
                    {renderCell(
                      entry,
                      entry.bar.label
                        .replace('Rate of Fire (RPM)', 'RPM')
                        .replace('Crit Hit Chance (CHC)', 'CHC')
                        .replace('Crit Hit Damage (CHD)', 'CHD')
                        .replace('Headshot Damage (HSD)', 'HSD')
                        .replace('Magazine Size', 'Magazine')
                        .replace('Reload Speed', 'Reload Time')
                        .replace('Optimal Range', 'Range')
                    )}
                  </div>
                ))}
              </button>
            );
          })()}

          {/* Compact Action Footer: Inspect All Stats Bars + Optional Mods Pull-Out */}
          <div className="flex items-center gap-1.5 p-2 border-t border-white/10 bg-[#10141D]">
            <button
              type="button"
              onClick={() => setAllStatsOpen((prev) => !prev)}
              aria-expanded={allStatsOpen}
              className="flex-1 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10px] font-semibold text-slate-200 transition-colors"
            >
              <span>
                {allStatsOpen
                  ? 'Hide Stat Bars'
                  : `Inspect Stat Bars (${adjustedStatBars.length})`}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                  allStatsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {(blueprint.kind === 'weapon' || blueprint.kind === 'armor') && (
              <button
                type="button"
                onClick={() => setModsOpen((prev) => !prev)}
                aria-expanded={modsOpen}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  modsOpen || equippedModItems.length > 0
                    ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Wrench className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  {blueprint.kind === 'weapon' ? 'Mods' : 'Mod'}
                  {equippedModItems.length > 0 ? ` (${equippedModItems.length})` : ''}
                </span>
                <ChevronDown
                  className={`w-3 h-3 shrink-0 transition-transform duration-150 ${
                    modsOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          {/* Expandable Full Horizontal Stat Bars */}
          {allStatsOpen && (
            <div className="p-3 border-t border-white/10 bg-[#131722] space-y-2 animate-accordion-in">
              {adjustedStatBars.map(({ bar, deltaLabel }) => {
                const otherBar = compareBlueprint?.statBars.find((b) => b.key === bar.key);
                const delta = isOverlapping ? computeStatDelta(bar, otherBar) : null;

                const labelLower = bar.label.toLowerCase();
                const valueLower = bar.value.toLowerCase();
                const isNonBarStat =
                  labelLower.includes('fire mode') ||
                  labelLower.includes('mod slot') ||
                  labelLower.includes('minor attribute') ||
                  labelLower.includes('skill tier') ||
                  labelLower.includes('max minor') ||
                  valueLower.includes('recalibratable') ||
                  valueLower.includes('tier') ||
                  valueLower.includes('mod') ||
                  valueLower.includes('roll') ||
                  !/\d/.test(bar.value);

                return (
                  <div key={bar.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="text-slate-300 truncate">{bar.label}</span>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            isOverlapping
                              ? 'text-[#FF8C3A]'
                              : deltaLabel
                                ? 'text-cyan-200'
                                : 'text-white'
                          }`}
                        >
                          {bar.value}
                        </span>
                        {!isOverlapping && deltaLabel && (
                          <span className="text-[9.5px] font-bold px-1 py-0.2 rounded bg-cyan-500/15 border border-cyan-400/35 text-cyan-300">
                            {deltaLabel}
                          </span>
                        )}
                        {isOverlapping && otherBar && (
                          <>
                            <span className="text-slate-600">vs</span>
                            <span className="font-semibold text-[#00E5FF]">
                              {otherBar.value}
                            </span>
                            {delta && delta.tone !== 'neutral' && (
                              <span
                                className={`text-[9.5px] font-bold px-1 py-0.2 rounded ${
                                  delta.tone === 'better'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-red-500/20 text-red-300'
                                }`}
                              >
                                {delta.text}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {!isNonBarStat &&
                      (isOverlapping && otherBar ? (
                        <div className="relative h-2.5 w-full rounded-xs bg-white/[0.08] overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-[#FF6B00]/90 transition-all duration-200"
                            style={{ width: `${bar.percent}%` }}
                          />
                          <div
                            className="absolute inset-y-[2px] left-0 bg-[#00E5FF]/85 border-r-2 border-white transition-all duration-200"
                            style={{ width: `${otherBar.percent}%` }}
                          />
                        </div>
                      ) : (
                        <div className="h-1.5 w-full rounded-xs bg-white/[0.08] overflow-hidden">
                          <div
                            className={`h-full rounded-xs transition-all duration-200 ${
                              (() => {
                                const coreTone = getStatCoreTone(bar.label, bar.color);
                                if (coreTone === 'red') return 'bg-red-500';
                                if (coreTone === 'blue') return 'bg-blue-500';
                                if (coreTone === 'yellow') return 'bg-amber-400';
                                return BAR_FILL_CLASSES[bar.color];
                              })()
                            }`}
                            style={{ width: `${bar.percent}%` }}
                          />
                        </div>
                      ))}
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact Optional Attachments & Mods Pull-Out (Inside Same Stats Box, Sorted by Stat / Core) */}
          {modsOpen && (blueprint.kind === 'weapon' || blueprint.kind === 'armor') && (
            <div className="p-3 border-t border-cyan-400/25 bg-[#101622] space-y-1.5 animate-accordion-in">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-cyan-300">
                  {blueprint.kind === 'weapon'
                    ? 'Optional Attachments (sorted by stat)'
                    : 'Optional Gear Mod (sorted by core)'}
                </span>
                {equippedModItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setEquippedMods({})}
                    className="text-[9.5px] font-semibold text-cyan-300 hover:text-cyan-100 underline underline-offset-2"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {blueprint.kind === 'weapon' ? (
                <div className="grid grid-cols-1 gap-1.5">
                  {WEAPON_MOD_SLOTS.map((slot) => {
                    const groups = weaponModsBySlot[slot];
                    const selectedId = equippedMods[slot] ?? '';
                    return (
                      <div key={slot} className="flex items-center gap-2 min-w-0">
                        <label className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 w-20 shrink-0">
                          {slot}
                        </label>
                        <select
                          value={selectedId}
                          onChange={(e) =>
                            setEquippedMods((prev) => ({
                              ...prev,
                              [slot]: e.target.value,
                            }))
                          }
                          className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0C0F16] border border-white/15 text-[10px] text-slate-100 focus:outline-none focus:border-cyan-400/70"
                        >
                          <option value="">None (Base)</option>
                          {groups.map(({ group, mods }) => (
                            <optgroup key={`${slot}-${group}`} label={group}>
                              {mods.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name} {m.maxLv40Roll ? `(${m.maxLv40Roll})` : ''}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <label className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 w-20 shrink-0">
                    Gear Mod
                  </label>
                  <select
                    value={equippedMods.GearMod ?? ''}
                    onChange={(e) =>
                      setEquippedMods((prev) => ({
                        ...prev,
                        GearMod: e.target.value,
                      }))
                    }
                    className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0C0F16] border border-white/15 text-[10px] text-slate-100 focus:outline-none focus:border-cyan-400/70"
                  >
                    <option value="">None (Base)</option>
                    {gearModsByCore.map(({ core, mods }) => (
                      <optgroup key={core} label={core}>
                        {mods.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} {m.maxLv40Roll ? `(${m.maxLv40Roll})` : ''}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}

              {modDelta.extraNotes.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1">
                  {modDelta.extraNotes.map((note, idx) => (
                    <span
                      key={`${note}-${idx}`}
                      className="px-1.5 py-0.5 rounded bg-cyan-500/12 border border-cyan-400/35 text-[9.5px] font-mono text-cyan-200"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 3. Available Talents (Directly Under Stat Graph — Weapons & Armor) */}
        {(blueprint.kind === 'weapon' || blueprint.kind === 'armor') && (
          <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Sparkles
                  className="w-3.5 h-3.5 text-sky-400 shrink-0"
                  aria-hidden="true"
                />
                <span>Available Talents</span>
              </div>
              {blueprint.availableTalents.length > 0 && (
                <span className="font-mono text-[10px] tabular-nums text-slate-400">
                  {blueprint.availableTalents.length}
                </span>
              )}
            </div>

            {blueprint.availableTalentsNote && (
              <p className="text-[10.5px] text-slate-400 leading-snug">
                {blueprint.availableTalentsNote}
              </p>
            )}

            {visibleTalents.length > 0 && (
              <div className="divide-y divide-white/[0.07] rounded bg-black/25 border border-white/[0.07]">
                {visibleTalents.map((talent, idx) => {
                  const isLocked = Boolean(talent.locked || talent.rerollable === false);
                  const talentIconUrl = findCustomTalentIcon(talent.name);
                  return (
                    <div key={`${talent.name}-${idx}`} className="p-2.5 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {talentIconUrl ? (
                            <span className="w-6 h-6 rounded bg-white/[0.06] border border-white/15 flex items-center justify-center shrink-0 overflow-hidden">
                              <img
                                src={talentIconUrl}
                                alt={talent.name}
                                className="w-5 h-5 object-contain select-none pointer-events-none"
                              />
                            </span>
                          ) : isLocked ? (
                            <Lock
                              className="w-3.5 h-3.5 text-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <RefreshCw
                              className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[11.5px] font-semibold truncate ${
                              isLocked ? 'text-amber-200' : 'text-sky-300'
                            }`}
                          >
                            {talent.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {talent.slotLabel && (
                            <span className="text-[9.5px] text-slate-400">
                              {talent.slotLabel}
                            </span>
                          )}
                          {isLocked ? (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/45 text-[8.5px] font-bold tracking-wider uppercase text-amber-300">
                              <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              Locked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[8.5px] font-bold tracking-wider uppercase text-emerald-300">
                              <RefreshCw className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              Rerollable
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[10.5px] text-slate-200 leading-relaxed">
                        {talent.description}
                      </p>
                      {talent.perfectLabel && (
                        <div className="text-[9.5px] text-amber-300/90">
                          Named variant: {talent.perfectLabel}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {blueprint.availableTalents.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllTalents((prev) => !prev)}
                className="w-full flex items-center justify-center gap-1 py-1.5 rounded bg-white/[0.05] hover:bg-white/[0.1] text-[10.5px] font-medium text-slate-200 transition-colors"
              >
                <span>
                  {showAllTalents
                    ? 'Show Fewer Talents'
                    : `Show All ${blueprint.availableTalents.length} Rollable Talents`}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showAllTalents ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </section>
        )}

        {/* 4. Attributes & Recalibration (Explicit LOCKED vs REROLLABLE Tags) */}
        {blueprint.rollableAttributes.length > 0 && (
          <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Sliders
                  className="w-3.5 h-3.5 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <span>Attributes &amp; Recalibration</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[9px] shrink-0">
                {lockedAttrCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300 uppercase font-bold">
                    {lockedAttrCount} Locked
                  </span>
                )}
                {rerollableAttrCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 uppercase font-bold">
                    {rerollableAttrCount} Rerollable
                  </span>
                )}
              </div>
            </div>

            <div className="divide-y divide-white/[0.06] rounded bg-black/25 border border-white/[0.07]">
              {blueprint.rollableAttributes.map((attr, idx) => (
                <div
                  key={`${attr.group}-${attr.name}-${idx}`}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-[10.5px] ${
                    !attr.rerollable ? 'bg-amber-500/[0.04]' : ''
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5 flex-1">
                    {!attr.rerollable ? (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-500/15 border border-amber-500/45 text-[8px] font-bold tracking-wider uppercase text-amber-300 shrink-0 w-[64px] justify-center"
                        title="Fixed roll — cannot be recalibrated"
                      >
                        <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        Locked
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[8px] font-bold tracking-wider uppercase text-emerald-300 shrink-0 w-[64px] justify-center"
                        title="Can be recalibrated at the Tinker Station"
                      >
                        <RefreshCw className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        Reroll
                      </span>
                    )}
                    <div className="min-w-0 flex flex-col">
                      <span
                        className={`truncate ${
                          !attr.rerollable || attr.native
                            ? 'text-white font-semibold'
                            : 'text-slate-200'
                        }`}
                      >
                        {attr.name}
                      </span>
                      <span className="text-[9px] text-slate-500 leading-tight truncate">
                        {attr.group}
                        {attr.native ? ' · Native' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {attr.rerollable && (() => {
                      const n = attr.name.toLowerCase();
                      const g = attr.group.toLowerCase();
                      const isCoreAttr = g.includes('core');
                      const itemCtx = `${item.name} ${item.subtype ?? ''}`.toLowerCase();
                      const isHeadshotItem =
                        /marksman|mmr|sniper|airaldi|habsburg|hotshot|headhunter|white death|nemesis|mantis|aces/.test(itemCtx);
                      const isHealerItem =
                        /alps|future initiative|repair|healer|measured assembly/.test(itemCtx);
                      const isStatusItem =
                        /eclipse|golan|vile|status|electrique/.test(itemCtx);

                      let grade: 'S+' | 'S' | 'A' | 'B' | 'C' = 'B';
                      let tip = 'Solid situational roll';

                      if (isCoreAttr) {
                        if (
                          (blueprint.coreType === 'Red' && n.includes('weapon damage')) ||
                          (blueprint.coreType === 'Blue' && n.includes('armor')) ||
                          (blueprint.coreType === 'Yellow' && n.includes('skill tier'))
                        ) {
                          grade = 'S+';
                          tip = 'Best in Slot matching Core attribute';
                        } else {
                          grade = 'A';
                          tip = 'Useful off-core roll for hybrid builds';
                        }
                      } else if (blueprint.kind === 'weapon') {
                        if (n.includes('out of cover') || n.includes('dttoc')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) multiplicative damage roll';
                        } else if (isHeadshotItem && (n.includes('headshot') || n.includes('hsd'))) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) for headshot/sniper builds';
                        } else if (n.includes('damage to armor')) {
                          grade = 'S'; tip = 'Top-tier vs plated enemies & Legendaries';
                        } else if (n.includes('critical') || n.includes('crit') || n.includes('headshot') || n.includes('chd') || n.includes('chc')) {
                          grade = 'A'; tip = 'Strong DPS roll';
                        } else if (n.includes('rate of fire') || /\bmag/.test(n) || n.includes('health damage') || n.includes('reload') || n.includes('stability') || n.includes('accuracy')) {
                          grade = 'B'; tip = 'Solid handling/utility roll';
                        } else {
                          grade = 'C'; tip = 'Niche / situational roll';
                        }
                      } else if (blueprint.coreType === 'Yellow') {
                        if (isHealerItem && n.includes('repair')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) healer attribute';
                        } else if (isStatusItem && n.includes('status')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) status attribute';
                        } else if (n.includes('skill damage') || n.includes('skill haste')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) skill attribute';
                        } else if (n.includes('status') || n.includes('repair')) {
                          grade = 'S'; tip = 'Top-tier specialist skill roll';
                        } else if (n.includes('duration') || n.includes('critical') || n.includes('chc') || n.includes('chd')) {
                          grade = 'A'; tip = 'Strong utility/hybrid skill roll';
                        } else {
                          grade = 'C'; tip = 'Off-meta roll for skill builds';
                        }
                      } else if (blueprint.coreType === 'Blue') {
                        if (n.includes('hazard') || n.includes('armor regen')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) survivability attribute';
                        } else if (n.includes('explosive') || n.includes('protection')) {
                          grade = 'S'; tip = 'Top-tier defensive roll';
                        } else if (n.includes('critical') || n.includes('crit') || n.includes('handling')) {
                          grade = 'A'; tip = 'Strong bruiser/hybrid roll';
                        } else {
                          grade = 'C'; tip = 'Low-value compared to Armor Regen/HazPro';
                        }
                      } else {
                        if (isHeadshotItem && (n.includes('headshot') || n.includes('hsd'))) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) headshot roll';
                        } else if (n.includes('critical hit damage') || n.includes('critical hit chance') || n.includes('crit hit damage') || n.includes('crit hit chance') || n.includes('chd') || n.includes('chc')) {
                          grade = 'S+'; tip = 'Best in Slot (BiS) Red DPS roll';
                        } else if (n.includes('headshot') || n.includes('weapon handling')) {
                          grade = 'A'; tip = 'Strong precision / handling roll';
                        } else if (n.includes('armor regen') || n.includes('hazard') || n.includes('skill damage') || n.includes('skill haste')) {
                          grade = 'B'; tip = 'Good hybrid/survivability splash roll';
                        } else {
                          grade = 'C'; tip = 'Situational roll for pure DPS';
                        }
                      }

                      const badgeCls =
                        grade === 'S+'
                          ? 'bg-amber-500/25 border-amber-400/75 text-amber-200'
                          : grade === 'S'
                            ? 'bg-emerald-500/20 border-emerald-400/65 text-emerald-300'
                            : grade === 'A'
                              ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                              : grade === 'B'
                                ? 'bg-slate-500/20 border-slate-400/45 text-slate-300'
                                : 'bg-zinc-600/20 border-zinc-500/40 text-zinc-400';

                      return (
                        <span
                          title={tip}
                          className={`px-1 py-0.2 rounded border font-mono text-[8.5px] font-extrabold leading-tight shrink-0 ${badgeCls}`}
                        >
                          {grade}
                        </span>
                      );
                    })()}
                    <span
                      className={`font-mono tabular-nums font-semibold shrink-0 text-right ${
                        ATTR_COLOR_TEXT[attr.color]
                      }`}
                    >
                      {attr.maxRoll}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mod / Talent Full Description (when not Weapon/Armor) */}
        {blueprint.kind !== 'weapon' && blueprint.kind !== 'armor' && (
          <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sparkles
                className="w-3.5 h-3.5 text-sky-400 shrink-0"
                aria-hidden="true"
              />
              <span>{item.talentName ? `Effect · ${item.talentName}` : 'Description & Effect'}</span>
            </div>
            <p className="text-[11.5px] text-slate-200 leading-relaxed">
              {item.description}
            </p>
          </section>
        )}

        {/* 4b. Best Used With (Synergy Pairings) */}
        <section className="rounded-md border border-white/12 bg-[#0F131C] p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" aria-hidden="true" />
            <span>Best Used With</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-snug">
            {bestUsedWith.summary}
          </p>
          <div className="grid grid-cols-1 gap-1">
            {bestUsedWith.items.map((syn) => (
              <div
                key={syn.name}
                className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-black/25 border border-white/[0.07] text-[10.5px]"
              >
                <span className="font-semibold text-white truncate">{syn.name}</span>
                <span className="text-[9.5px] text-slate-400 truncate shrink-0 max-w-[55%]">
                  {syn.role}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Recommended Build Pairing Card — STRICTLY WEAPONS & ARMOR ONLY */}
        {blueprint.showRecommendedBuild && (
          <section className="p-3 rounded bg-[#131722] border border-[var(--accent-color)]/35 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Division2AutoIcon
                  name={build.specialization}
                  category="specialization"
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--accent-color)]">
                    <Wrench className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Recommended Build · {build.role}</span>
                  </div>
                  <h3 className="text-xs font-bold text-white truncate">
                    {build.title}
                  </h3>
                </div>
              </div>

              <span className="font-mono text-[10.5px] tabular-nums text-slate-200 shrink-0 bg-black/40 px-1.5 py-0.5 rounded border border-white/10">
                <span className="text-red-400">{build.coreRed}R</span>/
                <span className="text-blue-400">{build.coreBlue}B</span>/
                <span className="text-amber-300">{build.coreYellow}Y</span>
              </span>
            </div>

            {/* Core Split Visual Ratio Bar */}
            <div className="h-1.5 w-full rounded-xs overflow-hidden flex bg-white/10">
              {build.coreRed > 0 && (
                <div
                  className="h-full bg-red-500"
                  style={{ width: `${(build.coreRed / totalCores) * 100}%` }}
                />
              )}
              {build.coreBlue > 0 && (
                <div
                  className="h-full bg-blue-500"
                  style={{ width: `${(build.coreBlue / totalCores) * 100}%` }}
                />
              )}
              {build.coreYellow > 0 && (
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${(build.coreYellow / totalCores) * 100}%` }}
                />
              )}
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400 shrink-0">Specialization</span>
                <span className="text-white font-medium text-right">
                  {build.specialization}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400 shrink-0">Gear Pairing</span>
                <span className="text-slate-100 text-right">{build.gearPairing}</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400 shrink-0">Chest / BP</span>
                <span className="text-sky-300 text-right">
                  {build.chestTalent} · {build.backpackTalent}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400 shrink-0">Skills</span>
                <span className="text-amber-200 text-right">
                  {build.skills[0]} + {build.skills[1]}
                </span>
              </div>
            </div>

            <p className="text-[10.5px] text-slate-300 leading-snug pt-1.5 border-t border-white/[0.07]">
              {build.synergyTip}
            </p>
          </section>
        )}
      </div>

      {/* Bottom Sticky One-Click Wishlist Action */}
      <div className="px-3.5 py-2.5 border-t border-white/10 bg-[#0A0C12]/90 shrink-0">
        <button
          type="button"
          onClick={() => onAddToWishlist(item)}
          disabled={isSaved}
          className={`w-full py-2 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            isSaved
              ? 'bg-emerald-500/18 text-emerald-300 border border-emerald-500/40 cursor-default'
              : 'bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110'
          }`}
        >
          {isSaved ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Saved in Cloud Wishlist</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add to Wishlist</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
