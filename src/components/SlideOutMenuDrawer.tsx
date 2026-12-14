import React, { useMemo, useState } from 'react';
import {
  X,
  Users,
  UserCog,
  LogOut,
  Share2,
  UserPlus,
  Check,
  Star,
  Download,
  Copy,
  Trophy,
  Crosshair,
  Gamepad2,
  ChevronRight,
  ArrowLeft,
  Radio,
} from 'lucide-react';
import { FAVORITE_ACTIVITY_OPTIONS } from '../data';
import { DiscordUnlinkedCard } from './DiscordUnlinkedCard';
import { Division2AutoIcon } from './Division2AutoIcon';

const DISCORD_ACTIVITY_PRESETS = [
  'In Free Roam — Washington D.C.',
  'Farming Countdown',
  'Running Incursion / Raid',
  'Dark Zone Patrol',
  'Legendary Stronghold',
  'Inspecting Builds in LootWatch',
] as const;
import type {
  AgentProfile,
  ArcadeGameType,
  ArcadeRecord,
  BuildRecord,
  FeaturedProfileItem,
  FriendRecord,
  SharedBuildRecord,
  WishlistRecord,
} from '../types/lootwatch';

interface SlideOutMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  authLoading: boolean;
  syncError: string | null;
  profile: AgentProfile;
  builds: BuildRecord[];
  wishlist: WishlistRecord[];
  friends: FriendRecord[];
  sharedBuilds: SharedBuildRecord[];
  arcadeRecords: ArcadeRecord[];
  preselectedShareBuild: BuildRecord | null;
  onLinkDiscord: () => void;
  onSignOut: () => void;
  onUpdateProfile: (profile: AgentProfile) => Promise<void>;
  onAddFriend: (codeOrUsername: string) => Promise<{ error?: string }>;
  onAcceptFriend: (friendshipId: string) => Promise<void>;
  onRemoveFriend: (friendshipId: string) => Promise<void>;
  onShareBuild: (
    friend: FriendRecord,
    build: BuildRecord,
    message?: string
  ) => Promise<void>;
  onImportSharedBuild: (build: BuildRecord) => Promise<void>;
  onChallengeFriend: (friend: FriendRecord, gameType: ArcadeGameType) => void;
  discordRichPresenceEnabled: boolean;
  discordActivityStatus: string;
  onChangeDiscordActivity: (status: string) => void;
}

export function SlideOutMenuDrawer({
  isOpen,
  onClose,
  isLoggedIn,
  authLoading,
  syncError,
  profile,
  builds,
  wishlist,
  friends,
  sharedBuilds,
  arcadeRecords,
  preselectedShareBuild,
  onLinkDiscord,
  onSignOut,
  onUpdateProfile,
  onAddFriend,
  onAcceptFriend,
  onRemoveFriend,
  onShareBuild,
  onImportSharedBuild,
  onChallengeFriend,
  discordRichPresenceEnabled,
  discordActivityStatus,
  onChangeDiscordActivity,
}: SlideOutMenuDrawerProps) {
  const [accountTab, setAccountTab] = useState<'friends' | 'customize'>('friends');
  const [newFriendName, setNewFriendName] = useState('');
  const [friendFeedback, setFriendFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedBuildId, setSelectedBuildId] = useState<string>(
    preselectedShareBuild?.id ?? builds[0]?.id ?? ''
  );
  const [shareNote, setShareNote] = useState('');
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen && preselectedShareBuild) {
      setAccountTab('friends');
      setSelectedBuildId(preselectedShareBuild.id);
    }
  }, [isOpen, preselectedShareBuild]);

  const activeShareBuild = useMemo(() => {
    if (preselectedShareBuild) return preselectedShareBuild;
    return builds.find((b) => b.id === selectedBuildId) ?? builds[0] ?? null;
  }, [preselectedShareBuild, builds, selectedBuildId]);

  const featuredCandidates = useMemo<FeaturedProfileItem[]>(() => {
    const fromBuilds: FeaturedProfileItem[] = builds.map((b) => ({
      id: `build:${b.id}`,
      name: b.name,
      source: 'build',
      category: `${b.role} Build`,
      subtitle: `${b.core_red}R/${b.core_blue}B/${b.core_yellow}Y · ${b.specialization}`,
    }));
    const fromWishlist: FeaturedProfileItem[] = wishlist.map((w) => ({
      id: `wish:${w.id}`,
      name: w.item_name,
      source: 'wishlist',
      category: w.category,
      subtitle: w.acquired ? 'Wishlist · Acquired' : 'Wishlist Target',
    }));
    return [...fromBuilds, ...fromWishlist];
  }, [builds, wishlist]);

  const arcadeRecordByFriendId = useMemo(() => {
    const map = new Map<string, ArcadeRecord>();
    for (const rec of arcadeRecords) {
      map.set(rec.friend_id, rec);
    }
    return map;
  }, [arcadeRecords]);

  const selectedFriend = useMemo(
    () => friends.find((f) => f.id === selectedFriendId) ?? null,
    [friends, selectedFriendId]
  );

  const selectedFriendBuilds = useMemo(() => {
    if (!selectedFriend) return [];
    return sharedBuilds.filter(
      (sb) =>
        sb.sender_id === selectedFriend.friend_user_id ||
        sb.recipient_id === selectedFriend.friend_user_id
    );
  }, [selectedFriend, sharedBuilds]);

  if (!isOpen) return null;

  const handleFriendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    setFriendFeedback(null);
    const res = await onAddFriend(newFriendName.trim());
    if (res.error) {
      setFriendFeedback(res.error);
    } else {
      setNewFriendName('');
      setFriendFeedback('Friend request sent.');
      window.setTimeout(() => setFriendFeedback(null), 2500);
    }
  };

  const handleCopyFriendCode = () => {
    if (!profile.friend_code) return;
    void navigator.clipboard?.writeText(profile.friend_code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSendBuild = async (friend: FriendRecord) => {
    if (!activeShareBuild) return;
    await onShareBuild(friend, activeShareBuild, shareNote);
    setShareNote('');
    setShareToast(`Shared "${activeShareBuild.name}" with ${friend.display_name}`);
    window.setTimeout(() => setShareToast(null), 2500);
  };

  const toggleShowcasedBuild = (buildId: string) => {
    const exists = profile.showcased_build_ids.includes(buildId);
    const nextIds = exists
      ? profile.showcased_build_ids.filter((id) => id !== buildId)
      : [...profile.showcased_build_ids, buildId];
    void onUpdateProfile({ ...profile, showcased_build_ids: nextIds });
  };

  const toggleFeaturedItem = (candidate: FeaturedProfileItem) => {
    const exists = profile.featured_items.some((f) => f.id === candidate.id);
    if (exists) {
      void onUpdateProfile({
        ...profile,
        featured_items: profile.featured_items.filter((f) => f.id !== candidate.id),
      });
      return;
    }
    if (profile.featured_items.length >= 4) return;
    void onUpdateProfile({
      ...profile,
      featured_items: [...profile.featured_items, candidate],
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account and Friends Drawer"
      className="absolute inset-0 z-30 bg-black/75 flex justify-start"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-[92%] max-w-[392px] h-full bg-[#0F121A] border-r border-white/15 flex flex-col shadow-2xl animate-slide-in-left">
        {/* Drawer Header */}
        <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Users
              className="w-4 h-4 text-[var(--accent-color)] shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-white truncate">
              Account &amp; Friends
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Account and Friends drawer"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Discord Profile Strip or Unlinked Perks Card */}
        <div className="p-3 border-b border-white/10 shrink-0">
          {isLoggedIn ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded object-cover border border-white/15 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded bg-[#5865F2]/25 border border-[#5865F2]/50 flex items-center justify-center text-sm font-bold text-indigo-200 shrink-0">
                    {profile.display_name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {profile.display_name}
                  </div>
                  <div className="text-[10px] text-emerald-400 truncate flex items-center gap-1.5">
                    <span>Discord Linked</span>
                    {profile.friend_code && (
                      <button
                        type="button"
                        onClick={handleCopyFriendCode}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.07] text-slate-200 hover:text-white font-mono text-[9.5px]"
                        title="Copy 6-character Friend Code"
                      >
                        <span>{profile.friend_code}</span>
                        {copiedCode ? (
                          <Check className="w-2.5 h-2.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-2.5 h-2.5 text-slate-400" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium bg-white/[0.06] text-slate-300 hover:text-red-400"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <DiscordUnlinkedCard
              onLinkDiscord={onLinkDiscord}
              loading={authLoading}
              error={syncError}
            />
          )}
        </div>

        {/* Sub-Tabs: Friends & Shared Builds vs Customize Profile */}
        <div className="grid grid-cols-2 border-b border-white/10 bg-black/25 shrink-0">
          <button
            type="button"
            onClick={() => setAccountTab('friends')}
            className={`py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              accountTab === 'friends'
                ? 'border-[var(--accent-color)] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Friends ({friends.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountTab('customize')}
            className={`py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              accountTab === 'customize'
                ? 'border-[var(--accent-color)] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCog className="w-3.5 h-3.5" />
            <span>Customize Profile</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hud-scroll p-3 space-y-3.5">
          {accountTab === 'friends' ? (
            <>
              <form onSubmit={(e) => void handleFriendSubmit(e)} className="space-y-1">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    placeholder="Friend Code (e.g. KYU0XX) or Discord username..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#141824] border border-white/12 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded bg-[var(--accent-color)] text-[#0F1117] text-xs font-semibold flex items-center gap-1 shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                {friendFeedback && (
                  <p className="text-[10.5px] text-amber-300">{friendFeedback}</p>
                )}
              </form>

              {builds.length > 0 && (
                <div className="p-2.5 rounded bg-[#141824] border border-white/10 space-y-1.5">
                  <div className="text-[11px] font-semibold text-white">
                    Share Build to Friend (shared_builds)
                  </div>
                  <select
                    value={activeShareBuild?.id ?? ''}
                    onChange={(e) => setSelectedBuildId(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-[#0D1017] border border-white/12 rounded text-white"
                  >
                    {builds.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.core_red}R/{b.core_blue}B/{b.core_yellow}Y)
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={shareNote}
                    onChange={(e) => setShareNote(e.target.value)}
                    placeholder="Optional note (e.g. Heroic Countdown DPS)"
                    className="w-full px-2 py-1 text-[11px] bg-[#0D1017] border border-white/10 rounded text-white placeholder:text-slate-500"
                  />
                  {shareToast && (
                    <div className="text-[10.5px] text-emerald-400 font-medium">
                      {shareToast}
                    </div>
                  )}
                </div>
              )}

              {selectedFriend ? (
                <section className="space-y-3">
                  {/* Back to Friends List */}
                  <button
                    type="button"
                    onClick={() => setSelectedFriendId(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Squadmates</span>
                  </button>

                  {/* Tapped Friend Profile Header */}
                  {(() => {
                    const rec = arcadeRecordByFriendId.get(selectedFriend.friend_user_id);
                    const bsW = rec?.battleship_wins ?? 0;
                    const bsL = rec?.battleship_losses ?? 0;
                    const tttW = rec?.tictactoe_wins ?? 0;
                    const tttL = rec?.tictactoe_losses ?? 0;
                    const poolW = rec?.pool_wins ?? 0;
                    const poolL = rec?.pool_losses ?? 0;
                    const totalW = bsW + tttW + poolW;
                    const totalL = bsL + tttL + poolL;

                    return (
                      <>
                        <div className="p-3 rounded bg-[#141824] border border-white/12 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {selectedFriend.avatar_url ? (
                                <img
                                  src={selectedFriend.avatar_url}
                                  alt={selectedFriend.display_name}
                                  referrerPolicy="no-referrer"
                                  className="w-9 h-9 rounded object-cover border border-white/15 shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded bg-white/[0.08] border border-white/15 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                  {selectedFriend.display_name.slice(0, 1).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      selectedFriend.is_playing_division_2
                                        ? 'bg-emerald-400'
                                        : 'bg-slate-600'
                                    }`}
                                  />
                                  <span className="text-xs font-bold text-white truncate">
                                    {selectedFriend.display_name}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {selectedFriend.friend_code
                                    ? `#${selectedFriend.friend_code}`
                                    : `@${selectedFriend.username}`}
                                  {selectedFriend.favorite_activity &&
                                    ` · ${selectedFriend.favorite_activity}`}
                                </div>
                              </div>
                            </div>

                            <div className="px-2 py-1 rounded bg-[#0C0F17] border border-white/12 font-mono tabular-nums text-[10.5px] font-bold shrink-0">
                              <span className="text-emerald-400">{totalW}W</span>
                              <span className="text-slate-500"> - </span>
                              <span className="text-amber-400">{totalL}L</span>
                            </div>
                          </div>

                          {selectedFriend.active_build_name && (
                            <div className="text-[10.5px] text-slate-300 pt-1 border-t border-white/[0.07]">
                              Active Build:{' '}
                              <span className="text-white font-semibold">
                                {selectedFriend.active_build_name}
                              </span>
                            </div>
                          )}

                          {activeShareBuild && selectedFriend.status === 'accepted' && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => void handleSendBuild(selectedFriend)}
                                className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] font-semibold bg-white/[0.08] text-white hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>Send "{activeShareBuild.name}"</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Queue Arcade Head-to-Head Breakdown Card */}
                        <div className="p-3 rounded bg-[#121622] border border-[#FF6B00]/35 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                              <Trophy
                                className="w-3.5 h-3.5 text-[#FF8C3A] shrink-0"
                                aria-hidden="true"
                              />
                              <span>Queue Arcade Head-to-Head</span>
                            </div>
                            <span className="text-[9.5px] font-mono text-slate-400">
                              {isLoggedIn ? 'Realtime Sync' : 'Local Save'}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {/* 8-Bit Battleship (SHD Naval Command) */}
                            <div className="px-2.5 py-2 rounded bg-[#0B0E16] border border-white/10 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                  <Crosshair className="w-3 h-3 text-[#FF6B00] shrink-0" />
                                  <span className="truncate">8-Bit Battleship</span>
                                </div>
                                <div className="text-[10px] font-mono tabular-nums mt-0.5">
                                  <span className="text-slate-400 mr-1.5">SHD Naval</span>
                                  <span className="text-emerald-400 font-bold">{bsW}W</span>
                                  <span className="text-slate-500"> - </span>
                                  <span className="text-rose-400 font-bold">{bsL}L</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onChallengeFriend(selectedFriend, 'battleship');
                                }}
                                className="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold bg-[#FF6B00] hover:bg-[#ff7f24] text-[#0F1117] transition-colors"
                              >
                                Challenge
                              </button>
                            </div>

                            {/* 8-Bit Tic-Tac-Toe (ISAC Grid) */}
                            <div className="px-2.5 py-2 rounded bg-[#0B0E16] border border-white/10 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                  <Gamepad2 className="w-3 h-3 text-cyan-400 shrink-0" />
                                  <span className="truncate">8-Bit Tic-Tac-Toe</span>
                                </div>
                                <div className="text-[10px] font-mono tabular-nums mt-0.5">
                                  <span className="text-slate-400 mr-1.5">ISAC Grid</span>
                                  <span className="text-emerald-400 font-bold">{tttW}W</span>
                                  <span className="text-slate-500"> - </span>
                                  <span className="text-rose-400 font-bold">{tttL}L</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onChallengeFriend(selectedFriend, 'tictactoe');
                                }}
                                className="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold bg-cyan-500/20 hover:bg-cyan-400 text-cyan-200 hover:text-[#0F1117] border border-cyan-400/45 transition-colors"
                              >
                                Challenge
                              </button>
                            </div>

                            {/* 3D Pixel 8-Ball Pool (SHD Billiards) */}
                            <div className="px-2.5 py-2 rounded bg-[#0B0E16] border border-white/10 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                  <Gamepad2 className="w-3 h-3 text-emerald-400 shrink-0" />
                                  <span className="truncate">3D Pixel 8-Ball Pool</span>
                                </div>
                                <div className="text-[10px] font-mono tabular-nums mt-0.5">
                                  <span className="text-slate-400 mr-1.5">SHD Billiards</span>
                                  <span className="text-emerald-400 font-bold">{poolW}W</span>
                                  <span className="text-slate-500"> - </span>
                                  <span className="text-rose-400 font-bold">{poolL}L</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onChallengeFriend(selectedFriend, 'pool');
                                }}
                                className="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-[#0F1117] border border-emerald-400/45 transition-colors"
                              >
                                Challenge
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Builds Shared With This Friend */}
                        <div className="space-y-1.5">
                          <h3 className="text-[11px] font-semibold text-slate-300">
                            Builds Exchanged ({selectedFriendBuilds.length})
                          </h3>
                          {selectedFriendBuilds.length === 0 ? (
                            <p className="text-[11px] text-slate-500 py-1">
                              No builds shared with {selectedFriend.display_name} yet.
                            </p>
                          ) : (
                            selectedFriendBuilds.map((sb) => (
                              <div
                                key={sb.id}
                                className="p-2.5 rounded bg-[#141720] border border-white/10 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-white truncate">
                                    {sb.build_snapshot.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void onImportSharedBuild(sb.build_snapshot)}
                                    className="flex items-center gap-1 text-[10px] font-semibold text-[var(--accent-color)] hover:underline shrink-0"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>Save</span>
                                  </button>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {sb.sender_name} → {sb.recipient_name} ·{' '}
                                  {sb.build_snapshot.specialization}
                                </div>
                                {sb.message && (
                                  <p className="text-[10.5px] text-slate-300">{sb.message}</p>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </>
                    );
                  })()}
                </section>
              ) : (
                <>
                  <section className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold text-slate-300">
                        SHD Squadmates
                      </h3>
                      <span className="text-[9.5px] text-slate-500">
                        Tap friend for profile &amp; Arcade
                      </span>
                    </div>
                    {friends.map((friend) => {
                      const rec = arcadeRecordByFriendId.get(friend.friend_user_id);
                      const totalWins =
                        (rec?.battleship_wins ?? 0) +
                        (rec?.tictactoe_wins ?? 0) +
                        (rec?.pool_wins ?? 0);
                      const totalLosses =
                        (rec?.battleship_losses ?? 0) +
                        (rec?.tictactoe_losses ?? 0) +
                        (rec?.pool_losses ?? 0);

                      return (
                        <div
                          key={friend.id}
                          className="p-2.5 rounded bg-[#141720] border border-white/10 hover:border-white/20 transition-colors flex items-center justify-between gap-2"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedFriendId(friend.id)}
                            className="flex-1 min-w-0 text-left group"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  friend.is_playing_division_2
                                    ? 'bg-emerald-400'
                                    : 'bg-slate-600'
                                }`}
                                title={
                                  friend.is_playing_division_2
                                    ? 'Online in Division 2'
                                    : 'Offline'
                                }
                              />
                              <span className="text-xs font-semibold text-white group-hover:text-[#FF8C3A] transition-colors truncate">
                                {friend.display_name}
                              </span>
                              {/* Crisp SHD Tactical Head-to-Head W-L Badge */}
                              <span
                                title={`Queue Arcade Record vs ${friend.display_name}: ${totalWins} Wins, ${totalLosses} Losses`}
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#0B0E16] border border-white/12 font-mono tabular-nums text-[9.5px] font-bold shrink-0"
                              >
                                <span className="text-emerald-400">{totalWins}W</span>
                                <span className="text-slate-500">-</span>
                                <span className="text-amber-400">{totalLosses}L</span>
                              </span>
                              {friend.status === 'pending' && (
                                <span className="text-[9px] font-mono text-amber-300 shrink-0">
                                  {friend.is_incoming ? 'Incoming' : 'Pending'}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                              <span className="truncate">
                                {friend.friend_code
                                  ? `#${friend.friend_code}`
                                  : `@${friend.username}`}
                                {friend.favorite_activity && ` · ${friend.favorite_activity}`}
                              </span>
                              <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-slate-300 shrink-0" />
                            </div>
                          </button>

                          {friend.status === 'pending' && friend.is_incoming ? (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => void onAcceptFriend(friend.id)}
                                className="px-2 py-1 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-[#0F1117]"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => void onRemoveFriend(friend.id)}
                                className="px-2 py-1 rounded text-[10px] font-medium bg-white/[0.06] text-slate-400 hover:text-red-400"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!activeShareBuild || friend.status === 'pending'}
                              onClick={() => void handleSendBuild(friend)}
                              className="shrink-0 flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-white/[0.08] text-white hover:bg-[var(--accent-color)] hover:text-[#0F1117] disabled:opacity-40"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>Send</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </section>

                  <section className="space-y-1.5">
                    <h3 className="text-[11px] font-semibold text-slate-300">
                      Shared Builds ({sharedBuilds.length})
                    </h3>
                    {sharedBuilds.length === 0 ? (
                      <p className="text-[11px] text-slate-500 py-1.5">
                        Builds sent or received via shared_builds appear here live.
                      </p>
                    ) : (
                      sharedBuilds.map((sb) => (
                        <div
                          key={sb.id}
                          className="p-2.5 rounded bg-[#141720] border border-white/10 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white truncate">
                              {sb.build_snapshot.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => void onImportSharedBuild(sb.build_snapshot)}
                              className="flex items-center gap-1 text-[10px] font-semibold text-[var(--accent-color)] hover:underline shrink-0"
                            >
                              <Download className="w-3 h-3" />
                              <span>Save</span>
                            </button>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {sb.sender_name} → {sb.recipient_name} ·{' '}
                            {sb.build_snapshot.specialization}
                          </div>
                          {sb.message && (
                            <p className="text-[10.5px] text-slate-300">{sb.message}</p>
                          )}
                        </div>
                      ))
                    )}
                  </section>
                </>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {/* Live Discord Rich Presence Activity Status Selector */}
              <section className="p-2.5 rounded bg-[#121622] border border-indigo-400/35 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Radio className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>Discord Rich Presence Status</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold uppercase ${
                      discordRichPresenceEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-slate-700/60 text-slate-400 border border-white/10'
                    }`}
                  >
                    {discordRichPresenceEnabled ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Shown under <span className="text-slate-200 font-medium">Playing The Division 2</span> in Discord while the game is running.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DISCORD_ACTIVITY_PRESETS.map((status) => {
                    const active = discordActivityStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => onChangeDiscordActivity(status)}
                        className={`px-2 py-1 rounded text-[10px] font-medium transition-colors border text-left ${
                          active
                            ? 'bg-indigo-500 text-white border-indigo-300 font-semibold'
                            : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white hover:border-indigo-400/45'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold text-white">
                  Favorite Activity Tag
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {FAVORITE_ACTIVITY_OPTIONS.map((activity) => {
                    const active = profile.favorite_activity === activity;
                    return (
                      <button
                        key={activity}
                        type="button"
                        onClick={() =>
                          void onUpdateProfile({
                            ...profile,
                            favorite_activity: activity,
                          })
                        }
                        className={`px-2 py-1 rounded text-[10.5px] font-medium transition-colors border ${
                          active
                            ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)] font-semibold'
                            : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {activity}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold text-white">
                  Showcased Builds (from Workbench)
                </h3>
                <div className="space-y-1.5">
                  {builds.map((b) => {
                    const active = profile.showcased_build_ids.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleShowcasedBuild(b.id)}
                        className={`w-full p-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[var(--accent-color)]/12 border-[var(--accent-color)]/60'
                            : 'bg-[#141720] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Division2AutoIcon
                            name={b.specialization}
                            category="specialization"
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {b.name}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {b.role} · {b.core_red}R/{b.core_blue}B/{b.core_yellow}Y
                            </div>
                          </div>
                        </div>
                        <Star
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active
                              ? 'text-[var(--accent-color)] fill-current'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white">
                    Featured Items ({profile.featured_items.length}/4)
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    Builds &amp; Wishlist only
                  </span>
                </div>
                <div className="space-y-1.5">
                  {featuredCandidates.map((cand) => {
                    const selected = profile.featured_items.some(
                      (f) => f.id === cand.id
                    );
                    const disabled = !selected && profile.featured_items.length >= 4;
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleFeaturedItem(cand)}
                        className={`w-full px-2.5 py-2 rounded border text-left flex items-center justify-between gap-2 transition-colors disabled:opacity-40 ${
                          selected
                            ? 'bg-emerald-500/12 border-emerald-500/45'
                            : 'bg-[#141720] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {cand.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {cand.source === 'build' ? 'Saved Build' : 'Wishlist'} ·{' '}
                            {cand.subtitle}
                          </div>
                        </div>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

