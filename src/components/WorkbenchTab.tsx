import { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Share2,
  Download,
  Star,
  ExternalLink,
  Cloud,
  CloudOff,
  AlertCircle,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { BuildCreatorGrid } from './BuildCreatorGrid';
import { FULL_DIVISION2_CATALOG } from '../data';
import { matchBuildsForWishlist } from '../data/wishlistBuildMatcher';
import type {
  BuildRecord,
  DivGamingCommunityBuild,
  WishlistRecord,
} from '../types/lootwatch';

function findCatalogWeaponMeta(weaponName: string) {
  const target = weaponName.trim().toLowerCase();
  if (!target) return undefined;
  return FULL_DIVISION2_CATALOG.find(
    (item) =>
      item.name.toLowerCase() === target ||
      target.startsWith(`${item.name.toLowerCase()} (`)
  );
}

interface WorkbenchTabProps {
  builds: BuildRecord[];
  communityBuilds: DivGamingCommunityBuild[];
  wishlist: WishlistRecord[];
  compact: boolean;
  isLoggedIn?: boolean;
  syncError?: string | null;
  onLinkDiscord?: () => void;
  onSaveBuild: (build: Omit<BuildRecord, 'id'> & { id?: string }) => Promise<void>;
  onDeleteBuild: (id: string) => Promise<void>;
  onOpenShareBuild: (build: BuildRecord) => void;
  onOpenBuildBreakdown: (build: BuildRecord) => void;
}

export function WorkbenchTab({
  builds,
  communityBuilds,
  wishlist,
  compact,
  isLoggedIn = false,
  syncError = null,
  onLinkDiscord,
  onSaveBuild,
  onDeleteBuild,
  onOpenShareBuild,
  onOpenBuildBreakdown,
}: WorkbenchTabProps) {
  const [view, setView] = useState<'my_builds' | 'community'>('community');
  const [specFilter, setSpecFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [coreFilter, setCoreFilter] = useState<'all' | 'red' | 'blue' | 'yellow' | 'hybrid'>('all');
  const [editing, setEditing] = useState(false);
  const [editingBuild, setEditingBuild] = useState<BuildRecord | undefined>(
    undefined
  );
  const [showAllRecommended, setShowAllRecommended] = useState(false);

  const wishlistRecommendations = useMemo(
    () => matchBuildsForWishlist(wishlist, communityBuilds),
    [wishlist, communityBuilds]
  );

  const visibleRecommendations = showAllRecommended
    ? wishlistRecommendations.slice(0, 8)
    : wishlistRecommendations.slice(0, 3);

  const startNew = () => {
    setEditingBuild(undefined);
    setEditing(true);
  };

  const startEdit = (build: BuildRecord) => {
    setEditingBuild(build);
    setEditing(true);
  };

  const toCommunityBuildRecord = (cb: DivGamingCommunityBuild): BuildRecord => ({
    id: `community-${cb.id}`,
    name: cb.title,
    specialization: cb.specialization,
    role: cb.role,
    primary_weapon: cb.primaryWeapon,
    secondary_weapon: cb.secondaryWeapon,
    sidearm: cb.sidearm,
    mask: cb.mask,
    chest: cb.chest,
    holster: cb.holster,
    backpack: cb.backpack,
    gloves: cb.gloves,
    kneepads: cb.kneepads,
    skill_1: cb.skill1,
    skill_2: cb.skill2,
    gear_summary: cb.gearSummary,
    core_red: cb.coreRed,
    core_blue: cb.coreBlue,
    core_yellow: cb.coreYellow,
    notes: cb.notes,
    mode_tag: cb.activities?.slice(0, 2).join(' · ') || 'DivGaming Meta',
    is_showcased: false,
    updated_at: cb.updatedAt,
  });

  const handleImportCommunity = async (cb: DivGamingCommunityBuild) => {
    const rec = toCommunityBuildRecord(cb);
    await onSaveBuild({
      name: rec.name,
      specialization: rec.specialization,
      role: rec.role,
      primary_weapon: rec.primary_weapon,
      secondary_weapon: rec.secondary_weapon,
      sidearm: rec.sidearm,
      mask: rec.mask,
      chest: rec.chest,
      holster: rec.holster,
      backpack: rec.backpack,
      gloves: rec.gloves,
      kneepads: rec.kneepads,
      skill_1: rec.skill_1,
      skill_2: rec.skill_2,
      gear_summary: rec.gear_summary,
      core_red: rec.core_red,
      core_blue: rec.core_blue,
      core_yellow: rec.core_yellow,
      notes: `${rec.notes}${cb.author ? ` (Credit: ${cb.author} via DivGaming.com)` : ''}`,
      mode_tag: rec.mode_tag,
      is_showcased: false,
    });
    setView('my_builds');
  };

  return (
    <div className="space-y-3">
      {/* Sub-Tabs & Create Build CTA */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 rounded bg-white/[0.04] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setView('community');
              setEditing(false);
            }}
            className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
              view === 'community'
                ? 'bg-[var(--accent-color)] text-[#0F1117] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Community ({communityBuilds.length + 5})
          </button>
          <button
            type="button"
            onClick={() => {
              setView('my_builds');
              setEditing(false);
            }}
            className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
              view === 'my_builds'
                ? 'bg-[var(--accent-color)] text-[#0F1117] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            My Builds ({builds.length})
          </button>
        </div>

        {view === 'my_builds' && (
          <button
            type="button"
            onClick={editing ? () => setEditing(false) : startNew}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
              editing
                ? 'bg-white/[0.08] text-slate-200 hover:text-white'
                : 'bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110'
            }`}
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{editing ? 'Close Editor' : 'Create Build'}</span>
          </button>
        )}
      </div>

      {/* Compact Cloud Sync / Discord Login Status Bar */}
      {view === 'my_builds' && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#111520] border border-white/[0.08] text-[10px]">
          {isLoggedIn ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium truncate">
              <Cloud className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Supabase Cloud Sync Active</span>
            </span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-slate-400 truncate">
                <CloudOff className="w-3 h-3 shrink-0 text-amber-400" aria-hidden="true" />
                <span>Local Offline Mode — Sign in to load cloud builds</span>
              </span>
              {onLinkDiscord && (
                <button
                  type="button"
                  onClick={onLinkDiscord}
                  className="shrink-0 px-2 py-0.5 rounded bg-[#5865F2]/25 border border-[#5865F2]/50 text-[#C9CEFF] hover:bg-[#5865F2]/40 font-semibold transition-colors"
                >
                  Link Discord
                </button>
              )}
            </>
          )}
        </div>
      )}

      {view === 'my_builds' && syncError && (
        <div className="flex items-start gap-1.5 px-2.5 py-1.5 rounded bg-red-950/40 border border-red-500/35 text-[10px] text-red-200 leading-snug">
          <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{syncError}</span>
        </div>
      )}

      {/* Recommended For Your Wishlist Strip (Cross-references user_wishlist vs Community & Catalog Builds) */}
      {!editing && wishlistRecommendations.length > 0 && (
        <section
          aria-label="Recommended Builds For Your Wishlist"
          className="p-2.5 rounded bg-[#121622] border border-[var(--accent-color)]/35 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles
                className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-[11px] font-bold tracking-wide uppercase text-white truncate">
                Recommended For Your Wishlist
              </h3>
            </div>
            <span className="font-mono text-[9.5px] text-[var(--accent-color)] shrink-0 tabular-nums">
              {wishlistRecommendations.length}{' '}
              {wishlistRecommendations.length === 1 ? 'Match' : 'Matches'}
            </span>
          </div>

          <div className="space-y-1.5">
            {visibleRecommendations.map(({ build: cb, matchedItems }) => (
              <article
                key={`wish-rec-${cb.id}`}
                role="button"
                tabIndex={0}
                onClick={() => onOpenBuildBreakdown(toCommunityBuildRecord(cb))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenBuildBreakdown(toCommunityBuildRecord(cb));
                  }
                }}
                title="Click to inspect Full Build Breakdown"
                className="p-2 rounded bg-[#0D1018] border border-white/10 hover:border-[var(--accent-color)]/55 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Division2AutoIcon
                      name={cb.specialization}
                      category="specialization"
                      size="xs"
                    />
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-semibold text-white truncate">
                        {cb.title}
                      </div>
                      <div className="flex items-center gap-1 text-[9.5px] text-slate-400">
                        <span className="text-slate-300 truncate">
                          {cb.specialization}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono tabular-nums">
                          <span className="text-red-400">{cb.coreRed}R</span>/
                          <span className="text-sky-400">{cb.coreBlue}B</span>/
                          <span className="text-amber-300">{cb.coreYellow}Y</span>
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="truncate">{cb.primaryWeapon}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBuildBreakdown(toCommunityBuildRecord(cb))
                      }
                      title="Inspect Full Build Breakdown"
                      aria-label={`Inspect ${cb.title}`}
                      className="p-1 rounded bg-[var(--accent-color)]/15 text-[var(--accent-color)] hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleImportCommunity(cb)}
                      title="Clone build into My Builds"
                      className="flex items-center gap-1 px-1.5 py-1 rounded text-[9.5px] font-semibold bg-white/[0.08] text-white hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Clone</span>
                    </button>
                  </div>
                </div>

                {/* Wishlist Match Badge */}
                <div className="flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded bg-[var(--accent-color)]/14 border border-[var(--accent-color)]/35 text-[#FFB074] w-fit max-w-full">
                  <span className="font-semibold text-[var(--accent-color)] shrink-0">
                    Matches:
                  </span>
                  <span className="font-medium text-white truncate">
                    {matchedItems.join(' + ')}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {wishlistRecommendations.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllRecommended((prev) => !prev)}
              className="w-full flex items-center justify-center gap-1 py-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-[10px] font-medium text-slate-300 transition-colors"
            >
              <span>
                {showAllRecommended
                  ? 'Show Fewer Recommendations'
                  : `Show ${Math.min(8, wishlistRecommendations.length) - 3} More Wishlist Matches`}
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  showAllRecommended ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          )}
        </section>
      )}

      {/* Streamlined Visual SHD Loadout Grid Creator / Editor */}
      {editing && view === 'my_builds' && (
        <BuildCreatorGrid
          key={editingBuild?.id ?? 'new-build'}
          initialBuild={editingBuild}
          onSaveBuild={onSaveBuild}
          onCancel={() => {
            setEditing(false);
            setEditingBuild(undefined);
          }}
        />
      )}

      {/* Saved Builds List (click any build to open expandable Pop-Out Build Breakdown Window) */}
      {!editing && view === 'my_builds' && (
        <div className="space-y-2">
          {builds.length === 0 && (
            <div className="p-5 rounded bg-[#13161F] border border-white/10 text-center space-y-2">
              <div className="text-xs font-semibold text-white">
                No Saved Builds Yet
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Assemble a 6-piece Division 2 loadout visually with live Core Counters and Supabase cloud sync.
              </p>
              <button
                type="button"
                onClick={startNew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Build</span>
              </button>
            </div>
          )}

          {builds.map((build) => (
            <article
              key={build.id}
              onClick={() => onOpenBuildBreakdown(build)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenBuildBreakdown(build);
                }
              }}
              className={`${
                compact ? 'p-2.5' : 'p-3'
              } rounded bg-[#13161F] border border-white/10 hover:border-[var(--accent-color)]/50 transition-colors cursor-pointer space-y-2`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Division2AutoIcon
                    name={build.specialization}
                    category="specialization"
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-semibold text-white truncate">
                        {build.name}
                      </h3>
                      {build.is_showcased && (
                        <Star
                          className="w-3 h-3 text-[var(--accent-color)] shrink-0"
                          aria-label="Showcased on profile"
                        />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      <span className="text-[var(--accent-color)] font-semibold">
                        {build.role}
                      </span>
                      <span className="text-slate-600 mx-1">·</span>
                      <span>{build.specialization}</span>
                      <span className="text-slate-600 mx-1">·</span>
                      <span className="font-mono tabular-nums">
                        <span className="text-red-400">{build.core_red}R</span>/
                        <span className="text-sky-400">{build.core_blue}B</span>/
                        <span className="text-amber-300">{build.core_yellow}Y</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onOpenBuildBreakdown(build)}
                    title="Open Full Build Breakdown Window"
                    aria-label={`Open full breakdown for ${build.name}`}
                    className="p-1.5 rounded bg-[var(--accent-color)]/15 text-[var(--accent-color)] hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenShareBuild(build)}
                    title="Share build with a Friend"
                    aria-label={`Share ${build.name}`}
                    className="p-1.5 rounded bg-white/[0.05] text-slate-300 hover:text-[var(--accent-color)]"
                  >
                    <Share2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(build)}
                    title="Edit build"
                    aria-label={`Edit ${build.name}`}
                    className="p-1.5 rounded bg-white/[0.05] text-slate-300 hover:text-white"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteBuild(build.id)}
                    title="Delete build"
                    aria-label={`Delete ${build.name}`}
                    className="p-1.5 rounded bg-white/[0.05] text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Auto-Icon Gear & Weapon Quick Grid */}
              <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                {(() => {
                  const weaponMeta = findCatalogWeaponMeta(build.primary_weapon);
                  return (
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/30 border border-white/[0.06] min-w-0">
                      <Division2AutoIcon
                        name={build.primary_weapon}
                        category={weaponMeta?.category ?? 'weapon'}
                        slot={weaponMeta?.slot ?? weaponMeta?.subtype}
                        rarity={weaponMeta?.rarity}
                        size="sm"
                      />
                      <span className="text-slate-100 truncate">
                        {build.primary_weapon}
                      </span>
                    </div>
                  );
                })()}

                {build.skill_1 && (
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/30 border border-white/[0.06] min-w-0">
                    <Division2AutoIcon
                      name={build.skill_1}
                      category="skill"
                      size="sm"
                    />
                    <span className="text-slate-200 truncate">
                      {build.skill_1}
                      {build.skill_2 ? ` / ${build.skill_2}` : ''}
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-300 leading-snug">
                {build.gear_summary}
              </p>

              {build.notes && (
                <p className="text-[10px] text-slate-400 leading-snug">
                  {build.notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {/* DivGaming Live Seasonal Community Builds (Shown First · Filtered by Spec, Playstyle & Core) */}
      {view === 'community' && (() => {
        const extraCuratedBuilds: DivGamingCommunityBuild[] = [
          {
            id: 'curated-hotshot-sniper',
            rank: 91,
            title: 'Hotshot Determined One-Shot',
            author: 'Meta Poll',
            role: 'DPS',
            specialization: 'Sharpshooter',
            primaryWeapon: 'The White Death',
            secondaryWeapon: 'Scorpio',
            mask: 'Hotshot Mask',
            chest: 'Chainkiller (Headhunter)',
            backpack: 'The Gift (Vigilance)',
            gloves: 'Hotshot Gloves',
            holster: 'Hotshot Holster',
            kneepads: 'Hotshot Kneepads',
            coreRed: 6,
            coreBlue: 0,
            coreYellow: 0,
            gearSummary: '4pc Hotshot + Chainkiller + Airaldi/The Gift · One-tap Heroic & Legendary elites with Determined chains.',
            keyItems: ['The White Death', 'Hotshot', 'Chainkiller', 'The Gift'],
            skills: ['Reviver Hive', 'Decoy'],
          } as unknown as DivGamingCommunityBuild,
          {
            id: 'curated-eclipse-status',
            rank: 92,
            title: 'Eclipse Protocol Burn & CC',
            author: 'Meta Poll',
            role: 'Status',
            specialization: 'Firewall',
            primaryWeapon: 'Scorpio',
            secondaryWeapon: 'Everlasting Gaze',
            mask: 'Vile',
            chest: 'Eclipse Protocol Chest',
            backpack: 'Eclipse Protocol Backpack',
            gloves: 'Eclipse Protocol Gloves',
            holster: 'Golan Gear Holster',
            kneepads: 'Eclipse Protocol Kneepads',
            coreRed: 0,
            coreBlue: 0,
            coreYellow: 6,
            gearSummary: '4pc Eclipse Protocol + Vile + Golan · Chain-spread Fire & Foam across entire rooms in seconds.',
            keyItems: ['Vile', 'Eclipse Protocol', 'Scorpio', 'Everlasting Gaze'],
            skills: ['Firestarter Chem Launcher', 'Riot Foam'],
          } as unknown as DivGamingCommunityBuild,
          {
            id: 'curated-fi-healer',
            rank: 93,
            title: 'Future Initiative Raid Healer',
            author: 'Meta Poll',
            role: 'Healer',
            specialization: 'Survivalist',
            primaryWeapon: 'Scorpio',
            secondaryWeapon: 'Lefty',
            mask: 'Future Initiative Mask',
            chest: 'Future Initiative Chest',
            backpack: 'The Setup (Opportunistic)',
            gloves: 'BTSU Datagloves',
            holster: 'Future Initiative Holster',
            kneepads: 'Future Initiative Kneepads',
            coreRed: 0,
            coreBlue: 0,
            coreYellow: 6,
            gearSummary: '4pc Future Initiative + BTSU + The Setup · +25% amplified team damage & Hive Overcharge resets.',
            keyItems: ['BTSU Datagloves', 'Future Initiative', 'Scorpio', 'The Setup'],
            skills: ['Restorer Hive', 'Reinforcer Chem Launcher'],
          } as unknown as DivGamingCommunityBuild,
          {
            id: 'curated-foundry-tank',
            rank: 94,
            title: 'Foundry Bulwark Shield Tank',
            author: 'Meta Poll',
            role: 'Tank',
            specialization: 'Technician',
            primaryWeapon: 'Liberty',
            secondaryWeapon: 'Scorpio',
            mask: 'Catharsis',
            chest: 'Pointman (Vanguard)',
            backpack: 'Foundry Bulwark Backpack',
            gloves: 'Foundry Bulwark Gloves',
            holster: 'Foundry Bulwark Holster',
            kneepads: 'Foundry Bulwark Kneepads',
            coreRed: 0,
            coreBlue: 6,
            coreYellow: 0,
            gearSummary: '4pc Foundry Bulwark + Catharsis + Liberty · Near-immortal shield anchor with team bonus armor.',
            keyItems: ['Catharsis', 'Liberty', 'Foundry Bulwark', 'Pointman'],
            skills: ['Bulwark Shield', 'Artificer Hive'],
          } as unknown as DivGamingCommunityBuild,
          {
            id: 'curated-lengmo-pestilence',
            rank: 95,
            title: 'Lengmo Pestilence LMG Melt',
            author: 'Meta Poll',
            role: 'DPS',
            specialization: 'Gunner',
            primaryWeapon: 'Pestilence',
            secondaryWeapon: 'Dark Winter',
            mask: 'Lengmo Mask',
            chest: 'Lengmo Chest (Obliterate)',
            backpack: 'Backbone (Lengmo)',
            gloves: "Contractor's Gloves",
            holster: 'Grupo Sombra Holster',
            kneepads: "Fox's Prayer",
            coreRed: 6,
            coreBlue: 0,
            coreYellow: 0,
            gearSummary: '3pc Lengmo (+30% LMG DMG) + Contractor’s + Fox’s Prayer · Massive ticking Pestilence plague DPS.',
            keyItems: ['Pestilence', 'Lengmo', "Contractor's Gloves", "Fox's Prayer"],
            skills: ['Reviver Hive', 'Banshee Pulse'],
          } as unknown as DivGamingCommunityBuild,
        ];

        const existingIds = new Set(communityBuilds.map((b) => b.id));
        const allCommunity = [
          ...communityBuilds,
          ...extraCuratedBuilds.filter((b) => !existingIds.has(b.id)),
        ];

        const filteredCommunity = allCommunity.filter((cb) => {
          if (
            specFilter !== 'all' &&
            !cb.specialization.toLowerCase().includes(specFilter.toLowerCase())
          ) {
            return false;
          }
          if (roleFilter !== 'all') {
            const roleCtx = `${cb.role ?? ''} ${cb.title} ${cb.gearSummary ?? ''}`.toLowerCase();
            if (!roleCtx.includes(roleFilter.toLowerCase())) return false;
          }
          if (coreFilter === 'red' && !(cb.coreRed >= 4)) return false;
          if (coreFilter === 'blue' && !(cb.coreBlue >= 4)) return false;
          if (coreFilter === 'yellow' && !(cb.coreYellow >= 4)) return false;
          if (coreFilter === 'hybrid' && (cb.coreRed >= 5 || cb.coreBlue >= 5 || cb.coreYellow >= 5)) {
            return false;
          }
          return true;
        });

        const SPECS = ['all', 'Gunner', 'Technician', 'Firewall', 'Sharpshooter', 'Demolitionist', 'Survivalist'];
        const ROLES = ['all', 'DPS', 'Skill', 'Healer', 'Status', 'Tank', 'Sniper'];
        const CORES = ['all', 'red', 'blue', 'yellow', 'hybrid'] as const;

        return (
        <div className="space-y-2">
          <div className="p-2 rounded bg-[#111520] border border-white/[0.08] space-y-1.5 text-[9.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-200 font-semibold truncate">
                Community Meta Builds
              </span>
              <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                {filteredCommunity.length} / {allCommunity.length}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-slate-500 mr-0.5">Spec:</span>
              {SPECS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpecFilter(sp)}
                  className={`px-1.5 py-0.5 rounded border transition-colors ${
                    specFilter === sp
                      ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-white font-semibold'
                      : 'bg-black/25 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {sp === 'all' ? 'All' : sp}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-slate-500 mr-0.5">Role:</span>
              {ROLES.map((rl) => (
                <button
                  key={rl}
                  type="button"
                  onClick={() => setRoleFilter(rl)}
                  className={`px-1.5 py-0.5 rounded border transition-colors ${
                    roleFilter === rl
                      ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-white font-semibold'
                      : 'bg-black/25 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {rl === 'all' ? 'All' : rl}
                </button>
              ))}
              <span className="text-slate-600 mx-0.5">|</span>
              <span className="text-slate-500 mr-0.5">Core:</span>
              {CORES.map((cf) => (
                <button
                  key={cf}
                  type="button"
                  onClick={() => setCoreFilter(cf)}
                  className={`px-1.5 py-0.5 rounded border uppercase transition-colors ${
                    coreFilter === cf
                      ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-white font-semibold'
                      : 'bg-black/25 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {cf}
                </button>
              ))}
            </div>
          </div>

          {filteredCommunity.map((cb, idx) => {
            const keyPieces =
              cb.keyItems && cb.keyItems.length > 0
                ? cb.keyItems
                : [cb.primaryWeapon, cb.mask, cb.chest, cb.backpack].filter(
                    (x): x is string => Boolean(x)
                  );

            return (
              <article
                key={cb.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenBuildBreakdown(toCommunityBuildRecord(cb))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenBuildBreakdown(toCommunityBuildRecord(cb));
                  }
                }}
                title="Click to open Full Build Breakdown Window"
                className={`${
                  compact ? 'p-2.5' : 'p-3'
                } rounded bg-[#13161F] border border-white/10 hover:border-[var(--accent-color)]/50 transition-colors cursor-pointer space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Division2AutoIcon
                      name={cb.specialization}
                      category="specialization"
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-[var(--accent-color)]/15 border border-[var(--accent-color)]/35 font-mono text-[9.5px] font-bold text-[var(--accent-color)] shrink-0 tabular-nums">
                          #{cb.rank ?? idx + 1}
                        </span>
                        <h3 className="text-xs font-semibold text-white truncate">
                          {cb.title}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                        <span className="truncate">{cb.author}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-300">{cb.specialization}</span>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono tabular-nums">
                          <span className="text-red-400">{cb.coreRed}R</span>/
                          <span className="text-sky-400">{cb.coreBlue}B</span>/
                          <span className="text-amber-300">{cb.coreYellow}Y</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenBuildBreakdown(toCommunityBuildRecord(cb))}
                      title="Open Build Breakdown Window"
                      aria-label={`Open breakdown for ${cb.title}`}
                      className="p-1.5 rounded bg-[var(--accent-color)]/15 text-[var(--accent-color)] hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleImportCommunity(cb)}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-white/[0.08] text-white hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3 h-3" aria-hidden="true" />
                      <span>Save Copy</span>
                    </button>
                  </div>
                </div>

                {/* Key Gear & Weapon Auto-Icons Strip */}
                {keyPieces.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {keyPieces.slice(0, 4).map((pieceName) => {
                      const meta = findCatalogWeaponMeta(pieceName);
                      return (
                        <div
                          key={pieceName}
                          className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-black/35 border border-white/[0.07] max-w-[165px]"
                        >
                          <Division2AutoIcon
                            name={pieceName}
                            category={meta?.category}
                            slot={meta?.slot ?? meta?.subtype}
                            rarity={meta?.rarity}
                            size="xs"
                          />
                          <span className="text-[10px] text-slate-200 truncate">
                            {pieceName}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="text-[10.5px] text-slate-400 leading-snug line-clamp-2">
                  {cb.gearSummary}
                </p>
              </article>
            );
          })}
        </div>
        );
      })()}
    </div>
  );
}
