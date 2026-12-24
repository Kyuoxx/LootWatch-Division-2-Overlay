import { useMemo, useState } from 'react';
import {
  X,
  Search,
  GitCompareArrows,
  Layers,
  BarChart3,
  Sparkles,
  Sliders,
  Lock,
  Plus,
  Check,
  ArrowLeftRight,
  ChevronDown,
} from 'lucide-react';
import { FULL_DIVISION2_CATALOG } from '../data';
import {
  getItemDetailBlueprint,
  getWeaponClassKey,
  isArmorItem,
  isWeaponItem,
  type RollableAttributeEntry,
} from '../data/itemDetailEnricher';
import { computeStatDelta } from './ItemDetailSidePanel';
import { Division2AutoIcon } from './Division2AutoIcon';
import { startWindowDragging } from '../lib/tauriOverlay';
import type { DivisionCatalogItem } from '../types/lootwatch';

interface ItemCompareSidePanelProps {
  baseItem: DivisionCatalogItem;
  compareItem: DivisionCatalogItem | null;
  overlapStats: boolean;
  wishlistedNames: Set<string>;
  fullViewport?: boolean;
  onSelectCompareItem: (item: DivisionCatalogItem | null) => void;
  onToggleOverlapStats: () => void;
  onAddToWishlist: (item: DivisionCatalogItem) => void;
  onClose: () => void;
  widthPx?: number;
}

const ATTR_COLOR_TEXT: Record<RollableAttributeEntry['color'], string> = {
  red: 'text-red-300',
  blue: 'text-sky-300',
  yellow: 'text-amber-300',
  neutral: 'text-slate-200',
};

function getRarityNameClass(item: DivisionCatalogItem): string {
  switch (item.rarity) {
    case 'Exotic':
      return 'text-[#FF8C3A]';
    case 'Gear Set':
      return 'text-emerald-300';
    case 'Named':
      return 'text-amber-200';
    default:
      return 'text-slate-100';
  }
}

export function ItemCompareSidePanel({
  baseItem,
  compareItem,
  overlapStats,
  wishlistedNames,
  fullViewport = false,
  onSelectCompareItem,
  onToggleOverlapStats,
  onAddToWishlist,
  onClose,
  widthPx,
}: ItemCompareSidePanelProps) {
  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<'all' | 'same' | 'exotic' | 'named'>('all');
  const [showAllTalents, setShowAllTalents] = useState(false);

  const isWeaponComparison = isWeaponItem(baseItem);
  const baseWeaponClass = isWeaponComparison ? getWeaponClassKey(baseItem) : null;
  const baseSlot = (baseItem.slot ?? baseItem.subtype).toLowerCase();

  // Pre-filter catalog strictly to matching domain (Weapons vs. Weapons, or Armor vs. Armor)
  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FULL_DIVISION2_CATALOG.filter((item) => {
      if (item.id === baseItem.id) return false;
      if (isWeaponComparison) {
        if (!isWeaponItem(item)) return false;
        if (quickFilter === 'same' && getWeaponClassKey(item) !== baseWeaponClass) {
          return false;
        }
      } else {
        if (!isArmorItem(item)) return false;
        if (quickFilter === 'same') {
          const itemSlot = (item.slot ?? item.subtype).toLowerCase();
          if (!itemSlot.includes(baseSlot) && !baseSlot.includes(itemSlot)) {
            return false;
          }
        }
      }

      if (quickFilter === 'exotic' && item.rarity !== 'Exotic') return false;
      if (quickFilter === 'named' && item.rarity !== 'Named') return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtype.toLowerCase().includes(q) ||
        (item.talentName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [baseItem.id, baseSlot, baseWeaponClass, isWeaponComparison, query, quickFilter]);

  const baseBlueprint = useMemo(() => getItemDetailBlueprint(baseItem), [baseItem]);
  const compareBlueprint = useMemo(
    () => (compareItem ? getItemDetailBlueprint(compareItem) : null),
    [compareItem]
  );

  const compareSaved = compareItem
    ? wishlistedNames.has(compareItem.name.toLowerCase())
    : false;

  const visibleTalents = compareBlueprint
    ? showAllTalents
      ? compareBlueprint.availableTalents
      : compareBlueprint.availableTalents.slice(0, 5)
    : [];

  return (
    <aside
      aria-label={`Compare ${isWeaponComparison ? 'Weapons' : 'Armor'}`}
      className={`${
        fullViewport
          ? 'w-screen h-screen rounded-[8px] border border-[#00E5FF]/50 box-border'
          : `${widthPx ? 'shrink-0' : 'flex-1'} h-full border-l border-[#00E5FF]/25`
      } min-w-0 bg-[#0B0F17]/95 flex flex-col overflow-hidden animate-slide-in-right`}
      style={!fullViewport && widthPx ? { width: `${widthPx}px` } : undefined}
    >
      {/* Compare Pane Header */}
      <div
        data-tauri-drag-region={fullViewport ? '' : undefined}
        onMouseDown={(e) => {
          if (!fullViewport) return;
          if ((e.target as HTMLElement).closest('button')) return;
          void startWindowDragging();
        }}
        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 shrink-0 bg-[#080B11]/90 select-none ${
          fullViewport ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GitCompareArrows
            className="w-3.5 h-3.5 text-[#00E5FF] shrink-0"
            aria-hidden="true"
          />
          <span
            className="text-xs font-bold tracking-wider uppercase text-[#00E5FF] truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Compare {isWeaponComparison ? 'Weapons' : 'Armor'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {compareItem && (
            <button
              type="button"
              onClick={() => {
                onSelectCompareItem(null);
                setShowAllTalents(false);
              }}
              className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-white/[0.08] text-slate-200 hover:bg-white/[0.15] whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Change</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison pane"
            title="Close Compare Pane"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode A: Pre-filtered Comparison Search Picker */}
      {!compareItem || !compareBlueprint ? (
        <div className="flex-1 min-h-0 flex flex-col p-3.5 space-y-2.5 overflow-hidden">
          <div className="text-[11px] text-slate-300 leading-snug">
            Select a second{' '}
            <span className="text-white font-semibold">
              {isWeaponComparison ? 'Weapon' : 'Armor piece'}
            </span>{' '}
            to compare against{' '}
            <span className="text-[#FF8C3A] font-semibold">{baseItem.name}</span>.
          </div>

          {/* Quick Search Input */}
          <div className="relative shrink-0">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isWeaponComparison
                  ? 'Search weapons (e.g. Eagle Bearer, FAMAS, Ouroboros)...'
                  : "Search armor (e.g. Coyote's Mask, Fox's Prayer, Striker)..."
              }
              className="w-full pl-8 pr-8 py-2 text-xs text-white placeholder:text-slate-500 bg-[#141720] border border-[#00E5FF]/35 rounded focus:outline-none focus:border-[#00E5FF]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear compare search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Scope Chips */}
          <div className="flex flex-wrap items-center gap-1 shrink-0">
            {(
              [
                { id: 'all', label: isWeaponComparison ? 'All Weapons' : 'All Armor' },
                {
                  id: 'same',
                  label: isWeaponComparison
                    ? `Same Class (${baseWeaponClass})`
                    : 'Same Slot',
                },
                { id: 'exotic', label: 'Exotics' },
                { id: 'named', label: 'Named' },
              ] as const
            ).map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuickFilter(chip.id)}
                  className={`px-2 py-1 text-[10px] font-medium rounded border whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#00E5FF]/18 text-[#00E5FF] border-[#00E5FF]/60 font-semibold'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
            {candidates.length} comparable {isWeaponComparison ? 'weapons' : 'armor pieces'}
          </div>

          {/* Clean Scrollable Picker List (Icon + Exact Item Name Only) */}
          <div className="flex-1 min-h-0 overflow-y-auto hud-scroll space-y-1 pr-0.5">
            {candidates.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No matching {isWeaponComparison ? 'weapons' : 'armor pieces'} found.
              </div>
            ) : (
              candidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => {
                    onSelectCompareItem(cand);
                    setShowAllTalents(false);
                  }}
                  className="w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded bg-[#13161F] border border-white/[0.08] hover:border-[#00E5FF]/55 hover:bg-[#161C29] transition-colors"
                >
                  <Division2AutoIcon
                    name={cand.name}
                    itemId={cand.id}
                    category={cand.category}
                    slot={cand.subtype}
                    rarity={cand.rarity}
                    modColor={cand.modColor}
                    remoteUrl={cand.iconUrl}
                    size="sm"
                  />
                  <span
                    className={`text-[12px] font-semibold truncate ${getRarityNameClass(
                      cand
                    )}`}
                  >
                    {cand.name}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Mode B: Full Side-by-Side Comparison View with Deltas & Overlap Toggle */
        <>
          <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3.5 space-y-3.5">
            {/* Item B Header */}
            <section className="flex items-start gap-3">
              <Division2AutoIcon
                name={compareItem.name}
                itemId={compareItem.id}
                category={compareItem.category}
                slot={compareItem.subtype}
                rarity={compareItem.rarity}
                modColor={compareItem.modColor}
                remoteUrl={compareItem.iconUrl}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-[15.5px] font-bold text-white leading-tight">
                  {compareItem.name}
                </h2>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] mt-1">
                  <span className={`font-semibold ${getRarityNameClass(compareItem)}`}>
                    {compareItem.rarity}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-300">{compareItem.subtype}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Deltas shown relative to{' '}
                  <span className="text-[#FF8C3A] font-semibold">{baseItem.name}</span>
                </div>
              </div>
            </section>

            {/* Stat Comparison Graph with Green/Red Delta Badges + Overlap Stats Toggle */}
            <section className="p-3 rounded bg-[#131722] border border-[#00E5FF]/30 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white min-w-0">
                  <BarChart3
                    className="w-3.5 h-3.5 text-[#00E5FF] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">Stat Comparison</span>
                </div>

                <button
                  type="button"
                  onClick={onToggleOverlapStats}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap border transition-colors shrink-0 ${
                    overlapStats
                      ? 'bg-[#00E5FF] text-[#080B11] border-[#00E5FF]'
                      : 'bg-white/[0.06] text-slate-200 border-white/15 hover:border-[#00E5FF]/60 hover:text-[#00E5FF]'
                  }`}
                >
                  <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Overlap Stats</span>
                </button>
              </div>

              {/* Explicit High-Contrast Legend in Overlap Mode */}
              {overlapStats && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-black/45 border border-white/10 text-[10px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2.5 h-2 rounded-xs bg-[#FF6B00] shrink-0" />
                    <span className="text-[#FF8C3A] font-semibold truncate">
                      {baseItem.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2.5 h-2 rounded-xs bg-[#00E5FF] shrink-0" />
                    <span className="text-[#00E5FF] font-semibold truncate">
                      {compareItem.name}
                    </span>
                  </div>
                </div>
              )}

              {/* Quick At-a-Glance Verdict Tally */}
              {(() => {
                let bWins = 0;
                let aWins = 0;
                let ties = 0;
                for (const barB of compareBlueprint.statBars) {
                  const barA = baseBlueprint.statBars.find((b) => b.key === barB.key);
                  const d = barA ? computeStatDelta(barA, barB) : null;
                  if (!d) continue;
                  if (d.tone === 'better') bWins++;
                  else if (d.tone === 'worse') aWins++;
                  else ties++;
                }
                return (
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums">
                    <div className="px-2 py-1 rounded bg-[#FF6B00]/12 border border-[#FF6B00]/35 text-[#FF8C3A] text-center truncate">
                      <span className="font-bold">{aWins}</span> Base
                    </div>
                    <div className="px-2 py-1 rounded bg-white/[0.04] border border-white/10 text-slate-400 text-center truncate">
                      <span className="font-bold">{ties}</span> Tied
                    </div>
                    <div className="px-2 py-1 rounded bg-[#00E5FF]/12 border border-[#00E5FF]/35 text-[#00E5FF] text-center truncate">
                      <span className="font-bold">{bWins}</span> Compare
                    </div>
                  </div>
                );
              })()}

              {/* Clean Column Headers */}
              <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 px-1 pb-1 border-b border-white/[0.08] text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                <span>Stat</span>
                <span className="text-[#FF8C3A] text-right">Base</span>
                <span className="text-[#00E5FF] text-right">New</span>
                <span className="text-right w-14">Diff</span>
              </div>

              <div className="space-y-2">
                {compareBlueprint.statBars
                  .filter((barB) => {
                    if (isWeaponComparison) return true;
                    const cleaned = barB.value.trim().toLowerCase();
                    return !/^0(\.0+)?\s*(%|k|m|s|rds?|rpm)?(\s*\(.*\))?$/.test(cleaned);
                  })
                  .map((barB) => {
                  const barA = baseBlueprint.statBars.find((b) => b.key === barB.key);
                  const delta = barA ? computeStatDelta(barA, barB) : null;

                  return (
                    <div key={barB.key} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="text-slate-300 truncate">{barB.label}</span>
                        <div className="flex items-center gap-1.5 shrink-0 font-mono tabular-nums">
                          <span className="font-semibold text-[#00E5FF]">
                            {barB.value}
                          </span>
                          {delta && (
                            <span
                              className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded leading-none ${
                                delta.tone === 'better'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : delta.tone === 'worse'
                                    ? 'bg-red-500/20 text-red-300'
                                    : 'bg-white/[0.07] text-slate-400'
                              }`}
                            >
                              {delta.text}
                            </span>
                          )}
                        </div>
                      </div>

                      {overlapStats && barA ? (
                        <div className="relative h-2.5 w-full rounded-xs bg-white/[0.08] overflow-hidden">
                          {/* Item A (#FF6B00 SHD Orange) */}
                          <div
                            className="absolute inset-y-0 left-0 bg-[#FF6B00]/90 transition-all duration-200"
                            style={{ width: `${barA.percent}%` }}
                          />
                          {/* Item B (#00E5FF Cyan) overlaid directly */}
                          <div
                            className="absolute inset-y-[2px] left-0 bg-[#00E5FF]/85 border-r-2 border-white transition-all duration-200"
                            style={{ width: `${barB.percent}%` }}
                          />
                        </div>
                      ) : (
                        <div className="h-1.5 w-full rounded-xs bg-white/[0.08] overflow-hidden">
                          <div
                            className="h-full rounded-xs bg-[#00E5FF] transition-all duration-200"
                            style={{ width: `${barB.percent}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Item B Available Talents */}
            <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Sparkles
                    className="w-3.5 h-3.5 text-[#00E5FF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Available Talents</span>
                </div>
                {compareBlueprint.availableTalents.length > 0 && (
                  <span className="font-mono text-[10px] tabular-nums text-slate-400">
                    {compareBlueprint.availableTalents.length}
                  </span>
                )}
              </div>

              {compareBlueprint.availableTalentsNote && (
                <p className="text-[10.5px] text-slate-400 leading-snug">
                  {compareBlueprint.availableTalentsNote}
                </p>
              )}

              {visibleTalents.length > 0 && (
                <div className="divide-y divide-white/[0.07] rounded bg-black/25 border border-white/[0.07]">
                  {visibleTalents.map((talent, idx) => (
                    <div key={`${talent.name}-${idx}`} className="p-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {talent.locked && (
                            <Lock
                              className="w-3 h-3 text-[#00E5FF] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[11.5px] font-semibold truncate ${
                              talent.locked ? 'text-[#00E5FF]' : 'text-sky-300'
                            }`}
                          >
                            {talent.name}
                          </span>
                        </div>
                        {talent.slotLabel && (
                          <span className="text-[9.5px] text-slate-400 shrink-0">
                            {talent.slotLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-slate-200 leading-relaxed">
                        {talent.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {compareBlueprint.availableTalents.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllTalents((prev) => !prev)}
                  className="w-full flex items-center justify-center gap-1 py-1.5 rounded bg-white/[0.05] hover:bg-white/[0.1] text-[10.5px] font-medium text-slate-200 transition-colors"
                >
                  <span>
                    {showAllTalents
                      ? 'Show Fewer Talents'
                      : `Show All ${compareBlueprint.availableTalents.length} Talents`}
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

            {/* Item B Rollable Attributes */}
            {compareBlueprint.rollableAttributes.length > 0 && (
              <section className="p-3 rounded bg-[#131722] border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Sliders
                      className="w-3.5 h-3.5 text-amber-300 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Rollable Attributes</span>
                  </div>
                  <span className="font-mono text-[9.5px] text-slate-400">
                    Max Lv.40
                  </span>
                </div>

                <div className="divide-y divide-white/[0.06] rounded bg-black/25 border border-white/[0.07]">
                  {compareBlueprint.rollableAttributes.map((attr, idx) => (
                    <div
                      key={`${attr.group}-${attr.name}-${idx}`}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[10.5px]"
                    >
                      <div className="min-w-0 flex items-center gap-1.5">
                        <span className="text-[9.5px] font-mono text-slate-500 shrink-0 w-[62px]">
                          {attr.group}
                        </span>
                        <span
                          className={`truncate ${
                            attr.native ? 'text-white font-semibold' : 'text-slate-300'
                          }`}
                        >
                          {attr.name}
                        </span>
                      </div>
                      <span
                        className={`font-mono tabular-nums font-semibold shrink-0 ${
                          ATTR_COLOR_TEXT[attr.color]
                        }`}
                      >
                        {attr.maxRoll}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Bottom Wishlist Action for Item B */}
          <div className="px-3.5 py-2.5 border-t border-white/10 bg-[#080B11]/90 shrink-0">
            <button
              type="button"
              onClick={() => onAddToWishlist(compareItem)}
              disabled={compareSaved}
              className={`w-full py-2 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                compareSaved
                  ? 'bg-emerald-500/18 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : 'bg-[#00E5FF] text-[#080B11] hover:brightness-110'
              }`}
            >
              {compareSaved ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Saved in Cloud Wishlist</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Add {compareItem.name} to Wishlist</span>
                </>
              )}
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
