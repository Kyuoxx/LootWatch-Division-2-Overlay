import React, { useEffect, useMemo, useState } from 'react';
import {
  Minus,
  X,
  Crosshair,
  Shield,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  Star,
  Pin,
  Lock,
  Sliders,
  Eye,
  PanelRightOpen,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import {
  analyzeBuildBreakdown,
  type CoreColor,
} from '../data/buildBreakdownAnalyzer';
import {
  getItemDetailBlueprint,
  type RollableAttributeEntry,
  type StatBarColor,
} from '../data/itemDetailEnricher';
import { resolveThemeAccent } from '../lib/themeAccents';
import type {
  BuildRecord,
  DivisionCatalogItem,
  ThemeAccentId,
} from '../types/lootwatch';

function formatCompactNumber(value?: number): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return `${value}`;
}

function hasAnyCapturedStats(stats?: BuildRecord['captured_stats']): boolean {
  if (!stats) return false;
  return [
    stats.weaponDamage,
    stats.criticalHitChance,
    stats.criticalHitDamage,
    stats.headshotDamage,
    stats.totalArmor,
    stats.health,
    stats.skillTier,
    stats.skillDamage,
    stats.skillHaste,
  ].some((v) => typeof v === 'number' && Number.isFinite(v));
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

interface BuildBreakdownWindowProps {
  build: BuildRecord;
  opacity?: number;
  themeAccent?: ThemeAccentId;
  customThemeColor?: string;
  festiveTheme?: boolean;
  holidayPalette?: { primary: string; secondary: string; accent: string } | null;
  fullViewport?: boolean;
  embedded?: boolean;
  widthPx?: number;
  onMinimize?: () => void;
  onClose: () => void;
  onInspectSideDetail?: (item: DivisionCatalogItem) => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

function coreStyle(core: CoreColor): { label: string; text: string; bg: string; border: string } {
  if (core === 'red') {
    return {
      label: 'RED',
      text: 'text-red-300',
      bg: 'bg-red-500/12',
      border: 'border-red-500/35',
    };
  }
  if (core === 'blue') {
    return {
      label: 'BLUE',
      text: 'text-sky-300',
      bg: 'bg-sky-500/12',
      border: 'border-sky-500/35',
    };
  }
  if (core === 'yellow') {
    return {
      label: 'YELLOW',
      text: 'text-amber-300',
      bg: 'bg-amber-400/12',
      border: 'border-amber-400/35',
    };
  }
  return {
    label: 'TRI-CORE',
    text: 'text-[#FF9E57]',
    bg: 'bg-[#FF6B00]/12',
    border: 'border-[#FF6B00]/40',
  };
}

interface InspectedEntry {
  key: string;
  slotLabel: string;
  equippedTalent?: string;
  item: DivisionCatalogItem;
}

export function BuildBreakdownWindow({
  build,
  opacity = 0.94,
  themeAccent = 'shd-orange',
  customThemeColor,
  festiveTheme = false,
  holidayPalette = null,
  fullViewport = false,
  embedded = false,
  widthPx,
  onMinimize,
  onClose,
  onInspectSideDetail,
  onMouseDownDrag,
}: BuildBreakdownWindowProps) {
  const analysis = useMemo(() => analyzeBuildBreakdown(build), [build]);
  const accentColor = resolveThemeAccent(
    themeAccent,
    customThemeColor,
    festiveTheme,
    holidayPalette
  ).hex;

  const [hoveredEntry, setHoveredEntry] = useState<InspectedEntry | null>(null);
  const [pinnedEntry, setPinnedEntry] = useState<InspectedEntry | null>(null);
  const [showAllInspectorTalents, setShowAllInspectorTalents] = useState(false);

  // Reset inspector when switching to a different build
  useEffect(() => {
    setHoveredEntry(null);
    setPinnedEntry(null);
    setShowAllInspectorTalents(false);
  }, [build.id]);

  const activeInspected = pinnedEntry ?? hoveredEntry;
  const inspectedBlueprint = useMemo(
    () => (activeInspected ? getItemDetailBlueprint(activeInspected.item) : null),
    [activeInspected]
  );

  useEffect(() => {
    setShowAllInspectorTalents(false);
  }, [activeInspected?.key]);

  const handleHoverInspect = (_entry: InspectedEntry) => {
    // Stats only open when an item is clicked — never on hover.
  };

  const handleClickInspect = (entry: InspectedEntry) => {
    // Open expanded detail view directly without pinning anything on click.
    setHoveredEntry(null);
    setPinnedEntry(entry);
    onInspectSideDetail?.(entry.item);
  };

  const totalCores = Math.max(1, build.core_red + build.core_blue + build.core_yellow);
  const redPct = Math.round((build.core_red / totalCores) * 100);
  const bluePct = Math.round((build.core_blue / totalCores) * 100);
  const yellowPct = Math.max(0, 100 - redPct - bluePct);

  const hasCaptured = hasAnyCapturedStats(build.captured_stats) && Boolean(build.captured_stats);
  const stats = build.captured_stats;

  // Baseline estimated metrics if user hasn't saved custom Character Stats yet
  const summaryStats = [
    {
      label: 'Weapon Dmg',
      value:
        stats?.weaponDamage !== undefined
          ? `${stats.weaponDamage}%`
          : `+${build.core_red * 15}%`,
      tone: 'text-red-300',
    },
    {
      label: 'Crit Chance',
      value:
        stats?.criticalHitChance !== undefined
          ? `${stats.criticalHitChance}%`
          : build.role === 'DPS'
            ? '54.0%'
            : '24.0%',
      tone: 'text-[#FF9E57]',
    },
    {
      label: 'Crit Damage',
      value:
        stats?.criticalHitDamage !== undefined
          ? `${stats.criticalHitDamage}%`
          : build.role === 'DPS'
            ? '158.0%'
            : '75.0%',
      tone: 'text-[#FF9E57]',
    },
    {
      label: 'Headshot Dmg',
      value:
        stats?.headshotDamage !== undefined
          ? `${stats.headshotDamage}%`
          : '85.0%',
      tone: 'text-slate-100',
    },
    {
      label: 'Total Armor',
      value:
        stats?.totalArmor !== undefined
          ? formatCompactNumber(stats.totalArmor)
          : formatCompactNumber(726_000 + build.core_blue * 170_000),
      tone: 'text-sky-300',
    },
    {
      label: 'Skill Tier',
      value:
        stats?.skillTier !== undefined
          ? `Tier ${stats.skillTier}`
          : `Tier ${Math.min(6, build.core_yellow)}`,
      tone: 'text-amber-300',
    },
  ];

  const shellStyle: React.CSSProperties = embedded
    ? ({
        '--accent-color': accentColor,
        ...(widthPx ? { width: `${widthPx}px` } : {}),
      } as React.CSSProperties)
    : ({
        '--accent-color': accentColor,
        backgroundColor: fullViewport ? '#0D0F14' : `rgba(13, 15, 20, ${opacity})`,
        ...(fullViewport
          ? {}
          : {
              width: '520px',
              maxWidth: 'calc(100vw - 32px)',
              height: '760px',
              maxHeight: 'calc(100vh - 32px)',
            }),
      } as React.CSSProperties);

  const shellClass = embedded
    ? `${widthPx ? 'shrink-0' : 'flex-1'} min-w-0 h-full border-l border-white/15 bg-[#0D1017]/95 flex flex-col overflow-hidden text-slate-100 animate-slide-in-right`
    : `flex flex-col overflow-hidden border border-white/15 text-slate-100 ${
        fullViewport ? 'w-screen h-screen rounded-md' : 'rounded-md shadow-2xl'
      }`;

  return (
    <aside
      aria-label={`${build.name} Build Breakdown`}
      style={shellStyle}
      className={`${shellClass}${embedded ? ' animate-slide-in-right' : ''}`}
    >
      {/* Top 2px Tactical Accent when standalone; when embedded the parent HUD renders the top frame */}
      {!embedded && (
        <div className="h-[2px] w-full shrink-0" style={{ backgroundColor: accentColor }} />
      )}

      {/* Header Bar (matches ItemDetailSidePanel when embedded) */}
      <header
        data-tauri-drag-region={!embedded ? true : undefined}
        onMouseDown={!embedded ? onMouseDownDrag : undefined}
        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 shrink-0 ${
          embedded
            ? 'bg-[#0A0C12]/80'
            : 'bg-[#0B0D13]/95 select-none cursor-grab active:cursor-grabbing'
        }`}
      >
        <div
          data-tauri-drag-region={!embedded ? true : undefined}
          className={`flex items-center gap-2.5 min-w-0 ${!embedded ? 'pointer-events-none' : ''}`}
        >
          <Division2AutoIcon
            name={build.specialization}
            category="specialization"
            size="sm"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1
                className="text-sm font-bold text-white tracking-tight truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {build.name}
              </h1>
              {build.is_showcased && (
                <Star className="w-3 h-3 text-[var(--accent-color)] shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 truncate">
              <span className="text-[var(--accent-color)] font-semibold">
                {build.role}
              </span>
              <span>·</span>
              <span>{build.specialization}</span>
              <span>·</span>
              <span className="font-mono tabular-nums">
                <span className="text-red-400">{build.core_red}R</span>/
                <span className="text-sky-400">{build.core_blue}B</span>/
                <span className="text-amber-300">{build.core_yellow}Y</span>
              </span>
              {build.mode_tag && (
                <>
                  <span>·</span>
                  <span className="text-slate-300 truncate">{build.mode_tag}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {onMinimize && !embedded && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize Build Breakdown"
              aria-label="Minimize Build Breakdown"
              className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Close Build Breakdown"
            aria-label="Close Build Breakdown"
            className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-red-500/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Subtle Inspection Hint Strip */}
      <div className="px-3.5 py-1 bg-[#0B0E15] border-b border-white/[0.06] flex items-center justify-between gap-2 text-[10px] text-slate-400 shrink-0">
        <span className="flex items-center gap-1.5 truncate">
          <Eye className="w-3 h-3 text-[var(--accent-color)] shrink-0" />
          <span className="truncate">
            Hover any weapon, armor piece, or mod to inspect stats &amp; talents
          </span>
        </span>
        {pinnedEntry && (
          <button
            type="button"
            onClick={() => setPinnedEntry(null)}
            className="text-[var(--accent-color)] hover:underline font-semibold shrink-0"
          >
            Unpin
          </button>
        )}
      </div>

      {/* Scrollable Tactical Breakdown Body */}
      <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3.5 space-y-3.5">
        {/* Core Distribution & Saved Character Stats Summary */}
        <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[var(--accent-color)]" />
              <h2 className="text-xs font-semibold text-white">
                Core Split &amp; Character Stats
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              {hasCaptured ? 'Saved Character Stats' : 'Estimated Lv.40 Baseline'}
            </span>
          </div>

          {/* Red / Blue / Yellow Core Bar with Percentages */}
          <div className="space-y-1">
            <div className="h-2 w-full rounded-sm overflow-hidden bg-black/50 flex">
              {build.core_red > 0 && (
                <div style={{ width: `${redPct}%` }} className="bg-red-500 h-full" />
              )}
              {build.core_blue > 0 && (
                <div style={{ width: `${bluePct}%` }} className="bg-sky-500 h-full" />
              )}
              {build.core_yellow > 0 && (
                <div style={{ width: `${yellowPct}%` }} className="bg-amber-400 h-full" />
              )}
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-red-300">
                {build.core_red} Red ({redPct}%)
              </span>
              <span className="text-sky-300">
                {build.core_blue} Blue ({bluePct}%)
              </span>
              <span className="text-amber-300">
                {build.core_yellow} Yellow ({yellowPct}%)
              </span>
            </div>
          </div>

          {/* 6-Stat Tactical Matrix */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/[0.07]">
            {summaryStats.map((s) => (
              <div
                key={s.label}
                className="px-2.5 py-1.5 rounded bg-[#0C0F17] border border-white/[0.07]"
              >
                <div className="text-[9.5px] text-slate-400">{s.label}</div>
                <div className={`text-xs font-mono font-semibold tabular-nums ${s.tone}`}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WEAPONS (Primary, Secondary, Sidearm) */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-[var(--accent-color)]" />
            <h2 className="text-xs font-semibold text-white">
              Weapons Loadout (Primary · Secondary · Sidearm)
            </h2>
          </div>

          <div className="space-y-1.5">
            {analysis.weapons.map((w) => {
              const entryKey = `weapon-${w.slotLabel}`;
              const isSelected = activeInspected?.key === entryKey;
              const isPinned = pinnedEntry?.key === entryKey;
              const inspectPayload: InspectedEntry | null =
                !w.empty && w.catalogItem
                  ? {
                      key: entryKey,
                      slotLabel: w.slotLabel,
                      equippedTalent: w.talentName,
                      item: w.catalogItem,
                    }
                  : null;

              return (
                <article
                  key={w.slotLabel}
                  onMouseEnter={() => inspectPayload && handleHoverInspect(inspectPayload)}
                  onClick={() => inspectPayload && handleClickInspect(inspectPayload)}
                  className={`p-2.5 rounded bg-[#131722] border space-y-1.5 transition-colors ${
                    inspectPayload ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent-color)] bg-[#171C2A]'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Division2AutoIcon
                        name={w.empty ? w.weaponClass : w.name}
                        category={w.category}
                        slot={w.weaponClass}
                        rarity={w.rarity}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-400">
                          {w.slotLabel} · {w.weaponClass}
                        </div>
                        <div className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                          <span className="truncate">{w.name}</span>
                          {isPinned && (
                            <Pin className="w-3 h-3 text-[var(--accent-color)] shrink-0" />
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-slate-300 shrink-0">
                      {w.rarity}
                    </span>
                  </div>

                  {!w.empty && (
                    <div className="space-y-1 pt-1 border-t border-white/[0.06] text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums">
                        <span className="text-red-300">{w.coreAttribute}</span>
                        {w.minorAttributes.map((attr) => (
                          <span key={attr} className="text-slate-300">
                            · {attr}
                          </span>
                        ))}
                      </div>
                      {w.talentName && (
                        <div className="text-[10.5px] text-slate-200 leading-snug">
                          <span className="font-semibold text-[var(--accent-color)]">
                            Talent — {w.talentName}:{' '}
                          </span>
                          <span className="text-slate-300">
                            {w.talentDescription || 'Equipped weapon talent.'}
                          </span>
                        </div>
                      )}
                      {w.modItems.length > 0 && (
                        <div className="pt-1 flex flex-wrap items-center gap-1">
                          <span className="text-[9.5px] text-slate-400 font-medium mr-0.5">
                            Mods:
                          </span>
                          {w.modItems.map((m, mIdx) => {
                            const modKey = `${entryKey}-mod-${mIdx}`;
                            const modSelected = activeInspected?.key === modKey;
                            const modPayload: InspectedEntry = {
                              key: modKey,
                              slotLabel: `${w.slotLabel} Mod`,
                              item: m.catalogItem,
                            };
                            return (
                              <button
                                key={modKey}
                                type="button"
                                onMouseEnter={(e) => {
                                  e.stopPropagation();
                                  handleHoverInspect(modPayload);
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleClickInspect(modPayload);
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9.5px] border transition-colors text-left ${
                                  modSelected
                                    ? 'border-[var(--accent-color)] bg-[var(--accent-color)]/16 text-white'
                                    : 'border-white/10 bg-black/30 text-slate-300 hover:text-white hover:border-white/25'
                                }`}
                              >
                                {m.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ARMOR (Mask, Backpack, Chest, Gloves, Holster, Kneepads) */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-sky-400" />
            <h2 className="text-xs font-semibold text-white">
              Armor Slots (Mask · Backpack · Chest · Gloves · Holster · Kneepads)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {analysis.armor.map((piece) => {
              const cs = coreStyle(piece.coreColor);
              const entryKey = `armor-${piece.slotLabel}`;
              const isSelected = activeInspected?.key === entryKey;
              const isPinned = pinnedEntry?.key === entryKey;
              const inspectPayload: InspectedEntry | null =
                !piece.empty && piece.catalogItem
                  ? {
                      key: entryKey,
                      slotLabel: piece.slotLabel,
                      equippedTalent: piece.talentName,
                      item: piece.catalogItem,
                    }
                  : null;

              return (
                <article
                  key={piece.slotLabel}
                  onMouseEnter={() => inspectPayload && handleHoverInspect(inspectPayload)}
                  onClick={() => inspectPayload && handleClickInspect(inspectPayload)}
                  className={`p-2.5 rounded bg-[#131722] border space-y-1.5 transition-colors ${
                    inspectPayload ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent-color)] bg-[#171C2A]'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Division2AutoIcon
                      name={piece.empty ? piece.slotLabel : piece.name}
                      category={piece.empty ? 'named_gear' : piece.category}
                      slot={piece.slotLabel}
                      rarity={piece.rarity}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-[9.5px] text-slate-400">
                        <span>{piece.slotLabel}</span>
                        <span className="truncate">{piece.rarity}</span>
                      </div>
                      <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                        <span className="truncate">{piece.name}</span>
                        {isPinned && (
                          <Pin className="w-2.5 h-2.5 text-[var(--accent-color)] shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>

                  {!piece.empty && (
                    <div className="space-y-1 pt-1 border-t border-white/[0.06] text-[10px]">
                      <div
                        className={`px-1.5 py-0.5 rounded border font-mono tabular-nums ${cs.bg} ${cs.border} ${cs.text}`}
                      >
                        {piece.coreLabel}
                      </div>

                      {piece.minorAttributes.length > 0 && (
                        <div className="text-slate-300 font-mono tabular-nums leading-snug">
                          {piece.minorAttributes.join(' · ')}
                        </div>
                      )}

                      {piece.talentName && (
                        <div className="text-slate-200 leading-snug">
                          <span className="font-semibold text-[var(--accent-color)]">
                            {piece.talentName}
                          </span>
                          {piece.talentDescription && (
                            <span className="text-slate-400">
                              {' '}
                              — {piece.talentDescription.slice(0, 95)}
                              {piece.talentDescription.length > 95 ? '…' : ''}
                            </span>
                          )}
                        </div>
                      )}

                      {piece.equippedModItem && (
                        <button
                          type="button"
                          onMouseEnter={(e) => {
                            e.stopPropagation();
                            handleHoverInspect({
                              key: `${entryKey}-gmod`,
                              slotLabel: `${piece.slotLabel} Gear Mod`,
                              item: piece.equippedModItem!.catalogItem,
                            });
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClickInspect({
                              key: `${entryKey}-gmod`,
                              slotLabel: `${piece.slotLabel} Gear Mod`,
                              item: piece.equippedModItem!.catalogItem,
                            });
                          }}
                          className={`w-full text-left px-1.5 py-0.5 rounded border text-[9.5px] truncate transition-colors ${
                            activeInspected?.key === `${entryKey}-gmod`
                              ? 'border-[var(--accent-color)] bg-[var(--accent-color)]/16 text-white'
                              : 'border-white/10 bg-black/30 text-slate-300 hover:text-white hover:border-white/25'
                          }`}
                        >
                          <span className="text-slate-400">Mod: </span>
                          {piece.equippedModItem.label}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SPECIALIZATION & SKILLS */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <h2 className="text-xs font-semibold text-white">
              Specialization &amp; SHD Skills
            </h2>
          </div>

          <div className="p-2.5 rounded bg-[#131722] border border-white/10 flex items-start gap-2.5">
            <Division2AutoIcon
              name={analysis.specialization.name}
              category="specialization"
              size="md"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs font-semibold text-white">
                {analysis.specialization.name} Specialization
              </div>
              <div className="text-[10.5px] text-[var(--accent-color)] font-medium">
                {analysis.specialization.signaturePerk}
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                {analysis.specialization.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {analysis.skills.map((sk) => (
              <div
                key={sk.slotNumber}
                className="p-2.5 rounded bg-[#131722] border border-white/10 space-y-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Division2AutoIcon
                    name={sk.empty ? sk.familyName : sk.name}
                    category="skill"
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-[9.5px] text-slate-400">
                      Skill {sk.slotNumber} · {sk.familyName}
                    </div>
                    <div className="text-xs font-semibold text-white truncate">
                      {sk.name}
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-300 leading-snug">
                  {sk.description}
                </p>
                {sk.mods.length > 0 && (
                  <div className="pt-1 border-t border-white/[0.06] space-y-0.5">
                    {sk.mods.map((m) => (
                      <div
                        key={`${m.slot}-${m.name}`}
                        className="flex items-center justify-between gap-2 text-[9.5px]"
                      >
                        <span className="text-slate-400 truncate">
                          {m.slot}: {m.name}
                        </span>
                        <span className="font-mono tabular-nums text-amber-300 shrink-0">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ACTIVE BRAND SET & GEAR SET BONUSES */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <h2 className="text-xs font-semibold text-white">
                Active Brand &amp; Gear Set Bonuses
              </h2>
            </div>
            {analysis.hasNinjaBike && (
              <span className="text-[10px] font-medium text-[#FF9E57]">
                NinjaBike +1pc Active
              </span>
            )}
          </div>

          {analysis.activeGearSets.length === 0 && analysis.activeBrands.length === 0 ? (
            <div className="p-2.5 rounded bg-[#131722] border border-white/10 text-[11px] text-slate-400">
              Assign Brand Set or Gear Set armor pieces in the Build Editor to calculate active 1pc/2pc/3pc/4pc bonuses.
            </div>
          ) : (
            <div className="space-y-2">
              {[...analysis.activeGearSets, ...analysis.activeBrands].map((setBonus) => (
                <div
                  key={`${setBonus.type}-${setBonus.name}`}
                  className="p-2.5 rounded bg-[#131722] border border-white/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Division2AutoIcon
                        name={setBonus.name}
                        category={setBonus.type === 'gear_set' ? 'gear_set' : 'brand'}
                        size="sm"
                      />
                      <span className="text-xs font-semibold text-white truncate">
                        {setBonus.name}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono tabular-nums shrink-0 ${
                        setBonus.type === 'gear_set'
                          ? 'text-emerald-300'
                          : 'text-[var(--accent-color)]'
                      }`}
                    >
                      {setBonus.effectiveCount}pc active
                      {setBonus.viaNinjaBike ? ` (${setBonus.equippedCount}+1 NB)` : ''}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-white/[0.06]">
                    {setBonus.tiers.map((tier) => (
                      <div
                        key={tier.tierLabel}
                        className={`flex items-start gap-2 text-[10.5px] leading-snug ${
                          tier.unlocked ? 'text-slate-100' : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`font-mono shrink-0 w-7 ${
                            tier.unlocked
                              ? setBonus.type === 'gear_set'
                                ? 'text-emerald-400 font-semibold'
                                : 'text-[var(--accent-color)] font-semibold'
                              : 'text-slate-600'
                          }`}
                        >
                          {tier.tierLabel}
                        </span>
                        <span className="flex-1">{tier.effect}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* TALENT SYNERGY SUMMARY & PLAYSTYLE NOTES */}
        <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-color)]" />
            <h2 className="text-xs font-semibold text-white">
              Talent Synergy Summary
            </h2>
          </div>

          <p className="text-[11px] text-slate-200 leading-snug">
            {analysis.synergyHeadline}
          </p>

          {analysis.talentSynergies.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-white/[0.07]">
              {analysis.talentSynergies.map((syn, idx) => (
                <div key={`${syn.talentName}-${idx}`} className="text-[10.5px] leading-snug">
                  <span className="font-semibold text-[var(--accent-color)]">
                    {syn.talentName}
                  </span>
                  <span className="text-slate-500 mx-1">·</span>
                  <span className="text-slate-400">{syn.source}</span>
                  <p className="text-slate-300 mt-0.5">{syn.summary}</p>
                </div>
              ))}
            </div>
          )}

          {build.notes && (
            <div className="pt-1.5 border-t border-white/[0.07] text-[10.5px] text-slate-300 leading-snug">
              <span className="text-slate-400 font-medium">Agent Notes: </span>
              {build.notes}
            </div>
          )}
        </section>
      </div>

      {/* Live Docked Item Inspector Drawer (Hover or Click any Weapon, Armor Piece, or Mod) */}
      {activeInspected && inspectedBlueprint && (
        <section
          aria-label={`Inspecting ${activeInspected.item.name}`}
          className="shrink-0 max-h-[45%] border-t border-[var(--accent-color)]/45 bg-[#0A0D14] flex flex-col overflow-hidden"
        >
          {/* Inspector Header */}
          <div className="px-3.5 py-2 border-b border-white/10 bg-[#0E131E] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Division2AutoIcon
                name={activeInspected.item.name}
                itemId={activeInspected.item.id}
                category={activeInspected.item.category}
                slot={activeInspected.item.subtype}
                rarity={activeInspected.item.rarity}
                modColor={activeInspected.item.modColor}
                remoteUrl={activeInspected.item.iconUrl}
                size="sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white truncate">
                    {activeInspected.item.name}
                  </span>
                  {pinnedEntry?.key === activeInspected.key && (
                    <span className="text-[9px] font-mono uppercase text-[var(--accent-color)] shrink-0">
                      Pinned
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {activeInspected.slotLabel} · {activeInspected.item.rarity} ·{' '}
                  {activeInspected.item.subtype}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onInspectSideDetail && (
                <button
                  type="button"
                  onClick={() => onInspectSideDetail(activeInspected.item)}
                  title="Open full side-by-side detail & compare panel"
                  className="px-2 py-1 rounded text-[10px] font-semibold bg-white/[0.08] hover:bg-[var(--accent-color)] hover:text-[#0F1117] text-slate-200 flex items-center gap-1 transition-colors"
                >
                  <PanelRightOpen className="w-3 h-3" />
                  <span>Full View</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPinnedEntry(null);
                  setHoveredEntry(null);
                }}
                aria-label="Close item inspector"
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Inspector Details: Stat Graph, Core %, Talents, Rollable Attributes */}
          <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3 space-y-3">
            {/* Stat Graph */}
            {inspectedBlueprint.statBars.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <BarChart3 className="w-3 h-3 text-[var(--accent-color)]" />
                    <span>Stat Graph</span>
                  </span>
                  <span className="text-[9.5px] font-mono text-slate-400">
                    {inspectedBlueprint.coreSummary}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {inspectedBlueprint.statBars.map((bar) => (
                    <div key={bar.key} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-300">{bar.label}</span>
                        <span className="font-mono font-semibold tabular-nums text-white">
                          {bar.value}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${BAR_FILL_CLASSES[bar.color]}`}
                          style={{ width: `${Math.max(4, Math.min(100, bar.percent))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Core Color Percentages */}
            {inspectedBlueprint.showRecommendedBuild && (() => {
              const rec = inspectedBlueprint.recommendedBuild;
              const recTotal = Math.max(1, rec.coreRed + rec.coreBlue + rec.coreYellow);
              const recRedPct = Math.round((rec.coreRed / recTotal) * 100);
              const recBluePct = Math.round((rec.coreBlue / recTotal) * 100);
              const recYellowPct = Math.max(0, 100 - recRedPct - recBluePct);
              return (
                <div className="p-2 rounded bg-[#121622] border border-white/[0.08] space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-slate-200">
                      Optimal Core Color %
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {rec.specialization}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/50 overflow-hidden flex">
                    {rec.coreRed > 0 && (
                      <div style={{ width: `${recRedPct}%` }} className="bg-red-500 h-full" />
                    )}
                    {rec.coreBlue > 0 && (
                      <div style={{ width: `${recBluePct}%` }} className="bg-sky-500 h-full" />
                    )}
                    {rec.coreYellow > 0 && (
                      <div style={{ width: `${recYellowPct}%` }} className="bg-amber-400 h-full" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums">
                    <span className="text-red-300">{recRedPct}% Red ({rec.coreRed})</span>
                    <span className="text-sky-300">{recBluePct}% Blue ({rec.coreBlue})</span>
                    <span className="text-amber-300">{recYellowPct}% Yellow ({rec.coreYellow})</span>
                  </div>
                </div>
              );
            })()}

            {/* Rollable Attributes */}
            {inspectedBlueprint.rollableAttributes.length > 0 && (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-white">
                  <Sliders className="w-3 h-3 text-sky-400" />
                  <span>Rollable Attributes</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {inspectedBlueprint.rollableAttributes.map((attr, idx) => (
                    <div
                      key={`${attr.group}-${attr.name}-${idx}`}
                      className="px-2 py-1 rounded bg-[#121622] border border-white/[0.07] flex items-center justify-between gap-2 text-[10px]"
                    >
                      <span className="text-slate-300 truncate">
                        <span className="text-slate-500 mr-1">{attr.group}:</span>
                        {attr.name}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums shrink-0 ${
                          ATTR_COLOR_TEXT[attr.color]
                        }`}
                      >
                        {attr.maxRoll}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Equipped / Available Talents */}
            {inspectedBlueprint.availableTalents.length > 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[var(--accent-color)]" />
                    <span>
                      {activeInspected.equippedTalent
                        ? `Equipped: ${activeInspected.equippedTalent}`
                        : 'Available Talents'}
                    </span>
                  </span>
                  {inspectedBlueprint.availableTalents.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllInspectorTalents((v) => !v)}
                      className="text-[9.5px] text-[var(--accent-color)] hover:underline"
                    >
                      {showAllInspectorTalents
                        ? 'Show Fewer'
                        : `+${inspectedBlueprint.availableTalents.length - 3} More`}
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {(showAllInspectorTalents
                    ? inspectedBlueprint.availableTalents
                    : inspectedBlueprint.availableTalents.slice(0, 3)
                  ).map((tal) => {
                    const isEquippedMatch =
                      activeInspected.equippedTalent &&
                      (tal.name.toLowerCase() ===
                        activeInspected.equippedTalent.toLowerCase() ||
                        tal.perfectLabel?.toLowerCase() ===
                          activeInspected.equippedTalent.toLowerCase());
                    return (
                      <div
                        key={tal.name}
                        className={`px-2 py-1.5 rounded border text-[10px] leading-snug ${
                          isEquippedMatch
                            ? 'bg-[var(--accent-color)]/12 border-[var(--accent-color)]/45'
                            : 'bg-[#121622] border-white/[0.07]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white flex items-center gap-1">
                            {tal.locked && <Lock className="w-2.5 h-2.5 text-amber-300 shrink-0" />}
                            <span>{tal.name}</span>
                            {isEquippedMatch && (
                              <span className="text-[9px] font-mono text-[var(--accent-color)] ml-1">
                                EQUIPPED
                              </span>
                            )}
                          </span>
                          {tal.slotLabel && (
                            <span className="text-[9px] text-slate-400 shrink-0">
                              {tal.slotLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 mt-0.5">{tal.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </aside>
  );
}
