import { useState } from 'react';
import {
  RefreshCw,
  Plus,
  Check,
  Package,
  Store,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { SecretVendorsBanner } from './SecretVendorsBanner';
import type {
  CatalogCategory,
  FeedSyncStatus,
  ProtoTrackCache,
  ProtoTrackMission,
  VendorEntry,
  VendorItem,
} from '../types/lootwatch';

interface HappeningNowTabProps {
  missions: ProtoTrackMission[];
  caches: ProtoTrackCache[];
  vendors: VendorEntry[];
  vendorUsedFallback: boolean;
  vendorsUpdatedAt?: string;
  protoStatus: FeedSyncStatus;
  wishlistedNames: Set<string>;
  selectedDetailId?: string | null;
  isRefreshing: boolean;
  compact: boolean;
  isOverlayVisible?: boolean;
  onRefreshLive: () => void;
  onTrackMission: (mission: ProtoTrackMission) => void;
  onSelectMissionDetail?: (mission: ProtoTrackMission) => void;
  onSelectCacheDetail?: (cache: ProtoTrackCache) => void;
}

function formatCleanLastSeen(raw?: string, fallback?: string): string {
  const value = (raw || '').replace(/\s+/g, ' ').trim();
  if (value && !/^appearances/i.test(value)) {
    return value.replace(/^last\s*seen\s*:?\s*/i, '').trim() || (fallback ?? 'Current Rotation');
  }
  const match = value.match(/last\s*seen\s*:?\s*(.+)$/i);
  if (match?.[1]) {
    return match[1].trim();
  }
  return fallback ?? 'Current Rotation';
}

function inferVendorItemIconCategory(item: VendorItem): CatalogCategory {
  if (item.rarity === 'Exotic') return 'exotic';
  if (item.rarity === 'Gear Set') return 'gear_set';
  if (item.rarity === 'Mod') return 'gear_mod';
  if (item.slot.toLowerCase().includes('cache')) return 'cache';
  if (item.slot.toLowerCase().includes('weapon')) return 'weapon';
  if (item.rarity === 'Named') return 'named_gear';
  return 'brand';
}

function getVendorRarityTextClass(rarity: VendorItem['rarity']): string {
  switch (rarity) {
    case 'Exotic':
      return 'text-orange-300';
    case 'Named':
      return 'text-amber-300';
    case 'Gear Set':
      return 'text-emerald-300';
    case 'Mod':
      return 'text-sky-200';
    default:
      return 'text-white';
  }
}

export function HappeningNowTab({
  missions,
  caches,
  vendors,
  vendorUsedFallback,
  vendorsUpdatedAt,
  protoStatus,
  wishlistedNames,
  selectedDetailId = null,
  isRefreshing,
  compact,
  isOverlayVisible = true,
  onRefreshLive,
  onTrackMission,
  onSelectMissionDetail,
  onSelectCacheDetail,
}: HappeningNowTabProps) {
  const pad = compact ? 'p-2' : 'p-2.5';
  const [expandedVendorIds, setExpandedVendorIds] = useState<Set<string>>(
    () => new Set(['td2_vendor_white_house', 'td2_vendor_countdown', 'td2_vendor_clan'])
  );

  const toggleVendorExpanded = (vendorId: string) => {
    setExpandedVendorIds((prev) => {
      const next = new Set(prev);
      if (next.has(vendorId)) next.delete(vendorId);
      else next.add(vendorId);
      return next;
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Cassie Mendoza & Danny Weaver Secret Vendor Tracker (Top of Happening Now) */}
      <SecretVendorsBanner
        vendors={vendors}
        vendorUsedFallback={vendorUsedFallback}
        compact={compact}
        isOverlayVisible={isOverlayVisible}
      />

      {/* All 5 Daily Escalation Missions */}
      <section aria-label="Escalation Targeted Loot Missions">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-semibold text-white">
                Escalation Targeted Loot
              </h2>
              <span className="text-[10px] font-mono tabular-nums text-indigo-300/80">
                · {missions.length} Missions
              </span>
            </div>
            <div className="text-[10px] text-indigo-300/90 truncate">
              <span className={protoStatus.live ? 'text-emerald-300/95' : 'text-amber-300'}>
                {protoStatus.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefreshLive}
            disabled={isRefreshing}
            aria-label="Refresh ProtoTrack feeds"
            className="flex items-center gap-1 px-2 py-1 rounded bg-indigo-950/50 border border-indigo-500/35 text-[10px] font-medium text-indigo-200 hover:text-white shrink-0 whitespace-nowrap"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {missions.length === 0 ? (
          <div className="p-3 rounded bg-[#141724] border border-amber-500/30 space-y-1.5 text-[11px]">
            <div className="font-semibold text-amber-300">
              {isRefreshing
                ? 'Fetching live Escalation missions from prototrack.gg…'
                : 'No live Escalation missions parsed yet'}
            </div>
            <p className="text-[10.5px] text-slate-300 leading-snug">
              {protoStatus.detail}
            </p>
            <p className="text-[10px] text-slate-400">
              Inspect the raw HTML response in Settings → Diagnostics / Dev, or retry sync.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {missions.map((mission) => {
              const tracked = wishlistedNames.has(mission.targetLoot.toLowerCase());
              const isSelected = selectedDetailId === mission.id;
              const lastSeenText = formatCleanLastSeen(
                mission.lastSeen || mission.rewardNote,
                'Current Rotation'
              );
              return (
                <article
                  key={mission.id}
                  role={onSelectMissionDetail ? 'button' : undefined}
                  tabIndex={onSelectMissionDetail ? 0 : undefined}
                  onClick={() => onSelectMissionDetail?.(mission)}
                  onKeyDown={(e) => {
                    if (!onSelectMissionDetail) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMissionDetail(mission);
                    }
                  }}
                  title="Click to inspect Targeted Loot details & recommended build"
                  className={`${pad} rounded bg-gradient-to-r from-[#181730] to-[#12192B] border flex items-center justify-between gap-2 transition-colors ${
                    onSelectMissionDetail ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent-color)] ring-1 ring-[var(--accent-color)]/45 bg-white/[0.06]'
                      : 'border-indigo-500/30 hover:border-indigo-400/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Division2AutoIcon
                      name={mission.targetLoot}
                      category={mission.targetCategory}
                      modColor={mission.modColor}
                      remoteUrl={mission.iconUrl}
                      size={compact ? 'sm' : 'md'}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-white truncate">
                        {mission.targetLoot}
                      </div>
                      <div className="text-[11px] text-indigo-200/90 truncate">
                        {mission.missionName}
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-slate-400">{mission.faction}</span>
                      </div>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-400/25 text-[9.5px] font-mono text-purple-200 whitespace-nowrap">
                          <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                          <span>Last Seen:</span>
                          <span className="text-white font-semibold">{lastSeenText}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTrackMission(mission);
                    }}
                    disabled={tracked}
                    className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap transition-colors ${
                      tracked
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-white/10 text-white hover:bg-[var(--accent-color)] hover:text-[#0F1117]'
                    }`}
                  >
                    {tracked ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Tracked</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        <span>Wishlist</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Escalation Requisition Vendor Caches & Schematics (Live from ProtoTrack.gg) */}
      <section aria-label="Escalation Requisition Caches">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
            <h2 className="text-xs font-semibold text-slate-200">
              Escalation Requisition Caches
            </h2>
          </div>
          <span className="text-[10px] font-mono tabular-nums text-purple-300/80">
            {caches.length} Active
          </span>
        </div>

        {caches.length === 0 ? (
          <div className="p-2.5 rounded bg-[#141724] border border-white/10 text-[10.5px] text-slate-400">
            {isRefreshing
              ? 'Loading live Escalation vendor & schematic caches…'
              : 'Waiting for live Escalation caches from prototrack.gg.'}
          </div>
        ) : (
          <div className="space-y-1.5">
            {caches.map((cache) => {
              const isSelected = selectedDetailId === cache.id;
              const lastSeenText = formatCleanLastSeen(
                cache.lastSeen,
                `${cache.resetCycle} Rotation`
              );
              return (
                <div
                  key={cache.id}
                  role={onSelectCacheDetail ? 'button' : undefined}
                  tabIndex={onSelectCacheDetail ? 0 : undefined}
                  onClick={() => onSelectCacheDetail?.(cache)}
                  onKeyDown={(e) => {
                    if (!onSelectCacheDetail) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCacheDetail(cache);
                    }
                  }}
                  title="Click to inspect Escalation Cache contents & drop details"
                  className={`${pad} rounded bg-gradient-to-r from-[#1E142D] to-[#141726] border flex items-start gap-2.5 transition-colors ${
                    onSelectCacheDetail ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent-color)] ring-1 ring-[var(--accent-color)]/45 bg-white/[0.06]'
                      : 'border-purple-500/30 hover:border-purple-400/75'
                  }`}
                >
                  <Division2AutoIcon
                    name={cache.name}
                    category="cache"
                    remoteUrl={cache.iconUrl}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {cache.name}
                      </span>
                      <span className="font-mono text-[10px] text-amber-300 font-semibold shrink-0 tabular-nums">
                        {cache.cost}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {cache.contents}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-400/25 text-[9.5px] font-mono text-purple-200 whitespace-nowrap">
                        <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span>Last Seen:</span>
                        <span className="text-white font-semibold">{lastSeenText}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        {cache.vendor} · {cache.resetCycle}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Weekly Vendors (Live Tuesday 08:00 UTC Reset Inventory) */}
      <section aria-label="Weekly Vendors" className="space-y-2 pt-1">
        <div className="space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[var(--accent-color)]" aria-hidden="true" />
              <h2 className="text-xs font-semibold text-slate-200">
                Weekly Vendors
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono tabular-nums">
              <span
                className={
                  vendorUsedFallback ? 'text-amber-300/90' : 'text-emerald-300/95'
                }
              >
                {vendorUsedFallback ? 'Offline Catalog' : 'Live Reset'}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">{vendors.length} Vendors</span>
            </div>
          </div>
          {vendorsUpdatedAt && (
            <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400">
              <Clock className="w-2.5 h-2.5 text-[var(--accent-color)] shrink-0" aria-hidden="true" />
              <span>Vendors Updated:</span>
              <span className="text-slate-200 font-semibold truncate">
                {vendorsUpdatedAt}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          {vendors.map((vendor) => {
            const isExpanded = expandedVendorIds.has(vendor.id);
            const namedOrExoticCount = vendor.items.filter(
              (item) => item.rarity === 'Exotic' || item.rarity === 'Named'
            ).length;

            return (
              <div
                key={vendor.id}
                className="rounded bg-[#13161F] border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleVendorExpanded(vendor.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left px-3 py-2 bg-white/[0.025] hover:bg-white/[0.05] transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-semibold text-white truncate">
                        {vendor.vendorName}
                      </h3>
                      {namedOrExoticCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-400/30 text-[9px] font-mono font-semibold text-amber-300 shrink-0">
                          {namedOrExoticCount} Named
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {vendor.location} · {vendor.currency}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
                    <span className="font-mono text-[10px] tabular-nums">
                      {vendor.items.length}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-white/[0.08] divide-y divide-white/[0.06]">
                    {vendor.items.map((item) => (
                      <div
                        key={item.id}
                        className="px-3 py-2 flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <Division2AutoIcon
                            name={item.name}
                            category={inferVendorItemIconCategory(item)}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-semibold truncate ${getVendorRarityTextClass(
                                item.rarity
                              )}`}
                            >
                              {item.name}
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {item.rarity} · {item.slot}
                            </div>
                            <div className="font-mono text-[10px] text-slate-300 mt-0.5 leading-snug">
                              {item.rolls}
                            </div>
                            {item.talent && (
                              <div className="text-[10px] text-sky-300 mt-0.5">
                                Talent: {item.talent}
                              </div>
                            )}
                          </div>
                        </div>

                        <span className="font-mono text-[9.5px] text-[var(--accent-color)] shrink-0">
                          {item.price}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
