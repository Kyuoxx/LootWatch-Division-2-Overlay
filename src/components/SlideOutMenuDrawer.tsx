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
  Shield,
  Zap,
  Heart,
  Search,
} from 'lucide-react';
import { FULL_DIVISION2_CATALOG } from '../data';
import { isArmorItem, isWeaponItem } from '../data/itemDetailEnricher';
import { DiscordUnlinkedCard } from './DiscordUnlinkedCard';
import { Division2AutoIcon } from './Division2AutoIcon';

const ROLE_OPTIONS: Array<{
  id: 'Tank' | 'DPS' | 'Support' | 'Healer';
  label: string;
  activeClass: string;
  badgeClass: string;
}> = [
  {
    id: 'Tank',
    label: 'Tank',
    activeClass: 'bg-sky-500 text-[#090D16] border-sky-300 font-semibold',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/40',
  },
  {
    id: 'DPS',
    label: 'DPS',
    activeClass: 'bg-rose-500 text-white border-rose-300 font-semibold',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/40',
  },
  {
    id: 'Support',
    label: 'Support',
    activeClass: 'bg-amber-400 text-[#090D16] border-amber-200 font-semibold',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
  },
  {
    id: 'Healer',
    label: 'Healer',
    activeClass: 'bg-emerald-400 text-[#090D16] border-emerald-200 font-semibold',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
  },
];

import {
  formatCoopDuration,
  loadSquadStats,
  recordCoopTick,
  type SquadmateCoopStat,
} from '../lib/squadTracker';
import { deleteSharedBuild, updateProfileBannerMeta } from '../services/supabase';

const BANNER_THEMES: Array<{
  id: string;
  label: string;
  swatch: string;
  bgClass: string;
}> = [
  { id: 'obsidian', label: 'Obsidian', swatch: '#0B0E16', bgClass: 'bg-gradient-to-br from-[#0F131D] to-[#0A0C12]' },
  { id: 'shd', label: 'SHD Ember', swatch: '#FF6B00', bgClass: 'bg-gradient-to-br from-[#2B1406] via-[#170F0A] to-[#0A0C12]' },
  { id: 'rogue', label: 'Rogue Crimson', swatch: '#EF4444', bgClass: 'bg-gradient-to-br from-[#2A0B10] via-[#180C10] to-[#0A0C12]' },
  { id: 'frost', label: 'White Tusk Frost', swatch: '#38BDF8', bgClass: 'bg-gradient-to-br from-[#0B1F30] via-[#0F1622] to-[#090C12]' },
  { id: 'emerald', label: 'SHD Tech', swatch: '#10B981', bgClass: 'bg-gradient-to-br from-[#08221A] via-[#0C1714] to-[#090C12]' },
  { id: 'gold', label: 'Division Gold', swatch: '#F59E0B', bgClass: 'bg-gradient-to-br from-[#261B07] via-[#16120B] to-[#090C12]' },
  { id: 'hunter', label: 'Hunter Violet', swatch: '#A855F7', bgClass: 'bg-gradient-to-br from-[#1E0F2D] via-[#130D1B] to-[#090C12]' },
];

const PRESET_PINNED_TAGS: string[] = [
  'DPS Main',
  'Raid Ready',
  'Incursion',
  'DZ Hunter',
  'Solo',
  'Speedrunner',
  'Loot Goblin',
  'Sherpa',
  'LFG',
  'Chill',
  'Theorycrafter',
  'Hardcore',
];

function ProfileAppTagBadge({ tag }: { tag?: 'DEV' | 'TESTER' | null }) {
  if (tag === 'DEV') {
    return (
      <span className="px-1.5 py-0.2 rounded bg-[#FF6B00]/20 border border-[#FF6B00]/60 text-[#FF9447] text-[8.5px] font-mono font-bold uppercase tracking-wider shrink-0">
        DEV
      </span>
    );
  }
  if (tag === 'TESTER') {
    return (
      <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 border border-cyan-400/55 text-cyan-200 text-[8.5px] font-mono font-bold uppercase tracking-wider shrink-0">
        TESTER
      </span>
    );
  }
  return null;
}

function RoleIcon({ role, className = 'w-3 h-3' }: { role: string; className?: string }) {
  switch (role) {
    case 'Tank':
      return <Shield className={className} aria-hidden="true" />;
    case 'DPS':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'Support':
      return <Zap className={className} aria-hidden="true" />;
    case 'Healer':
      return <Heart className={className} aria-hidden="true" />;
    default:
      return <Crosshair className={className} aria-hidden="true" />;
  }
}

function formatTimeAgo(iso?: string): string | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60_000));
  if (diffMin < 2) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function getFriendPresence(friend: FriendRecord): {
  isTrulyOnline: boolean;
  label: string;
  dotClass: string;
} {
  const act = friend.current_activity?.trim() ?? '';
  const actLower = act.toLowerCase();
  const lastMs = friend.last_played_at ? Date.parse(friend.last_played_at) : NaN;
  const isFresh = Number.isFinite(lastMs) ? Date.now() - lastMs <= 15 * 60_000 : false;
  const ago = formatTimeAgo(friend.last_played_at);

  if (isFresh && (actLower.includes('mobile') || actLower.includes('android'))) {
    return { isTrulyOnline: true, label: 'On Mobile App', dotClass: 'bg-sky-400' };
  }
  if (friend.is_playing_division_2 && isFresh) {
    return {
      isTrulyOnline: true,
      label: act ? `Playing · ${act}` : 'Playing The Division 2',
      dotClass: 'bg-emerald-400',
    };
  }
  if (isFresh && act) {
    return { isTrulyOnline: true, label: `In App · ${act}`, dotClass: 'bg-amber-400' };
  }
  return {
    isTrulyOnline: false,
    label: ago ? `Last seen ${ago}` : 'Offline',
    dotClass: 'bg-rose-500',
  };
}

function formatFriendLiveActivity(friend: FriendRecord): string | null {
  const p = getFriendPresence(friend);
  return p.label;
}

import type {
  AgentProfile,
  ArcadeGameType,
  ArcadeRecord,
  BuildRecord,
  DivisionCatalogItem,
  FavoriteRole,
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
  discordActivityDetail?: string;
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
  discordActivityDetail,
}: SlideOutMenuDrawerProps) {
  const [accountTab, setAccountTab] = useState<'friends' | 'shared' | 'customize'>('friends');
  const [newFriendName, setNewFriendName] = useState('');
  const [friendFeedback, setFriendFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedBuildId, setSelectedBuildId] = useState<string>(
    preselectedShareBuild?.id ?? builds[0]?.id ?? ''
  );
  const [shareNote, setShareNote] = useState('');
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [weaponQuery, setWeaponQuery] = useState('');
  const [gearQuery, setGearQuery] = useState('');
  const [weaponPickerOpen, setWeaponPickerOpen] = useState(false);
  const [gearPickerOpen, setGearPickerOpen] = useState(false);
  const [squadStats, setSquadStats] = useState<Record<string, SquadmateCoopStat>>(() =>
    loadSquadStats()
  );
  const [dismissedSharedIds, setDismissedSharedIds] = useState<string[]>([]);
  const [ubisoftDraft, setUbisoftDraft] = useState<string>(profile.ubisoft_connect ?? '');
  const [bannerTheme, setBannerTheme] = useState<string>(profile.banner_theme ?? 'obsidian');
  const [pinnedTags, setPinnedTags] = useState<string[]>(profile.pinned_tags ?? []);
  const [profileSaveMsg, setProfileSaveMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setUbisoftDraft(profile.ubisoft_connect ?? '');
  }, [profile.ubisoft_connect]);
  React.useEffect(() => {
    if (profile.banner_theme) setBannerTheme(profile.banner_theme);
  }, [profile.banner_theme]);
  React.useEffect(() => {
    if (profile.pinned_tags) setPinnedTags(profile.pinned_tags);
  }, [profile.pinned_tags]);

  // Automatically record co-op squad sessions when you & accepted friends play Division 2 together.
  React.useEffect(() => {
    if (!isLoggedIn || !profile.is_playing_division_2) return;
    const tick = () => {
      const playingTogether = friends
        .filter((f) => f.status === 'accepted' && getFriendPresence(f).isTrulyOnline && f.is_playing_division_2)
        .map((f) => ({ friendUserId: f.friend_user_id, displayName: f.display_name }));
      if (playingTogether.length > 0) {
        setSquadStats(recordCoopTick(playingTogether, 1));
      }
    };
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [isLoggedIn, profile.is_playing_division_2, friends]);

  const activeBannerTheme =
    BANNER_THEMES.find((t) => t.id === bannerTheme) ?? BANNER_THEMES[0];

  const profileStorageKey = `lootwatch_agent_showcase_v1_${profile.id || 'guest'}`;
  const [agentShowcase, setAgentShowcase] = useState<{
    border: string;
    favoriteActivity: string;
    favoriteBuild: string;
    recentActivities: Array<{ activity: string; at: string }>;
  }>(() => {
    try {
      const raw = localStorage.getItem(profileStorageKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      border: 'accent',
      favoriteActivity: 'Countdown',
      favoriteBuild: '',
      recentActivities: [],
    };
  });

  // Automatically log real detected in-game activities ONLY when genuinely playing The Division 2.
  React.useEffect(() => {
    if (!isLoggedIn || !profile.is_playing_division_2) return;
    const raw = (discordActivityStatus || '').trim();
    if (
      !raw ||
      /^(offline|paused|in main menu|idle|waiting|in app|matchmaking queue)/i.test(raw)
    ) {
      return;
    }
    const label = discordActivityDetail?.trim()
      ? `${raw} — ${discordActivityDetail.trim()}`
      : raw;
    setAgentShowcase((prev) => {
      if (prev.recentActivities[0]?.activity === label) return prev;
      const next = {
        ...prev,
        recentActivities: [
          {
            activity: label,
            at: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
          ...prev.recentActivities.slice(0, 9),
        ],
      };
      try {
        localStorage.setItem(profileStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [
    isLoggedIn,
    profile.is_playing_division_2,
    discordActivityStatus,
    discordActivityDetail,
    profileStorageKey,
  ]);

  const updateShowcase = (
    patch: Partial<{
      border: string;
      favoriteActivity: string;
      favoriteBuild: string;
      recentActivities: Array<{ activity: string; at: string }>;
    }>
  ) => {
    setAgentShowcase((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(profileStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const PROFILE_BORDERS: Array<{ id: string; label: string; ring: string; swatch: string }> = [
    { id: 'accent', label: 'Theme', ring: 'border-[var(--accent-color)]/70', swatch: 'var(--accent-color)' },
    { id: 'exotic', label: 'Exotic', ring: 'border-[#FF6B00]', swatch: '#FF6B00' },
    { id: 'crimson', label: 'Rogue', ring: 'border-red-500', swatch: '#EF4444' },
    { id: 'cyan', label: 'Hunter', ring: 'border-cyan-400', swatch: '#22D3EE' },
    { id: 'emerald', label: 'Set', ring: 'border-emerald-400', swatch: '#34D399' },
    { id: 'purple', label: 'Proto', ring: 'border-purple-400', swatch: '#C084FC' },
    { id: 'gold', label: 'Gold', ring: 'border-amber-400', swatch: '#FBBF24' },
  ];
  const ACTIVITY_OPTIONS = [
    'Countdown',
    'The Summit',
    'Raids (Dark Hours / Iron Horse)',
    'Incursions (Paradise Lost)',
    'Dark Zone',
    'Open World / Control Points',
    'Legendary Missions',
    'Descent',
  ];
  const activeBorderMeta =
    PROFILE_BORDERS.find((b) => b.id === agentShowcase.border) ?? PROFILE_BORDERS[0];

  const catalogByName = useMemo(() => {
    const map = new Map<string, DivisionCatalogItem>();
    for (const item of FULL_DIVISION2_CATALOG) {
      map.set(item.name.toLowerCase(), item);
    }
    return map;
  }, []);

  const weaponCatalog = useMemo(
    () => FULL_DIVISION2_CATALOG.filter(isWeaponItem),
    []
  );
  const gearCatalog = useMemo(
    () => FULL_DIVISION2_CATALOG.filter(isArmorItem),
    []
  );

  const filteredWeapons = useMemo(() => {
    const q = weaponQuery.trim().toLowerCase();
    const list = q
      ? weaponCatalog.filter(
          (w) =>
            w.name.toLowerCase().includes(q) ||
            w.subtype.toLowerCase().includes(q) ||
            w.rarity.toLowerCase().includes(q)
        )
      : weaponCatalog;
    return list.slice(0, 24);
  }, [weaponCatalog, weaponQuery]);

  const filteredGear = useMemo(() => {
    const q = gearQuery.trim().toLowerCase();
    const list = q
      ? gearCatalog.filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            g.subtype.toLowerCase().includes(q) ||
            (g.slot?.toLowerCase().includes(q) ?? false) ||
            g.rarity.toLowerCase().includes(q)
        )
      : gearCatalog;
    return list.slice(0, 24);
  }, [gearCatalog, gearQuery]);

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

        {/* Discord Profile Banner Strip (Border frames avatar AND name cleanly) */}
        <div className="p-2.5 border-b border-white/10 shrink-0">
          {isLoggedIn ? (
            <div className={`space-y-2 rounded-md border-2 p-2.5 ${activeBannerTheme.bgClass} ${activeBorderMeta.ring}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    referrerPolicy="no-referrer"
                    className={`w-10 h-10 rounded-md object-cover border shrink-0 ${activeBorderMeta.ring}`}
                  />
                ) : (
                  <div
                    className={`w-10 h-10 rounded-md bg-[#5865F2]/25 border flex items-center justify-center text-sm font-bold text-indigo-200 shrink-0 ${activeBorderMeta.ring}`}
                  >
                    {profile.display_name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-semibold text-white truncate">
                      {profile.display_name}
                    </span>
                    <ProfileAppTagBadge tag={profile.app_tag} />
                  </div>
                  {(ubisoftDraft.trim() || profile.ubisoft_connect) && (
                    <div className="text-[9.5px] font-mono text-sky-300/90 truncate">
                      Ubi: {ubisoftDraft.trim() || profile.ubisoft_connect}
                    </div>
                  )}
                  <div
                    className={`text-[10px] truncate flex items-center gap-1.5 ${
                      profile.is_playing_division_2
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className="truncate">
                      {profile.is_playing_division_2 &&
                      discordActivityStatus &&
                      !/^(offline|paused|in main menu|idle|waiting|in app|matchmaking queue)/i.test(
                        discordActivityStatus.trim()
                      )
                        ? discordActivityDetail?.trim()
                          ? `${discordActivityStatus} — ${discordActivityDetail.trim()}`
                          : discordActivityStatus
                        : 'In App · Online'}
                    </span>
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

            {/* Compact read-only Favorites & Pinned Tags badge strip */}
            {(agentShowcase.favoriteActivity ||
              agentShowcase.favoriteBuild ||
              pinnedTags.length > 0) && (
              <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/[0.07] text-[9.5px] text-slate-300">
                <span className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 truncate max-w-[155px]">
                  Fav: <strong className="text-white">{agentShowcase.favoriteActivity}</strong>
                </span>
                {agentShowcase.favoriteBuild && (
                  <span className="px-1.5 py-0.5 rounded bg-[var(--accent-color)]/15 border border-[var(--accent-color)]/35 text-[var(--accent-color)] truncate max-w-[140px]">
                    {agentShowcase.favoriteBuild}
                  </span>
                )}
                {pinnedTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 rounded bg-black/40 border border-white/15 text-[8.5px] font-mono font-semibold text-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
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
                    const tetrisW = rec?.tetris_wins ?? 0;
                    const tetrisL = rec?.tetris_losses ?? 0;
                    const c4W = rec?.connect4_wins ?? 0;
                    const c4L = rec?.connect4_losses ?? 0;
                    const totalW = bsW + tttW + poolW + tetrisW + c4W;
                    const totalL = bsL + tttL + poolL + tetrisL + c4L;

                    const liveActivity = formatFriendLiveActivity(selectedFriend);
                    const roleMeta = ROLE_OPTIONS.find(
                      (r) => r.id === selectedFriend.favorite_role
                    );
                    const weaponMeta = selectedFriend.favorite_weapon
                      ? catalogByName.get(selectedFriend.favorite_weapon.toLowerCase())
                      : undefined;
                    const gearMeta = selectedFriend.favorite_gear
                      ? catalogByName.get(selectedFriend.favorite_gear.toLowerCase())
                      : undefined;

                    return (
                      <>
                        <div className="p-3 rounded bg-[#141824] border border-white/12 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="relative shrink-0">
                                {selectedFriend.avatar_url ? (
                                  <img
                                    src={selectedFriend.avatar_url}
                                    alt={selectedFriend.display_name}
                                    referrerPolicy="no-referrer"
                                    className="w-10 h-10 rounded object-cover border border-white/15"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded bg-white/[0.08] border border-white/15 flex items-center justify-center text-sm font-bold text-white">
                                    {selectedFriend.display_name.slice(0, 1).toUpperCase()}
                                  </div>
                                )}
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#141824] ${
                                    getFriendPresence(selectedFriend).dotClass
                                  }`}
                                  title={getFriendPresence(selectedFriend).label}
                                />
                              </div>

                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-white truncate">
                                    {selectedFriend.display_name}
                                  </span>
                                  <ProfileAppTagBadge tag={selectedFriend.app_tag} />
                                  {squadStats[selectedFriend.friend_user_id]?.minutes > 0 && (
                                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[8.5px] font-bold shrink-0">
                                      Played {squadStats[selectedFriend.friend_user_id].sessions}× ·{' '}
                                      {formatCoopDuration(squadStats[selectedFriend.friend_user_id].minutes)}
                                    </span>
                                  )}
                                  {roleMeta && (
                                    <span
                                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-semibold ${roleMeta.badgeClass}`}
                                    >
                                      <RoleIcon role={roleMeta.id} className="w-2.5 h-2.5" />
                                      <span>{roleMeta.label}</span>
                                    </span>
                                  )}
                                </div>
                                {selectedFriend.ubisoft_connect && (
                                  <div className="text-[9.5px] font-mono text-sky-300/90 truncate">
                                    Ubi: {selectedFriend.ubisoft_connect}
                                  </div>
                                )}

                                {(() => {
                                  const fp = getFriendPresence(selectedFriend);
                                  return (
                                    <div
                                      className={`text-[10.5px] font-medium truncate ${
                                        fp.isTrulyOnline && selectedFriend.is_playing_division_2
                                          ? 'text-emerald-400'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {fp.label}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>

                            <div className="px-2 py-1 rounded bg-[#0C0F17] border border-white/12 font-mono tabular-nums text-[10.5px] font-bold shrink-0">
                              <span className="text-emerald-400">{totalW}W</span>
                              <span className="text-slate-500"> - </span>
                              <span className="text-amber-400">{totalL}L</span>
                            </div>
                          </div>

                          {/* Compact Friend Showcase: Favorite Role, Favorite Build, Favorite Activity & Recent Activity */}
                          <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-white/[0.07] text-[10px]">
                            <div className="px-2 py-1 rounded bg-[#0C101A] border border-white/10 min-w-0">
                              <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                Favorite Role
                              </div>
                              <div className="text-[10.5px] font-semibold text-white truncate">
                                {selectedFriend.favorite_role || 'Flexible'}
                              </div>
                            </div>
                            <div className="px-2 py-1 rounded bg-[#0C101A] border border-white/10 min-w-0">
                              <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                Favorite Build
                              </div>
                              <div className="text-[10.5px] font-semibold text-white truncate">
                                {selectedFriend.active_build_name || '—'}
                              </div>
                            </div>
                            <div className="px-2 py-1 rounded bg-[#0C101A] border border-white/10 min-w-0">
                              <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                Favorite Activity
                              </div>
                              <div className="text-[10.5px] font-semibold text-slate-200 truncate">
                                {selectedFriend.favorite_activity || '—'}
                              </div>
                            </div>
                            <div className="px-2 py-1 rounded bg-[#0C101A] border border-white/10 min-w-0">
                              <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                Recent Activity
                              </div>
                              <div className="text-[10px] font-medium text-slate-400 truncate">
                                {selectedFriend.current_activity || 'None logged'}
                              </div>
                            </div>
                          </div>

                          {/* Favorite Weapon & Favorite Gear Showcase directly under friend's name */}
                          {(selectedFriend.favorite_weapon || selectedFriend.favorite_gear) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5 border-t border-white/[0.07]">
                              {selectedFriend.favorite_weapon && (
                                <div className="px-2 py-1.5 rounded bg-[#0C101A] border border-white/10 flex items-center gap-2 min-w-0">
                                  <Division2AutoIcon
                                    name={selectedFriend.favorite_weapon}
                                    category={weaponMeta?.category ?? 'weapon'}
                                    slot={weaponMeta?.slot}
                                    rarity={weaponMeta?.rarity}
                                    remoteUrl={weaponMeta?.iconUrl}
                                    size="xs"
                                    className="shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                      Favorite Weapon
                                    </div>
                                    <div className="text-[10.5px] font-semibold text-white truncate">
                                      {selectedFriend.favorite_weapon}
                                    </div>
                                  </div>
                                </div>
                              )}
                              {selectedFriend.favorite_gear && (
                                <div className="px-2 py-1.5 rounded bg-[#0C101A] border border-white/10 flex items-center gap-2 min-w-0">
                                  <Division2AutoIcon
                                    name={selectedFriend.favorite_gear}
                                    category={gearMeta?.category ?? 'brand'}
                                    slot={gearMeta?.slot}
                                    rarity={gearMeta?.rarity}
                                    remoteUrl={gearMeta?.iconUrl}
                                    size="xs"
                                    className="shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-[8.5px] uppercase tracking-wider text-slate-400">
                                      Favorite Gear
                                    </div>
                                    <div className="text-[10.5px] font-semibold text-white truncate">
                                      {selectedFriend.favorite_gear}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {selectedFriend.active_build_name && (
                            <div className="text-[10.5px] text-slate-300 pt-1 border-t border-white/[0.07]">
                              Active Build:{' '}
                              <span className="text-white font-semibold">
                                {selectedFriend.active_build_name}
                              </span>
                            </div>
                          )}

                          {activeShareBuild && selectedFriend.status === 'accepted' && (
                            <div className="pt-0.5">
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
                            {/* 8-Bit Tetris VS */}
                            <div className="px-2.5 py-2 rounded bg-[#0B0E16] border border-white/10 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                  <Gamepad2 className="w-3 h-3 text-purple-400 shrink-0" />
                                  <span className="truncate">8-Bit Tetris VS</span>
                                </div>
                                <div className="text-[10px] font-mono tabular-nums mt-0.5">
                                  <span className="text-slate-400 mr-1.5">2–4P VS</span>
                                  <span className="text-emerald-400 font-bold">{tetrisW}W</span>
                                  <span className="text-slate-500"> - </span>
                                  <span className="text-rose-400 font-bold">{tetrisL}L</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onChallengeFriend(selectedFriend, 'tetris');
                                }}
                                className="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold bg-purple-500/20 hover:bg-purple-400 text-purple-200 hover:text-[#0F1117] border border-purple-400/45 transition-colors"
                              >
                                Challenge
                              </button>
                            </div>

                            {/* 8-Bit Connect 4 */}
                            <div className="px-2.5 py-2 rounded bg-[#0B0E16] border border-white/10 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                  <Gamepad2 className="w-3 h-3 text-amber-400 shrink-0" />
                                  <span className="truncate">8-Bit Connect 4</span>
                                </div>
                                <div className="text-[10px] font-mono tabular-nums mt-0.5">
                                  <span className="text-slate-400 mr-1.5">7×6 Drop</span>
                                  <span className="text-emerald-400 font-bold">{c4W}W</span>
                                  <span className="text-slate-500"> - </span>
                                  <span className="text-rose-400 font-bold">{c4L}L</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onChallengeFriend(selectedFriend, 'connect4');
                                }}
                                className="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-[#0F1117] border border-amber-400/45 transition-colors"
                              >
                                Challenge
                              </button>
                            </div>

                            {/* 8-Bit Battleship */}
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

                            {/* 8-Bit Tic-Tac-Toe */}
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

                            {/* 3D Pixel 8-Ball Pool */}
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
                            Builds Exchanged (
                            {selectedFriendBuilds.filter((sb) => !dismissedSharedIds.includes(sb.id)).length}
                            )
                          </h3>
                          {selectedFriendBuilds.filter((sb) => !dismissedSharedIds.includes(sb.id)).length === 0 ? (
                            <p className="text-[11px] text-slate-500 py-1">
                              No builds shared with {selectedFriend.display_name} yet.
                            </p>
                          ) : (
                            selectedFriendBuilds
                              .filter((sb) => !dismissedSharedIds.includes(sb.id))
                              .map((sb) => {
                                const resolvedRecipient =
                                  friends.find((f) => f.friend_user_id === sb.recipient_id)
                                    ?.display_name ||
                                  (sb.recipient_id === selectedFriend.friend_user_id
                                    ? selectedFriend.display_name
                                    : sb.recipient_name);
                                return (
                                  <div
                                    key={sb.id}
                                    className="relative p-2.5 rounded bg-[#141720] border border-white/10 space-y-1"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-white truncate">
                                        {sb.build_snapshot.name}
                                      </span>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => void onImportSharedBuild(sb.build_snapshot)}
                                          className="flex items-center gap-1 text-[10px] font-semibold text-[var(--accent-color)] hover:underline shrink-0"
                                        >
                                          <Download className="w-3 h-3" />
                                          <span>Save</span>
                                        </button>
                                        <button
                                          type="button"
                                          title="Remove exchanged build"
                                          aria-label={`Remove ${sb.build_snapshot.name}`}
                                          onClick={() => {
                                            setDismissedSharedIds((prev) => [...prev, sb.id]);
                                            void deleteSharedBuild(sb.id);
                                          }}
                                          className="p-0.5 rounded text-slate-400 hover:text-rose-300 hover:bg-white/10 transition-colors"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {sb.sender_name} → {resolvedRecipient} ·{' '}
                                      {sb.build_snapshot.specialization}
                                    </div>
                                    {sb.message && (
                                      <p className="text-[10.5px] text-slate-300">{sb.message}</p>
                                    )}
                                  </div>
                                );
                              })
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
                        Tap friend for loadout &amp; Arcade
                      </span>
                    </div>
                    {friends.map((friend) => {
                      const rec = arcadeRecordByFriendId.get(friend.friend_user_id);
                      const totalWins =
                        (rec?.battleship_wins ?? 0) +
                        (rec?.tictactoe_wins ?? 0) +
                        (rec?.pool_wins ?? 0) +
                        (rec?.tetris_wins ?? 0) +
                        (rec?.connect4_wins ?? 0);
                      const totalLosses =
                        (rec?.battleship_losses ?? 0) +
                        (rec?.tictactoe_losses ?? 0) +
                        (rec?.pool_losses ?? 0) +
                        (rec?.tetris_losses ?? 0) +
                        (rec?.connect4_losses ?? 0);
                      const liveActivity = formatFriendLiveActivity(friend);

                      return (
                        <div
                          key={friend.id}
                          className="px-2.5 py-2 rounded bg-[#141720] border border-white/10 hover:border-white/25 transition-colors flex items-center justify-between gap-2"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedFriendId(friend.id)}
                            className="flex-1 min-w-0 flex items-center gap-2 text-left group"
                          >
                            {/* Discord Avatar + Online Status Dot */}
                            <div className="relative shrink-0">
                              {friend.avatar_url ? (
                                <img
                                  src={friend.avatar_url}
                                  alt={friend.display_name}
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 rounded object-cover border border-white/15"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded bg-[#5865F2]/20 border border-white/15 flex items-center justify-center text-xs font-bold text-slate-100">
                                  {friend.display_name.slice(0, 1).toUpperCase()}
                                </div>
                              )}
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#141720] ${getFriendPresence(friend).dotClass}`}
                                title={getFriendPresence(friend).label}
                              />
                            </div>

                            {/* Name + App Tag + Live Division 2 Activity + Arcade W-L + Squad Time */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-semibold text-white group-hover:text-[#FF8C3A] transition-colors truncate">
                                  {friend.display_name}
                                </span>
                                <ProfileAppTagBadge tag={friend.app_tag} />
                                {squadStats[friend.friend_user_id]?.minutes > 0 && (
                                  <span
                                    title={`Co-op time together: ${squadStats[friend.friend_user_id].sessions} session(s)`}
                                    className="px-1 py-0.2 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[8.5px] font-bold shrink-0"
                                  >
                                    {squadStats[friend.friend_user_id].sessions}× ·{' '}
                                    {formatCoopDuration(squadStats[friend.friend_user_id].minutes)}
                                  </span>
                                )}
                                <span
                                  title={`Queue Arcade Record vs ${friend.display_name}: ${totalWins} Wins, ${totalLosses} Losses`}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#0B0E16] border border-white/12 font-mono tabular-nums text-[9px] font-bold shrink-0"
                                >
                                  <span className="text-emerald-400">{totalWins}W</span>
                                  <span className="text-slate-500">-</span>
                                  <span className="text-amber-400">{totalLosses}L</span>
                                </span>
                                {friend.ubisoft_connect && (
                                  <span className="text-[9px] font-mono text-sky-300/80 truncate">
                                    Ubi: {friend.ubisoft_connect}
                                  </span>
                                )}
                                {friend.status === 'pending' && (
                                  <span className="text-[9px] font-mono text-amber-300 shrink-0">
                                    {friend.is_incoming ? 'Incoming' : 'Pending'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] truncate flex items-center gap-1 mt-0.5">
                                {(() => {
                                  const fp = getFriendPresence(friend);
                                  const inGameNow = fp.isTrulyOnline && friend.is_playing_division_2;
                                  return (
                                    <span
                                      className={`truncate ${
                                        inGameNow ? 'text-emerald-400' : 'text-slate-400'
                                      }`}
                                    >
                                      {fp.label}
                                    </span>
                                  );
                                })()}
                                <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-slate-300 shrink-0" />
                              </div>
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
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={friend.status === 'pending'}
                                onClick={() => setSelectedFriendId(friend.id)}
                                title={`Challenge ${friend.display_name} in Queue Arcade`}
                                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-[#FF6B00]/15 text-[#FF8C3A] border border-[#FF6B00]/40 hover:bg-[#FF6B00] hover:text-[#0F1117] transition-colors disabled:opacity-40"
                              >
                                <Gamepad2 className="w-3 h-3" />
                                <span>Play</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                </>
              )}
            </>
          ) : accountTab === 'shared' ? (
            <div className="space-y-3.5">
              {builds.length > 0 && (
                <section className="p-2.5 rounded bg-[#141824] border border-white/10 space-y-2">
                  <div className="text-[11px] font-semibold text-white">
                    Share a Build to Squadmate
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
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {friends.filter((f) => f.status === 'accepted').length === 0 ? (
                      <span className="text-[10px] text-slate-500">
                        Add an accepted friend to share builds.
                      </span>
                    ) : (
                      friends
                        .filter((f) => f.status === 'accepted')
                        .map((friend) => (
                          <button
                            key={friend.id}
                            type="button"
                            disabled={!activeShareBuild}
                            onClick={() => void handleSendBuild(friend)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-[var(--accent-color)]/15 text-[var(--accent-color)] border border-[var(--accent-color)]/35 hover:bg-[var(--accent-color)] hover:text-[#0F1117] transition-colors disabled:opacity-40"
                          >
                            <Share2 className="w-3 h-3" />
                            <span>Send to {friend.display_name}</span>
                          </button>
                        ))
                    )}
                  </div>
                  {shareToast && (
                    <div className="text-[10.5px] text-emerald-400 font-medium">
                      {shareToast}
                    </div>
                  )}
                </section>
              )}

              <section className="space-y-1.5">
                <h3 className="text-[11px] font-semibold text-slate-300">
                  Shared Builds ({sharedBuilds.length})
                </h3>
                {sharedBuilds.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-2">
                    Builds sent or received with your squadmates appear here.
                  </p>
                ) : (
                  sharedBuilds.map((sb) => {
                    const resolvedRecipient =
                      friends.find((f) => f.friend_user_id === sb.recipient_id)
                        ?.display_name || sb.recipient_name;
                    return (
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
                          {sb.sender_name} → {resolvedRecipient} ·{' '}
                          {sb.build_snapshot.specialization}
                        </div>
                        {sb.message && (
                          <p className="text-[10.5px] text-slate-300">{sb.message}</p>
                        )}
                      </div>
                    );
                  })
                )}
              </section>
            </div>
          ) : (
            <div className="space-y-3">
              {/* 1. Identity & Favorites */}
              <section className="p-3 rounded-md bg-[#111520] border border-white/10 space-y-2.5">
                <div className="text-[11px] font-bold text-white tracking-wide">
                  Identity &amp; Favorites
                </div>

                <div className="space-y-1">
                  <label className="block text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Ubisoft Connect Name
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={ubisoftDraft}
                      onChange={(e) => setUbisoftDraft(e.target.value)}
                      placeholder="In-game Ubisoft Connect handle..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded bg-black/45 border border-white/15 text-white text-[10.5px] placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        void (async () => {
                          setProfileSaveMsg(null);
                          const res = await updateProfileBannerMeta(profile.id, {
                            ubisoft_connect: ubisoftDraft,
                          });
                          setProfileSaveMsg(res.error ? res.error : 'Saved!');
                        })();
                      }}
                      className="px-3 py-1.5 rounded bg-[var(--accent-color)] text-[#0A0D14] text-[10.5px] font-bold hover:brightness-110 shrink-0"
                    >
                      Save
                    </button>
                  </div>
                  {profileSaveMsg && (
                    <div className="text-[9.5px] text-emerald-300 font-medium">{profileSaveMsg}</div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <label className="block space-y-1 min-w-0">
                    <span className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                      Favorite Activity
                    </span>
                    <select
                      value={agentShowcase.favoriteActivity}
                      onChange={(e) =>
                        updateShowcase({ favoriteActivity: e.target.value })
                      }
                      className="w-full px-2 py-1.5 rounded bg-black/45 border border-white/15 text-white text-[10.5px] focus:outline-none focus:border-[var(--accent-color)]"
                    >
                      {ACTIVITY_OPTIONS.map((act) => (
                        <option key={act} value={act} className="bg-[#111520]">
                          {act}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1 min-w-0">
                    <span className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                      Favorite Build
                    </span>
                    <select
                      value={agentShowcase.favoriteBuild}
                      onChange={(e) =>
                        updateShowcase({ favoriteBuild: e.target.value })
                      }
                      className="w-full px-2 py-1.5 rounded bg-black/45 border border-white/15 text-white text-[10.5px] focus:outline-none focus:border-[var(--accent-color)]"
                    >
                      <option value="" className="bg-[#111520]">
                        None selected
                      </option>
                      {builds.map((b) => (
                        <option key={b.id} value={b.name} className="bg-[#111520]">
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              {/* 2. Banner Appearance (Borders & Themes) */}
              <section className="p-3 rounded-md bg-[#111520] border border-white/10 space-y-3">
                <div className="text-[11px] font-bold text-white tracking-wide">
                  Banner Appearance
                </div>

                <div className="space-y-1.5">
                  <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Profile Border
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PROFILE_BORDERS.map((b) => {
                      const active = agentShowcase.border === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => updateShowcase({ border: b.id })}
                          className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded border text-[10px] transition-colors truncate ${
                            active
                              ? 'bg-white/14 border-white/45 text-white font-semibold'
                              : 'bg-black/30 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: b.swatch }}
                          />
                          <span className="truncate">{b.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                  <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Banner Theme
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BANNER_THEMES.map((theme) => {
                      const active = bannerTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setBannerTheme(theme.id);
                            void updateProfileBannerMeta(profile.id, { banner_theme: theme.id });
                          }}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-[10px] transition-all text-left ${theme.bgClass} ${
                            active
                              ? 'border-white/60 text-white font-semibold ring-1 ring-white/25'
                              : 'border-white/10 text-slate-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                            style={{ backgroundColor: theme.swatch }}
                          />
                          <span className="truncate">{theme.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 3. Pinned Banner Tags (exact 4×3 grid) */}
              <section className="p-3 rounded-md bg-[#111520] border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white tracking-wide">
                    Pinned Banner Tags
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[9px] font-mono text-slate-300">
                    {pinnedTags.length}/3 selected
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRESET_PINNED_TAGS.map((tag) => {
                    const active = pinnedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? pinnedTags.filter((t) => t !== tag)
                            : pinnedTags.length < 3
                              ? [...pinnedTags, tag]
                              : [...pinnedTags.slice(1), tag];
                          setPinnedTags(next);
                          void updateProfileBannerMeta(profile.id, { pinned_tags: next });
                        }}
                        className={`px-2 py-1.5 rounded border text-[9.5px] font-mono transition-colors text-center truncate ${
                          active
                            ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/65 text-white font-semibold'
                            : 'bg-black/30 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Recent Activities (Auto-Logged) */}
              <section className="p-3 rounded-md bg-[#111520] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white tracking-wide">
                    Recent Activities
                  </span>
                  {agentShowcase.recentActivities.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updateShowcase({ recentActivities: [] })}
                      className="text-[9.5px] font-medium text-slate-400 hover:text-rose-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {agentShowcase.recentActivities.length === 0 ? (
                  <p className="text-[10px] text-slate-500 italic">
                    Activities are logged automatically as you play The Division 2.
                  </p>
                  ) : (
                    <ul className="space-y-0.5 max-h-24 overflow-y-auto">
                      {agentShowcase.recentActivities.map((r, i) => (
                        <li
                          key={`${r.activity}-${r.at}-${i}`}
                          className="flex items-center justify-between gap-2 text-[9.5px] text-slate-300 bg-black/25 px-1.5 py-0.5 rounded"
                        >
                          <span className="truncate">{r.activity}</span>
                          <span className="font-mono text-[8.5px] text-slate-500 shrink-0">
                            {r.at}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
              </section>

              {/* Automatic Live Discord Rich Presence & Friend Activity Readout */}
              <section className="p-2.5 rounded bg-[#121622] border border-indigo-400/35 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Radio className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>Live Presence (Auto-Detected)</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold uppercase ${
                      discordRichPresenceEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-slate-700/60 text-slate-400 border border-white/10'
                    }`}
                  >
                    {discordRichPresenceEnabled ? 'Auto' : 'Paused'}
                  </span>
                </div>
                <p
                  className={`text-[11px] font-mono leading-snug ${
                    profile.is_playing_division_2 ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {profile.is_playing_division_2
                    ? discordActivityDetail?.trim()
                      ? `${discordActivityStatus} — ${discordActivityDetail.trim()}`
                      : discordActivityStatus || 'Playing The Division 2'
                    : 'Not in game · In App'}
                </p>
                <p className="text-[9.5px] text-slate-400 leading-snug">
                  Automatically updates Map &amp; Activity every 10s from local Division 2 session logs (no screenshots, 0% FPS impact).
                </p>
              </section>

              {/* Favorite Role Pill Selector */}
              <section className="space-y-1.5">
                <h3 className="text-xs font-semibold text-white">
                  Favorite Role
                </h3>
                <div className="grid grid-cols-4 gap-1.5">
                  {ROLE_OPTIONS.map((role) => {
                    const active = profile.favorite_role === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() =>
                          void onUpdateProfile({
                            ...profile,
                            favorite_role: active ? undefined : (role.id as FavoriteRole),
                          })
                        }
                        className={`px-2 py-1.5 rounded text-[10.5px] flex items-center justify-center gap-1 transition-colors border ${
                          active
                            ? role.activeClass
                            : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        <RoleIcon role={role.id} className="w-3 h-3 shrink-0" />
                        <span>{role.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Favorite Weapon Searchable Quick-Picker */}
              <section className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white">
                    Favorite Weapon
                  </h3>
                  {profile.favorite_weapon && (
                    <button
                      type="button"
                      onClick={() => {
                        void onUpdateProfile({ ...profile, favorite_weapon: undefined });
                      }}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {(() => {
                  const selectedMeta = profile.favorite_weapon
                    ? catalogByName.get(profile.favorite_weapon.toLowerCase())
                    : undefined;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setWeaponPickerOpen((v) => !v);
                        setGearPickerOpen(false);
                      }}
                      className="w-full px-2.5 py-2 rounded bg-[#141824] border border-white/12 hover:border-[var(--accent-color)]/60 flex items-center justify-between gap-2 text-left transition-colors"
                    >
                      {profile.favorite_weapon ? (
                        <div className="flex items-center gap-2 min-w-0">
                          <Division2AutoIcon
                            name={profile.favorite_weapon}
                            category={selectedMeta?.category ?? 'weapon'}
                            slot={selectedMeta?.slot}
                            rarity={selectedMeta?.rarity}
                            remoteUrl={selectedMeta?.iconUrl}
                            size="xs"
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {profile.favorite_weapon}
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {selectedMeta
                                ? `${selectedMeta.rarity} · ${selectedMeta.subtype}`
                                : 'Custom Weapon'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Choose favorite weapon...
                        </span>
                      )}
                      <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })()}

                {weaponPickerOpen && (
                  <div className="p-2 rounded bg-[#0D111B] border border-white/15 space-y-1.5">
                    <input
                      type="text"
                      value={weaponQuery}
                      onChange={(e) => setWeaponQuery(e.target.value)}
                      placeholder="Search weapons (St. Elmo's, Ouroboros, Scorpio...)"
                      className="w-full px-2 py-1.5 text-[11px] bg-[#141824] border border-white/12 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    <div className="max-h-[150px] overflow-y-auto hud-scroll space-y-1">
                      {filteredWeapons.map((item) => {
                        const isPicked = profile.favorite_weapon === item.name;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              void onUpdateProfile({
                                ...profile,
                                favorite_weapon: item.name,
                              });
                              setWeaponPickerOpen(false);
                            }}
                            className={`w-full px-2 py-1.5 rounded border flex items-center justify-between gap-2 text-left transition-colors ${
                              isPicked
                                ? 'bg-[var(--accent-color)]/15 border-[var(--accent-color)]/60'
                                : 'bg-[#131826] hover:bg-[#192136] border-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Division2AutoIcon
                                name={item.name}
                                category={item.category}
                                slot={item.slot}
                                rarity={item.rarity}
                                remoteUrl={item.iconUrl}
                                size="xs"
                                className="shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-white truncate">
                                  {item.name}
                                </div>
                                <div className="text-[9.5px] text-slate-400 truncate">
                                  {item.rarity} · {item.subtype}
                                </div>
                              </div>
                            </div>
                            {isPicked && (
                              <Check className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* Favorite Gear Searchable Quick-Picker */}
              <section className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white">
                    Favorite Gear
                  </h3>
                  {profile.favorite_gear && (
                    <button
                      type="button"
                      onClick={() => {
                        void onUpdateProfile({ ...profile, favorite_gear: undefined });
                      }}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {(() => {
                  const selectedMeta = profile.favorite_gear
                    ? catalogByName.get(profile.favorite_gear.toLowerCase())
                    : undefined;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setGearPickerOpen((v) => !v);
                        setWeaponPickerOpen(false);
                      }}
                      className="w-full px-2.5 py-2 rounded bg-[#141824] border border-white/12 hover:border-[var(--accent-color)]/60 flex items-center justify-between gap-2 text-left transition-colors"
                    >
                      {profile.favorite_gear ? (
                        <div className="flex items-center gap-2 min-w-0">
                          <Division2AutoIcon
                            name={profile.favorite_gear}
                            category={selectedMeta?.category ?? 'brand'}
                            slot={selectedMeta?.slot}
                            rarity={selectedMeta?.rarity}
                            remoteUrl={selectedMeta?.iconUrl}
                            size="xs"
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {profile.favorite_gear}
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {selectedMeta
                                ? `${selectedMeta.rarity} · ${selectedMeta.slot || selectedMeta.subtype}`
                                : 'Custom Gear'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Choose favorite gear or exotic armor...
                        </span>
                      )}
                      <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })()}

                {gearPickerOpen && (
                  <div className="p-2 rounded bg-[#0D111B] border border-white/15 space-y-1.5">
                    <input
                      type="text"
                      value={gearQuery}
                      onChange={(e) => setGearQuery(e.target.value)}
                      placeholder="Search armor, exotics, sets (Striker's, Memento...)"
                      className="w-full px-2 py-1.5 text-[11px] bg-[#141824] border border-white/12 rounded text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    <div className="max-h-[150px] overflow-y-auto hud-scroll space-y-1">
                      {filteredGear.map((item) => {
                        const isPicked = profile.favorite_gear === item.name;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              void onUpdateProfile({
                                ...profile,
                                favorite_gear: item.name,
                              });
                              setGearPickerOpen(false);
                            }}
                            className={`w-full px-2 py-1.5 rounded border flex items-center justify-between gap-2 text-left transition-colors ${
                              isPicked
                                ? 'bg-[var(--accent-color)]/15 border-[var(--accent-color)]/60'
                                : 'bg-[#131826] hover:bg-[#192136] border-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Division2AutoIcon
                                name={item.name}
                                category={item.category}
                                slot={item.slot}
                                rarity={item.rarity}
                                remoteUrl={item.iconUrl}
                                size="xs"
                                className="shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-white truncate">
                                  {item.name}
                                </div>
                                <div className="text-[9.5px] text-slate-400 truncate">
                                  {item.rarity} · {item.slot || item.subtype}
                                </div>
                              </div>
                            </div>
                            {isPicked && (
                              <Check className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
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

        {/* Bottom Tab Bar for Shared Builds */}
        <div className="border-t border-white/10 bg-black/35 shrink-0">
          <button
            type="button"
            onClick={() =>
              setAccountTab((prev) => (prev === 'shared' ? 'friends' : 'shared'))
            }
            className={`w-full py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 border-t-2 transition-colors ${
              accountTab === 'shared'
                ? 'border-[var(--accent-color)] text-white bg-white/[0.04]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Shared Builds ({sharedBuilds.length})</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

