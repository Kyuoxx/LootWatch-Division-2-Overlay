import React, { useMemo, useState } from 'react';
import { Plus, Trash2, CheckSquare, Square, Cloud, Clock } from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { DiscordUnlinkedCard } from './DiscordUnlinkedCard';
import { findCatalogItemByNameOrId } from '../data';
import type {
  DivisionCatalogItem,
  ProtoTrackCache,
  ProtoTrackMission,
  VendorEntry,
  WishlistRecord,
} from '../types/lootwatch';

interface WishlistTabProps {
  wishlist: WishlistRecord[];
  protoMissions: ProtoTrackMission[];
  protoCaches: ProtoTrackCache[];
  vendors: VendorEntry[];
  selectedWishlistId: string | null;
  isLoggedIn: boolean;
  authLoading: boolean;
  syncError: string | null;
  compact: boolean;
  onLinkDiscord: () => void;
  onSelectWishlistItem: (item: WishlistRecord, catalogItem: DivisionCatalogItem) => void;
  onAddWishlist: (item: Omit<WishlistRecord, 'id'>) => Promise<void>;
  onToggleWishlist: (id: string) => Promise<void>;
  onRemoveWishlist: (id: string) => Promise<void>;
}

function normalizeKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function formatItemTypeRarity(
  item: WishlistRecord,
  catalogItem?: DivisionCatalogItem
): string {
  if (catalogItem) {
    const typeLabel =
      catalogItem.category === 'weapon' || catalogItem.subtype.includes('Rifle') || catalogItem.subtype.includes('SMG') || catalogItem.subtype.includes('Shotgun') || catalogItem.subtype.includes('LMG') || catalogItem.subtype.includes('Pistol')
        ? catalogItem.subtype || 'Weapon'
        : catalogItem.category === 'gear_mod' ||
            catalogItem.category === 'weapon_mod' ||
            catalogItem.category === 'skill_mod'
          ? 'Mod'
          : catalogItem.category === 'gear_set'
            ? 'Gear Set'
            : catalogItem.slot || catalogItem.subtype || 'Armor';

    if (
      catalogItem.rarity &&
      typeLabel.toLowerCase() !== catalogItem.rarity.toLowerCase()
    ) {
      return `${catalogItem.rarity} · ${typeLabel}`;
    }
    return catalogItem.rarity || typeLabel;
  }

  const rarity = item.rarity?.trim();
  const category = item.category?.trim();
  if (rarity && category && rarity.toLowerCase() !== category.toLowerCase()) {
    return `${rarity} · ${category}`;
  }
  return rarity || category || 'Item';
}

function resolveCatalogItemForWishlist(item: WishlistRecord): DivisionCatalogItem {
  const existing = findCatalogItemByNameOrId(item.item_id, item.item_name);
  if (existing) return existing;

  const catLower = `${item.rarity ?? ''} ${item.category ?? ''}`.toLowerCase();
  const inferredRarity: DivisionCatalogItem['rarity'] = catLower.includes('exotic')
    ? 'Exotic'
    : catLower.includes('gear set')
      ? 'Gear Set'
      : catLower.includes('named')
        ? 'Named'
        : catLower.includes('mod')
          ? 'Gear Mod'
          : 'High-End';

  const inferredCategory: DivisionCatalogItem['category'] = catLower.includes('exotic')
    ? 'exotic'
    : catLower.includes('gear set')
      ? 'gear_set'
      : catLower.includes('named')
        ? 'named_gear'
        : catLower.includes('mod')
          ? 'gear_mod'
          : catLower.includes('weapon') ||
              catLower.includes('rifle') ||
              catLower.includes('smg') ||
              catLower.includes('shotgun') ||
              catLower.includes('lmg') ||
              catLower.includes('pistol')
            ? 'weapon'
            : 'brand';

  return {
    id: item.item_id || `wishlist-${item.id}`,
    name: item.item_name,
    category: inferredCategory,
    subtype: item.category || 'Tracked Target',
    rarity: inferredRarity,
    description: item.notes?.trim() || 'Tracked item from your LootWatch Wishlist.',
    obtainGuide: item.drop_source?.trim() || 'Targeted Loot · Countdown / Summit',
    dropLocations: item.drop_source ? [item.drop_source] : ['Targeted Loot · Countdown'],
    iconUrl: item.icon_url,
    tags: [item.category, item.rarity ?? ''].filter(Boolean),
  };
}

function getRarityColorClass(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('exotic')) return 'text-[#FF8C3A]';
  if (lower.includes('gear set')) return 'text-emerald-400';
  if (lower.includes('named')) return 'text-amber-300';
  if (lower.includes('mod')) return 'text-sky-300';
  return 'text-slate-400';
}

export function WishlistTab({
  wishlist,
  protoMissions,
  protoCaches,
  vendors,
  selectedWishlistId,
  isLoggedIn,
  authLoading,
  syncError,
  compact,
  onLinkDiscord,
  onSelectWishlistItem,
  onAddWishlist,
  onToggleWishlist,
  onRemoveWishlist,
}: WishlistTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [itemName, setItemName] = useState('');
  const [dropSource, setDropSource] = useState('');
  const [notes, setNotes] = useState('');

  // Build live Last Seen lookup from ProtoTrack Escalation missions/caches & Weekly Vendors
  const lastSeenLookup = useMemo(() => {
    const entries: Array<{ key: string; label: string }> = [];

    for (const mission of protoMissions) {
      const k = normalizeKey(mission.targetLoot);
      if (k) {
        entries.push({
          key: k,
          label: mission.lastSeen || 'Active Escalation',
        });
      }
    }

    for (const cache of protoCaches) {
      const k = normalizeKey(cache.name);
      if (k) {
        entries.push({
          key: k,
          label: cache.lastSeen || `${cache.resetCycle} Rotation`,
        });
      }
    }

    for (const vendor of vendors) {
      for (const vItem of vendor.items) {
        const k = normalizeKey(vItem.name);
        if (k) {
          entries.push({
            key: k,
            label: `${vendor.vendorName} (Weekly)`,
          });
        }
      }
    }

    return entries;
  }, [protoMissions, protoCaches, vendors]);

  const resolveLastSeen = (
    item: WishlistRecord,
    catalogItem?: DivisionCatalogItem
  ): string | null => {
    const candidates = [
      normalizeKey(item.item_name),
      catalogItem ? normalizeKey(catalogItem.subtype) : '',
    ].filter((c) => c.length >= 3);

    for (const cand of candidates) {
      const exact = lastSeenLookup.find((e) => e.key === cand);
      if (exact) return exact.label;
      const partial = lastSeenLookup.find(
        (e) => e.key.includes(cand) || cand.includes(e.key)
      );
      if (partial) return partial.label;
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    await onAddWishlist({
      item_name: itemName.trim(),
      category: 'Custom Target',
      drop_source: dropSource.trim() || 'Targeted Loot · Countdown',
      notes: notes.trim() || undefined,
      acquired: false,
    });
    setItemName('');
    setDropSource('');
    setNotes('');
    setShowAdd(false);
  };

  const pendingCount = wishlist.filter((w) => !w.acquired).length;

  return (
    <div className="space-y-3">
      {/* Unlinked Discord button + perks info card directly underneath when logged out */}
      {!isLoggedIn && (
        <DiscordUnlinkedCard
          onLinkDiscord={onLinkDiscord}
          loading={authLoading}
          error={syncError}
        />
      )}

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-xs font-semibold text-white">
            Cloud Wishlist ({pendingCount} active)
          </h2>
          {isLoggedIn && (
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
              <Cloud className="w-3 h-3" aria-hidden="true" />
              <span>Realtime</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-white/[0.07] text-slate-100 hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors whitespace-nowrap"
        >
          <Plus className="w-3 h-3" aria-hidden="true" />
          <span>Add Target</span>
        </button>
      </div>

      {/* Add Custom Target Form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="p-2.5 rounded bg-[#151924] border border-[var(--accent-color)]/45 space-y-2"
        >
          <input
            type="text"
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Item name (e.g. Ouroboros, 13% PFE Mod)"
            className="w-full px-2.5 py-1.5 text-xs bg-[#0D1017] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
          />
          <input
            type="text"
            value={dropSource}
            onChange={(e) => setDropSource(e.target.value)}
            placeholder="Drop location (e.g. Paradise Lost Incursion)"
            className="w-full px-2.5 py-1.5 text-xs bg-[#0D1017] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Target rolls / notes (optional)"
            className="w-full px-2.5 py-1.5 text-xs bg-[#0D1017] border border-white/15 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-2.5 py-1 text-[11px] text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 rounded text-[11px] font-semibold bg-[var(--accent-color)] text-[#0F1117]"
            >
              Save to Wishlist
            </button>
          </div>
        </form>
      )}

      {/* Compact Debloated Wishlist Cards (Click any card to open right-side Item Detail Window) */}
      {wishlist.length === 0 ? (
        <div className="py-8 px-4 text-center rounded bg-[#141720] border border-white/10">
          <p className="text-xs font-medium text-slate-300">No items on your wishlist.</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Add targets from Happening Now or Search—changes sync live with Android &amp; Web.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {wishlist.map((item) => {
            const matchedCatalog = findCatalogItemByNameOrId(item.item_id, item.item_name);
            const detailCatalog = matchedCatalog ?? resolveCatalogItemForWishlist(item);
            const typeRarity = formatItemTypeRarity(item, matchedCatalog);
            const lastSeen = resolveLastSeen(item, matchedCatalog);
            const isSelected = selectedWishlistId === item.id;

            return (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectWishlistItem(item, detailCatalog)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectWishlistItem(item, detailCatalog);
                  }
                }}
                title="Click to inspect full stats & drop details"
                className={`${
                  compact ? 'px-2 py-1.5' : 'px-2.5 py-2'
                } rounded bg-[#13161F] border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'border-[var(--accent-color)] bg-[var(--accent-color)]/[0.08]'
                    : 'border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void onToggleWishlist(item.id);
                    }}
                    aria-label={`Mark ${item.item_name} as ${
                      item.acquired ? 'pending' : 'acquired'
                    }`}
                    className="shrink-0"
                  >
                    {item.acquired ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 hover:text-slate-300" />
                    )}
                  </button>

                  <Division2AutoIcon
                    name={item.item_name}
                    itemId={item.item_id ?? matchedCatalog?.id}
                    category={matchedCatalog?.category ?? item.category}
                    slot={matchedCatalog?.slot ?? matchedCatalog?.subtype}
                    rarity={matchedCatalog?.rarity ?? item.rarity}
                    modColor={matchedCatalog?.modColor}
                    remoteUrl={item.icon_url ?? matchedCatalog?.iconUrl}
                    size="sm"
                  />

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-semibold truncate leading-tight ${
                        item.acquired ? 'text-slate-500 line-through' : 'text-white'
                      }`}
                    >
                      {item.item_name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[10px] font-medium truncate ${getRarityColorClass(
                          typeRarity
                        )}`}
                      >
                        {typeRarity}
                      </span>
                      {lastSeen && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/25 text-[9.5px] font-mono text-indigo-200 whitespace-nowrap">
                          <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                          <span>Last Seen: {lastSeen}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void onRemoveWishlist(item.id);
                  }}
                  aria-label={`Remove ${item.item_name} from wishlist`}
                  className="p-1 text-slate-500 hover:text-red-400 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
