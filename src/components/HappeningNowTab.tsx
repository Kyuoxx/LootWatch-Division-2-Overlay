import { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Plus,
  Check,
  Package,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { SecretVendorsBanner } from './SecretVendorsBanner';
import { SeasonTrackBanner } from './SeasonTrackBanner';
import { DailyTargetedLootBanner } from './DailyTargetedLootBanner';
import { isTargetedLootDevMode } from '../lib/targetedLootMatcher';
import type {
  FeedSyncStatus,
  ProtoTrackCache,
  ProtoTrackMission,
  VendorEntry,
} from '../types/lootwatch';

interface HappeningNowTabProps {
  missions: ProtoTrackMission[];
  caches: ProtoTrackCache[];
  vendors: VendorEntry[];
  vendorUsedFallback: boolean;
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

function cleanLootText(raw?: string): string {
  return (raw || '')
    .replace(/\s+/g, ' ')
    .replace(/,\s*(show|click)\b.*$/i, '')
    .trim();
}

function isCacheOrRequisitionEntry(missionName?: string, targetLoot?: string): boolean {
  return /\b(cache|requisition|schematic|blueprint)s?\b/i.test(
    `${missionName || ''} ${targetLoot || ''}`
  );
}

function isSchematicEntry(raw?: string): boolean {
  return /\b(schematic|blueprint)s?\b/i.test(raw || '');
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

export function HappeningNowTab({
  missions,
  caches,
  vendors,
  vendorUsedFallback,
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
  const [escalationOpen, setEscalationOpen] = useState(true);
  const [cachesOpen, setCachesOpen] = useState(false);

  const { escalationMissions, escalationCaches } = useMemo(() => {
    const cleanMissions: ProtoTrackMission[] = [];
    const separatedCaches: ProtoTrackCache[] = [];
    const seenCacheKeys = new Set<string>();

    const pushUniqueCache = (cache: ProtoTrackCache) => {
      const cleanedName = cleanLootText(cache.name);
      const cleanedVendor = cleanLootText(cache.vendor);
      const cleanedContents = (cache.contents || '')
        .replace(/,\s*(show|click)\b.*?(?=\)|\.|$)/gi, '')
        .trim();
      const key = `${cache.id}|${cleanedName.toLowerCase()}`;
      const nameKey = `name:${cleanedName.toLowerCase()}`;
      if (!cleanedName || seenCacheKeys.has(key) || seenCacheKeys.has(nameKey)) return;
      seenCacheKeys.add(key);
      seenCacheKeys.add(nameKey);
      separatedCaches.push({
        ...cache,
        name: cleanedName,
        vendor: cleanedVendor || cache.vendor,
        contents: cleanedContents || cache.contents,
      });
    };

    for (const mission of missions) {
      const cleanedMissionName = cleanLootText(mission.missionName);
      const cleanedTargetLoot = cleanLootText(mission.targetLoot);
      if (isCacheOrRequisitionEntry(cleanedMissionName, cleanedTargetLoot)) {
        const isSchematic = isSchematicEntry(`${cleanedMissionName} ${cleanedTargetLoot}`);
        const cacheName = /\b(cache|requisition|schematic|blueprint)s?\b/i.test(
          cleanedTargetLoot
        )
          ? cleanedTargetLoot
          : /\b(cache|requisition|schematic|blueprint)s?\b/i.test(cleanedMissionName)
            ? `${cleanedMissionName}: ${cleanedTargetLoot}`
            : cleanedTargetLoot;
        pushUniqueCache({
          id: `sep-${isSchematic ? 'schematic' : 'cache'}-${mission.id}`,
          name: cacheName,
          vendor: isSchematic ? 'Escalation Schematic' : 'Escalation Requisition',
          contents: isSchematic
            ? `Escalation schematic / blueprint drop (${cleanedTargetLoot}).`
            : `Daily Escalation Requisition pool (${cleanedTargetLoot}).`,
          cost: isSchematic ? 'Schematic' : 'Daily Vendor',
          resetCycle: 'Daily',
          iconUrl: mission.iconUrl,
          lastSeen: mission.lastSeen || mission.rewardNote || 'Daily Rotation',
          appearances: mission.appearances,
        });
      } else {
        cleanMissions.push({
          ...mission,
          missionName: cleanedMissionName || mission.missionName,
          targetLoot: cleanedTargetLoot || mission.targetLoot,
        });
      }
    }

    for (const cache of caches) {
      pushUniqueCache(cache);
    }

    return {
      escalationMissions: cleanMissions,
      escalationCaches: separatedCaches,
    };
  }, [missions, caches]);

  return (
    <div className="space-y-3.5">
      {/* 0. Season Track Banner & Expandable Events/Updates Timeline */}
      <SeasonTrackBanner
        compact={compact}
        isOverlayVisible={isOverlayVisible}
      />

      {/* 1. Collapsible Secret Vendors (Cassie Mendoza & Danny Weaver) */}
      <SecretVendorsBanner
        vendors={vendors}
        vendorUsedFallback={vendorUsedFallback}
        compact={compact}
        isOverlayVisible={isOverlayVisible}
      />

      {/* 2. Collapsible Escalation Targeted Loot (with nested Caches & Schematics pullout) */}
      <section
        aria-label="Escalation Targeted Loot Missions"
        className="rounded-md border border-indigo-500/25 bg-[#10131E] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-indigo-950/25">
          <button
            type="button"
            onClick={() => setEscalationOpen((v) => !v)}
            aria-expanded={escalationOpen}
            className="flex-1 min-w-0 flex items-center gap-1.5 text-left"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 text-indigo-300 shrink-0 transition-transform ${
                escalationOpen ? 'rotate-180' : '-rotate-90'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-xs font-semibold text-white truncate">
                  Escalation Targeted Loot
                </h2>
                <span className="text-[10px] font-mono tabular-nums text-indigo-300/80 shrink-0">
                  · {escalationMissions.length} Missions
                </span>
              </div>
              <div className="text-[9.5px] text-indigo-300/90 truncate">
                <span className={protoStatus.live ? 'text-emerald-300/95' : 'text-amber-300'}>
                  {protoStatus.label}
                </span>
              </div>
            </div>
          </button>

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

        {escalationOpen && (
          <div className="p-2 space-y-2 border-t border-white/10">

        {escalationMissions.length === 0 ? (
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
            {escalationMissions.map((mission) => {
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
        {/* Nested Collapsible Caches & Schematics inside Escalation List */}
        <div
          aria-label="Escalation Requisition Caches and Schematics"
          className="rounded border border-purple-500/25 bg-[#12101D] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setCachesOpen((v) => !v)}
            aria-expanded={cachesOpen}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 hover:bg-white/[0.03] transition-colors text-left"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <ChevronDown
                className={`w-3.5 h-3.5 text-purple-300 shrink-0 transition-transform ${
                  cachesOpen ? 'rotate-180' : '-rotate-90'
                }`}
                aria-hidden="true"
              />
              <Package className="w-3.5 h-3.5 text-purple-400 shrink-0" aria-hidden="true" />
              <h3 className="text-[11px] font-semibold text-slate-200 truncate">
                Caches &amp; Schematics
              </h3>
            </div>
            <span className="text-[10px] font-mono tabular-nums text-purple-300/80 shrink-0 whitespace-nowrap">
              {escalationCaches.length} Active
            </span>
          </button>

          {cachesOpen && (
            <div className="p-2 border-t border-white/10">
              {escalationCaches.length === 0 ? (
          <div className="p-2.5 rounded bg-[#141724] border border-white/10 text-[10.5px] text-slate-400">
            {isRefreshing
              ? 'Loading live Escalation requisition caches & schematics…'
              : 'Waiting for live Escalation caches & schematics from prototrack.gg.'}
          </div>
        ) : (
          <div className="space-y-1.5">
            {escalationCaches.map((cache) => {
              const isSelected = selectedDetailId === cache.id;
              const isSchematic = isSchematicEntry(
                `${cache.name} ${cache.vendor} ${cache.cost}`
              );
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
                  title={
                    isSchematic
                      ? 'Click to inspect Escalation Schematic / blueprint details'
                      : 'Click to inspect Escalation Requisition Cache contents & drop details'
                  }
                  className={`${pad} rounded bg-gradient-to-r ${
                    isSchematic
                      ? 'from-[#10222E] to-[#131826]'
                      : 'from-[#1E142D] to-[#141726]'
                  } border flex items-start gap-2.5 transition-colors ${
                    onSelectCacheDetail ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent-color)] ring-1 ring-[var(--accent-color)]/45 bg-white/[0.06]'
                      : isSchematic
                        ? 'border-cyan-500/30 hover:border-cyan-400/75'
                        : 'border-purple-500/30 hover:border-purple-400/75'
                  }`}
                >
                  <Division2AutoIcon
                    name={cache.name}
                    category={isSchematic ? 'schematic' : 'cache'}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {cache.name}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold shrink-0 tabular-nums ${
                          isSchematic ? 'text-cyan-300' : 'text-amber-300'
                        }`}
                      >
                        {cache.cost}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {cache.contents}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-mono whitespace-nowrap ${
                          isSchematic
                            ? 'bg-cyan-500/15 border-cyan-400/25 text-cyan-200'
                            : 'bg-purple-500/15 border-purple-400/25 text-purple-200'
                        }`}
                      >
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
            </div>
          )}
        </div>
          </div>
        )}
      </section>

      {/* 3. Daily Targeted Loot (WIP — hidden behind Developer Mode until ready for full release) */}
      <DailyTargetedLootGate compact={compact} />
    </div>
  );
}

function DailyTargetedLootGate({ compact }: { compact: boolean }) {
  const [enabled, setEnabled] = useState<boolean>(() => isTargetedLootDevMode());
  useEffect(() => {
    const sync = () => setEnabled(isTargetedLootDevMode());
    window.addEventListener('lw-dev-mode-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('lw-dev-mode-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  if (!enabled) return null;
  return <DailyTargetedLootBanner compact={compact} />;
}
