import React, { useEffect, useState } from 'react';
import {
  Flame,
  Search,
  Heart,
  Wrench,
  Compass,
  Newspaper,
  Users,
  Settings,
  Lock,
  ListChecks,
  Download,
} from 'lucide-react';
import {
  formatVersionTag,
  type AppUpdateState,
} from '../lib/appUpdater';
import { HudTitleBar } from './HudTitleBar';
import { HappeningNowTab } from './HappeningNowTab';
import { SearchTab } from './SearchTab';
import { WishlistTab } from './WishlistTab';
import { WorkbenchTab } from './WorkbenchTab';
import { WalkthroughsTab } from './WalkthroughsTab';
import { NewsTab } from './NewsTab';
import { SettingsTab } from './SettingsTab';
import { BottomTimerTicker } from './BottomTimerTicker';
import { ItemDetailSidePanel } from './ItemDetailSidePanel';
import { ItemCompareSidePanel } from './ItemCompareSidePanel';
import { SlideOutMenuDrawer } from './SlideOutMenuDrawer';
import {
  QueueArcadeModal,
  type ActiveArcadeMatchConfig,
} from './QueueArcadeModal';
import { PixelGamepadIcon } from './ArcadePixelSprites';
import { ChangelogModal } from './ChangelogModal';
import { DiscordStartupPromptModal } from './DiscordUnlinkedCard';
import { isArmorItem, isWeaponItem } from '../data/itemDetailEnricher';
import type { WalkthroughGuide } from '../data/walkthroughsCatalog';
import {
  getSavedWindowBounds,
  setOverlayExtension,
  setOverlaySize,
} from '../lib/tauriOverlay';
import {
  WINDOW_SIZE_PRESETS,
  type AgentProfile,
  type ArcadeGameType,
  type ArcadeRecord,
  type BuildRecord,
  type DivGamingCommunityBuild,
  type DivGamingNewsArticle,
  type DivisionCatalogItem,
  type FeedSyncStatus,
  type FriendRecord,
  type HudTab,
  type OverlaySettings,
  type ProtoTrackCache,
  type ProtoTrackMission,
  type SharedBuildRecord,
  type ThemeAccentId,
  type VendorEntry,
  type WindowSizePreset,
  type WishlistRecord,
} from '../types/lootwatch';

const ACCENT_HEX: Record<ThemeAccentId, string> = {
  'shd-orange': '#FF6B00',
  'rogue-crimson': '#EF4444',
  'hunter-cyan': '#06B6D4',
  'eclipse-emerald': '#10B981',
};

const DETAIL_PANEL_WIDTH = 340;
const COMPARE_PANEL_WIDTH = 340;

interface LootWatchHudProps {
  fullViewport?: boolean;
  activeTab: HudTab;
  onTabChange: (tab: HudTab) => void;
  settings: OverlaySettings;
  onUpdateSettings: (patch: Partial<OverlaySettings>) => void;
  onRebindToggleHotkey: (
    nextHotkey: string
  ) => Promise<{ ok: boolean; hotkey: string; error?: string }>;
  onToggleStartWithWindows: (
    enabled: boolean
  ) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
  isClickThrough: boolean;
  isOverlayVisible?: boolean;
  isPinned: boolean;
  onTogglePin: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLDivElement>) => void;
  // Live Feed Props
  protoMissions: ProtoTrackMission[];
  protoCaches: ProtoTrackCache[];
  communityBuilds: DivGamingCommunityBuild[];
  news: DivGamingNewsArticle[];
  vendors: VendorEntry[];
  vendorUsedFallback: boolean;
  syncStatuses: {
    prototrack: FeedSyncStatus;
    divgaming: FeedSyncStatus;
    supabase: FeedSyncStatus;
  };
  isRefreshing: boolean;
  onForceRefresh: () => void;
  // Auth, Profile, Wishlist, Builds & Friends
  isLoggedIn: boolean;
  authLoading: boolean;
  syncError: string | null;
  showDiscordStartupPopup: boolean;
  onDismissDiscordPopup: () => void;
  onResetDiscordPrompt: () => void;
  onClearCache: () => void;
  onLinkDiscord: () => void;
  onSignOut: () => void;
  profile: AgentProfile;
  onUpdateProfile: (profile: AgentProfile) => Promise<void>;
  wishlist: WishlistRecord[];
  wishlistedNames: Set<string>;
  onTrackMission: (mission: ProtoTrackMission) => void;
  onAddCatalogItemToWishlist: (item: DivisionCatalogItem) => void;
  onAddWishlist: (item: Omit<WishlistRecord, 'id'>) => Promise<void>;
  onToggleWishlist: (id: string) => Promise<void>;
  onRemoveWishlist: (id: string) => Promise<void>;
  builds: BuildRecord[];
  onSaveBuild: (build: Omit<BuildRecord, 'id'> & { id?: string }) => Promise<void>;
  onDeleteBuild: (id: string) => Promise<void>;
  friends: FriendRecord[];
  sharedBuilds: SharedBuildRecord[];
  arcadeRecords: ArcadeRecord[];
  onAddFriend: (codeOrUsername: string) => Promise<{ error?: string }>;
  onAcceptFriend: (friendshipId: string) => Promise<void>;
  onRemoveFriend: (friendshipId: string) => Promise<void>;
  onShareBuild: (
    friend: FriendRecord,
    build: BuildRecord,
    message?: string
  ) => Promise<void>;
  onImportSharedBuild: (build: BuildRecord) => Promise<void>;
  onRecordArcadeMatch: (params: {
    friendId: string;
    gameType: ArcadeGameType;
    didWin: boolean;
    updateBothViaRpc: boolean;
  }) => Promise<void>;
  // 8-Bit Queue Arcade Hub
  arcadeOpen: boolean;
  activeArcadeMatch: ActiveArcadeMatchConfig | null;
  arcadeInviteFeedback: string | null;
  onOpenArcadeMenu: () => void;
  onCloseArcadeMenu: () => void;
  onSendArcadeFriendInvite: (
    friend: FriendRecord,
    gameType: ArcadeGameType
  ) => Promise<ActiveArcadeMatchConfig>;
  onChallengeFriendFromDrawer: (
    friend: FriendRecord,
    gameType: ArcadeGameType
  ) => void;
  // Pop-Out Windows, Setup Wizard & Walkthrough Progress
  onOpenSetupWizard: () => void;
  onOpenBuildBreakdown: (build: BuildRecord) => void;
  onOpenWalkthroughPopout: (guide: WalkthroughGuide) => void;
  walkthroughCompletedIds: Set<string>;
  onToggleWalkthroughCompleted: (id: string) => void;
  // Auto-Updater (Tauri v2 GitHub Releases)
  updateState: AppUpdateState;
  onCheckForUpdates: () => void;
  onInstallUpdate: () => void;
}

export function LootWatchHud({
  fullViewport = false,
  activeTab,
  onTabChange,
  settings,
  onUpdateSettings,
  onRebindToggleHotkey,
  onToggleStartWithWindows,
  isClickThrough,
  isOverlayVisible = true,
  isPinned,
  onTogglePin,
  onMouseDownDrag,
  protoMissions,
  protoCaches,
  communityBuilds,
  news,
  vendors,
  vendorUsedFallback,
  syncStatuses,
  isRefreshing,
  onForceRefresh,
  isLoggedIn,
  authLoading,
  syncError,
  showDiscordStartupPopup,
  onDismissDiscordPopup,
  onResetDiscordPrompt,
  onClearCache,
  onLinkDiscord,
  onSignOut,
  profile,
  onUpdateProfile,
  wishlist,
  wishlistedNames,
  onTrackMission,
  onAddCatalogItemToWishlist,
  onAddWishlist,
  onToggleWishlist,
  onRemoveWishlist,
  builds,
  onSaveBuild,
  onDeleteBuild,
  friends,
  sharedBuilds,
  arcadeRecords,
  onAddFriend,
  onAcceptFriend,
  onRemoveFriend,
  onShareBuild,
  onImportSharedBuild,
  onRecordArcadeMatch,
  arcadeOpen,
  activeArcadeMatch,
  arcadeInviteFeedback,
  onOpenArcadeMenu,
  onCloseArcadeMenu,
  onSendArcadeFriendInvite,
  onChallengeFriendFromDrawer,
  onOpenSetupWizard,
  onOpenBuildBreakdown,
  onOpenWalkthroughPopout,
  walkthroughCompletedIds,
  onToggleWalkthroughCompleted,
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: LootWatchHudProps) {
  const [friendsDrawerOpen, setFriendsDrawerOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [preselectedShareBuild, setPreselectedShareBuild] =
    useState<BuildRecord | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] =
    useState<DivisionCatalogItem | null>(null);
  const [selectedWishlistId, setSelectedWishlistId] = useState<string | null>(null);
  const [detailSourceTab, setDetailSourceTab] = useState<'search' | 'wishlist' | null>(
    null
  );
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareItem, setCompareItem] = useState<DivisionCatalogItem | null>(null);
  const [overlapStats, setOverlapStats] = useState(false);
  const [localClockNow, setLocalClockNow] = useState<Date>(() => new Date());

  // Live-ticking Local Time Clock pinned under Settings (pauses cleanly when overlay is hidden)
  useEffect(() => {
    if (!isOverlayVisible) return;
    setLocalClockNow(new Date());
    const id = window.setInterval(() => setLocalClockNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [isOverlayVisible]);

  const localClockParts = React.useMemo(() => {
    const hours24 = localClockNow.getHours();
    const minutes = String(localClockNow.getMinutes()).padStart(2, '0');
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    return {
      time: `${hours12}:${minutes}`,
      period,
      full: `${hours12}:${minutes} ${period}`,
    };
  }, [localClockNow]);

  const presetSpec =
    WINDOW_SIZE_PRESETS[settings.windowPreset] ?? WINDOW_SIZE_PRESETS.standard;
  const isDetailOpen =
    selectedDetailItem !== null &&
    ((activeTab === 'search' && detailSourceTab === 'search') ||
      (activeTab === 'wishlist' && detailSourceTab === 'wishlist'));
  const canCompareSelected =
    selectedDetailItem !== null &&
    (isWeaponItem(selectedDetailItem) || isArmorItem(selectedDetailItem));
  const isCompareOpen = isDetailOpen && canCompareSelected && compareOpen;

  const extensionWidth =
    (isDetailOpen ? DETAIL_PANEL_WIDTH : 0) +
    (isCompareOpen ? COMPARE_PANEL_WIDTH : 0);

  // Lock the main overlay column width to the user's current width W so opening
  // Item Detail or Compare NEVER shrinks, compresses, or reflows the primary column.
  const [lockedBaseWidth, setLockedBaseWidth] = useState<number>(() => {
    if (fullViewport && typeof window !== 'undefined' && window.innerWidth >= 360) {
      return Math.min(820, Math.max(360, Math.round(window.innerWidth)));
    }
    return presetSpec.width;
  });

  // Hydrate lockedBaseWidth from Rust's persisted window bounds on startup
  useEffect(() => {
    if (!fullViewport) return;
    let active = true;
    void getSavedWindowBounds().then((saved) => {
      if (active && saved && saved.width >= 360) {
        setLockedBaseWidth(Math.min(820, Math.max(360, Math.round(saved.width))));
      }
    });
    return () => {
      active = false;
    };
  }, [fullViewport]);

  // Track manual user window resizes when no right-side extension panel is open
  useEffect(() => {
    if (!fullViewport) {
      setLockedBaseWidth(presetSpec.width);
      return;
    }
    const handleResize = () => {
      if (extensionWidth === 0 && window.innerWidth >= 360) {
        setLockedBaseWidth(Math.min(820, Math.max(360, Math.round(window.innerWidth))));
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fullViewport, extensionWidth, presetSpec.width]);

  const baseHeight = presetSpec.height;
  const expandedWidth = lockedBaseWidth + extensionWidth;

  // Close side-by-side detail & compare panels when switching away from the tab that opened them
  useEffect(() => {
    if (
      selectedDetailItem !== null &&
      detailSourceTab !== null &&
      activeTab !== detailSourceTab
    ) {
      setSelectedDetailItem(null);
      setSelectedWishlistId(null);
      setDetailSourceTab(null);
      setCompareOpen(false);
      setCompareItem(null);
      setOverlapStats(false);
    }
  }, [activeTab, detailSourceTab, selectedDetailItem]);

  // Expand/collapse the native Tauri window strictly outward to the right while anchoring (x, y) & base width W
  useEffect(() => {
    let active = true;
    void setOverlayExtension(extensionWidth).then((returnedBase) => {
      if (active && typeof returnedBase === 'number' && returnedBase >= 360) {
        setLockedBaseWidth(Math.round(returnedBase));
      }
    });
    return () => {
      active = false;
    };
  }, [extensionWidth]);

  useEffect(() => {
    return () => {
      void setOverlayExtension(0);
    };
  }, []);

  const handleSelectWindowPreset = (presetId: WindowSizePreset) => {
    const next = WINDOW_SIZE_PRESETS[presetId];
    onUpdateSettings({ windowPreset: presetId });
    setLockedBaseWidth(next.width);
    void setOverlaySize(next.width, next.height);
  };

  const activeWishlist = wishlist.filter((w) => !w.acquired);
  const accentColor = ACCENT_HEX[settings.themeAccent] ?? '#FF6B00';
  const compact = settings.density === 'compact';
  const uiScale = Math.min(1.25, Math.max(0.8, settings.uiScale ?? 1));

  const handleOpenFriendsDrawer = () => {
    setPreselectedShareBuild(null);
    setFriendsDrawerOpen(true);
  };

  const handleOpenShareFromWorkbench = (build: BuildRecord) => {
    setPreselectedShareBuild(build);
    setFriendsDrawerOpen(true);
  };

  const handleSelectSearchItem = (item: DivisionCatalogItem) => {
    // Strictly restrict side-by-side Item Detail & Compare window in Search to Weapons & Armor ONLY
    if (!isWeaponItem(item) && !isArmorItem(item)) {
      return;
    }

    setSelectedWishlistId(null);
    setSelectedDetailItem((prev) => {
      if (prev?.id === item.id && detailSourceTab === 'search') {
        setDetailSourceTab(null);
        setCompareOpen(false);
        setCompareItem(null);
        setOverlapStats(false);
        return null;
      }

      if (
        compareItem &&
        (isWeaponItem(item) !== isWeaponItem(compareItem) ||
          compareItem.id === item.id)
      ) {
        setCompareItem(null);
        setOverlapStats(false);
      }
      setDetailSourceTab('search');
      return item;
    });
  };

  const handleSelectWishlistItem = (
    wishlistItem: WishlistRecord,
    catalogItem: DivisionCatalogItem
  ) => {
    if (selectedWishlistId === wishlistItem.id && detailSourceTab === 'wishlist') {
      setSelectedDetailItem(null);
      setSelectedWishlistId(null);
      setDetailSourceTab(null);
      setCompareOpen(false);
      setCompareItem(null);
      setOverlapStats(false);
      return;
    }

    if (
      compareItem &&
      (isWeaponItem(catalogItem) !== isWeaponItem(compareItem) ||
        compareItem.id === catalogItem.id)
    ) {
      setCompareItem(null);
      setOverlapStats(false);
    }

    setSelectedWishlistId(wishlistItem.id);
    setDetailSourceTab('wishlist');
    setSelectedDetailItem(catalogItem);
  };

  const handleCloseDetail = () => {
    setSelectedDetailItem(null);
    setSelectedWishlistId(null);
    setDetailSourceTab(null);
    setCompareOpen(false);
    setCompareItem(null);
    setOverlapStats(false);
  };

  const handleCloseCompare = () => {
    setCompareOpen(false);
    setCompareItem(null);
    setOverlapStats(false);
  };

  const railTabs: Array<{
    id: Exclude<HudTab, 'settings'>;
    label: string;
    icon: typeof Flame;
    badge?: number;
  }> = [
    { id: 'happening', label: 'Now', icon: Flame },
    { id: 'search', label: 'Search', icon: Search },
    {
      id: 'wishlist',
      label: 'List',
      icon: Heart,
      badge: activeWishlist.length > 0 ? activeWishlist.length : undefined,
    },
    { id: 'workbench', label: 'Builds', icon: Wrench },
    { id: 'walkthroughs', label: 'Walkthroughs', icon: Compass },
    { id: 'news', label: 'News', icon: Newspaper },
  ];

  const outerPreviewStyle: React.CSSProperties = fullViewport
    ? ({
        '--accent-color': accentColor,
        // Native Windows builds use solid #0D0F14 + Win32 SetLayeredWindowAttributes opacity (zero per-pixel alpha / blur overhead)
        backgroundColor: '#0D0F14',
      } as React.CSSProperties)
    : ({
        '--accent-color': accentColor,
        backgroundColor: `rgba(13, 15, 20, ${settings.opacity})`,
        width: `${expandedWidth}px`,
        maxWidth: 'calc(100vw - 32px)',
        height: `${baseHeight}px`,
        maxHeight: 'calc(100vh - 32px)',
      } as React.CSSProperties);

  const isSettingsActive = activeTab === 'settings';

  return (
    <div
      className={`relative overflow-hidden border transition-[opacity,transform,border-color] duration-[180ms] ease-out ${
        fullViewport ? 'w-screen h-screen rounded-md' : 'rounded-md shadow-2xl'
      } ${
        isClickThrough
          ? 'border-[var(--accent-color)]/75 pointer-events-none select-none'
          : 'border-white/12'
      } ${
        isOverlayVisible
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-[0.98] pointer-events-none hud-suspended'
      }`}
      style={outerPreviewStyle}
    >
      {/* Root Scaled HUD Shell (80%–125% smooth zoom across text, icons, cards, rail & side panel) */}
      <div
        className="flex flex-row w-full h-full min-h-0 min-w-0 overflow-hidden"
        style={{ zoom: uiScale }}
      >
        {/* Primary LootWatch Overlay Column — width strictly locked when side extensions open */}
        <div
          className={`relative flex flex-col min-w-0 h-full overflow-hidden ${
            extensionWidth > 0 ? 'shrink-0' : 'flex-1'
          }`}
          style={
            extensionWidth > 0
              ? { width: `${Math.round(lockedBaseWidth / uiScale)}px` }
              : undefined
          }
        >
          {/* Top 2px Tactical Accent Edge */}
          <div
            className="h-[2px] w-full shrink-0"
            style={{ backgroundColor: accentColor }}
          />

          {/* Clean Draggable Title Bar (LOOTWATCH + Personalized Discord Greeting + Pin Toggle) */}
          <HudTitleBar
            agentName={profile.display_name || profile.username}
            isLoggedIn={isLoggedIn}
            isOverlayVisible={isOverlayVisible}
            isPinned={isPinned}
            onTogglePin={onTogglePin}
            onMouseDownDrag={onMouseDownDrag}
          />

          {/* Subtle Update Ready Badge (surfaced automatically by 5s silent startup check) */}
          {updateState.availableVersion &&
            (updateState.phase === 'available' ||
              updateState.phase === 'downloading' ||
              updateState.phase === 'installing') &&
            !isSettingsActive && (
              <button
                type="button"
                onClick={() => onTabChange('settings')}
                className="w-full px-3 py-1 bg-[var(--accent-color)]/14 hover:bg-[var(--accent-color)]/22 border-b border-[var(--accent-color)]/35 shrink-0 flex items-center justify-between gap-2 text-[10.5px] transition-colors text-left"
              >
                <span className="flex items-center gap-1.5 font-semibold text-white truncate">
                  <Download
                    className="w-3 h-3 text-[var(--accent-color)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {updateState.phase === 'downloading'
                      ? `Downloading Update ${formatVersionTag(updateState.availableVersion)} (${updateState.downloadProgress}%)`
                      : updateState.phase === 'installing'
                        ? `Installing ${formatVersionTag(updateState.availableVersion)}...`
                        : `Update ${formatVersionTag(updateState.availableVersion)} Ready`}
                  </span>
                </span>
                <span className="font-mono text-[9.5px] text-[var(--accent-color)] shrink-0">
                  Open Settings →
                </span>
              </button>
            )}

          {/* Click-Through Lock Strip keeping Wishlisted items visible over gameplay (Alt+K) */}
          {isClickThrough && settings.showLockedGameplayStrip && (
            <div className="px-3 py-1.5 bg-[#FF6B00]/14 border-b border-[#FF6B00]/40 shrink-0 space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#FF8C3A]">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Click-Through HUD Locked</span>
                </div>
                <span className="font-mono text-[10px] text-white">Alt+K unlock</span>
              </div>

              {activeTab !== 'wishlist' && activeWishlist.length > 0 && (
                <div className="flex items-center gap-1.5 text-[10px] text-slate-200 truncate pt-0.5 border-t border-white/10">
                  <ListChecks
                    className="w-3 h-3 text-[var(--accent-color)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {activeWishlist
                      .slice(0, 3)
                      .map((w) => w.item_name)
                      .join(' · ')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Middle Split: Vertical Left-Side Tab Rail + Scrollable Main Viewport */}
          <div className="flex-1 min-h-0 flex">
            {/* Sleek Vertical LEFT-Side Tab Rail (Friends at top, core tabs, Settings pinned at bottom) */}
            <nav
              aria-label="LootWatch Side Navigation"
              className="w-[68px] shrink-0 border-r border-white/10 bg-[#0B0D13]/95 flex flex-col items-stretch py-1.5 select-none"
            >
              {/* Dedicated Friends Button at Very Top (above Now) */}
              <button
                type="button"
                onClick={handleOpenFriendsDrawer}
                title="Account, Discord Profile & Friends"
                aria-label="Open Account and Friends Drawer"
                className={`mx-1.5 mb-1.5 py-2 rounded flex flex-col items-center justify-center gap-0.5 border transition-colors ${
                  friendsDrawerOpen
                    ? 'text-[var(--accent-color)] border-[var(--accent-color)]/60 bg-[var(--accent-color)]/12'
                    : 'text-slate-200 hover:text-white hover:bg-white/10 border-white/10 bg-white/[0.04]'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[9px] font-semibold tracking-wide whitespace-nowrap">
                  Friends
                </span>
              </button>

              <div className="mx-2 mb-1.5 border-t border-white/10" />

              {/* Stacked Core Navigation Tabs: Now, Search, List, Builds, Walkthroughs, News */}
              <div className="flex flex-col gap-0.5 overflow-y-auto hud-scroll">
                {railTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onTabChange(tab.id)}
                      className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 text-[9px] font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'text-[var(--accent-color)] bg-white/[0.06]'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 inset-y-1.5 w-[2.5px] rounded-r bg-[var(--accent-color)]" />
                      )}
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="leading-none tracking-tight">
                        {tab.label}
                        {tab.badge !== undefined ? ` ${tab.badge}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Arcade Button directly above the Settings divider + Settings + Pinned Local Clock */}
              <div className="mt-auto pt-1">
                <button
                  type="button"
                  onClick={onOpenArcadeMenu}
                  title="Open 8-Bit Queue Arcade (Battleship, Tic-Tac-Toe & 8-Ball Pool)"
                  aria-label="Open 8-Bit Arcade"
                  className={`mx-1.5 mb-1.5 w-[calc(100%-12px)] py-1.5 px-1 rounded flex flex-col items-center justify-center gap-0.5 border transition-colors cursor-pointer ${
                    arcadeOpen
                      ? 'bg-[#FF6B00] text-[#090D16] border-amber-300'
                      : 'bg-[#121826] hover:bg-[#1B2438] text-[#FF8C3A] hover:text-white border-[#FF6B00]/50'
                  }`}
                >
                  <PixelGamepadIcon className="w-3.5 h-3 shrink-0" />
                  <span className="text-[10px] font-semibold leading-none tracking-tight whitespace-nowrap">
                    Arcade
                  </span>
                </button>

                <div className="mx-2 mb-1.5 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => onTabChange('settings')}
                  title="Overlay Settings, Zoom & Window Size"
                  aria-label="Open Settings"
                  className={`relative w-full flex flex-col items-center justify-center gap-1 py-2 px-1 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                    isSettingsActive
                      ? 'text-[var(--accent-color)] bg-white/[0.06]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                  }`}
                >
                  {isSettingsActive && (
                    <span className="absolute left-0 inset-y-1.5 w-[2.5px] rounded-r bg-[var(--accent-color)]" />
                  )}
                  <div className="relative">
                    <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {updateState.availableVersion &&
                      (updateState.phase === 'available' ||
                        updateState.phase === 'downloading') && (
                        <span
                          aria-label="Update ready"
                          className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[var(--accent-color)] ring-2 ring-[#0B0D13]"
                        />
                      )}
                  </div>
                  <span className="leading-none">Settings</span>
                </button>

                {/* Pinned Live Local Time Clock (Bottom-Left Corner under Settings) */}
                <div
                  aria-label={`Local Time ${localClockParts.full}`}
                  title={`Local Time: ${localClockParts.full}`}
                  className="mx-1.5 mt-1 pt-1.5 pb-1 border-t border-white/[0.08] flex flex-col items-center justify-center leading-none"
                >
                  <span className="font-mono text-[11px] font-bold tabular-nums text-sky-300 tracking-tight">
                    {localClockParts.time}
                  </span>
                  <span className="font-mono text-[8.5px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
                    {localClockParts.period}
                  </span>
                </div>
              </div>
            </nav>

            {/* Main Tab Content */}
            <main className="flex-1 min-w-0 overflow-y-auto hud-scroll p-3">
              {activeTab === 'happening' && (
                <HappeningNowTab
                  missions={protoMissions}
                  caches={protoCaches}
                  vendors={vendors}
                  vendorUsedFallback={vendorUsedFallback}
                  protoStatus={syncStatuses.prototrack}
                  wishlistedNames={wishlistedNames}
                  isRefreshing={isRefreshing}
                  compact={compact}
                  isOverlayVisible={isOverlayVisible}
                  onRefreshLive={onForceRefresh}
                  onTrackMission={onTrackMission}
                />
              )}

              {activeTab === 'search' && (
                <SearchTab
                  wishlistedNames={wishlistedNames}
                  compact={compact}
                  selectedItemId={
                    detailSourceTab === 'search' ? selectedDetailItem?.id ?? null : null
                  }
                  onSelectItem={handleSelectSearchItem}
                  onAddToWishlist={onAddCatalogItemToWishlist}
                />
              )}

              {activeTab === 'wishlist' && (
                <WishlistTab
                  wishlist={wishlist}
                  protoMissions={protoMissions}
                  protoCaches={protoCaches}
                  vendors={vendors}
                  selectedWishlistId={
                    detailSourceTab === 'wishlist' ? selectedWishlistId : null
                  }
                  isLoggedIn={isLoggedIn}
                  authLoading={authLoading}
                  syncError={syncError}
                  compact={compact}
                  onLinkDiscord={onLinkDiscord}
                  onSelectWishlistItem={handleSelectWishlistItem}
                  onAddWishlist={onAddWishlist}
                  onToggleWishlist={onToggleWishlist}
                  onRemoveWishlist={onRemoveWishlist}
                />
              )}

              {activeTab === 'workbench' && (
                <WorkbenchTab
                  builds={builds}
                  communityBuilds={communityBuilds}
                  wishlist={wishlist}
                  compact={compact}
                  isLoggedIn={isLoggedIn}
                  syncError={syncError}
                  onLinkDiscord={onLinkDiscord}
                  onSaveBuild={onSaveBuild}
                  onDeleteBuild={onDeleteBuild}
                  onOpenShareBuild={handleOpenShareFromWorkbench}
                  onOpenBuildBreakdown={onOpenBuildBreakdown}
                />
              )}

              {activeTab === 'walkthroughs' && (
                <WalkthroughsTab
                  completedIds={walkthroughCompletedIds}
                  onToggleCompleted={onToggleWalkthroughCompleted}
                  onOpenWalkthroughPopout={onOpenWalkthroughPopout}
                  isLoggedIn={isLoggedIn}
                />
              )}

              {activeTab === 'news' && (
                <NewsTab
                  news={news}
                  divGamingStatus={syncStatuses.divgaming}
                  isRefreshing={isRefreshing}
                  onRefreshLive={onForceRefresh}
                  compact={compact}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsTab
                  settings={settings}
                  onUpdateSettings={onUpdateSettings}
                  onSelectWindowPreset={handleSelectWindowPreset}
                  onRebindToggleHotkey={onRebindToggleHotkey}
                  onToggleStartWithWindows={onToggleStartWithWindows}
                  onForceRefresh={onForceRefresh}
                  isRefreshing={isRefreshing}
                  onResetDiscordPrompt={onResetDiscordPrompt}
                  onOpenSetupWizard={onOpenSetupWizard}
                  onClearCache={onClearCache}
                  onOpenChangelog={() => setChangelogOpen(true)}
                  syncStatuses={syncStatuses}
                  updateState={updateState}
                  onCheckForUpdates={onCheckForUpdates}
                  onInstallUpdate={onInstallUpdate}
                />
              )}
            </main>
          </div>

          {/* Continuous News-Ticker (or Static) UTC Timer Bar Pinned Along the Bottom */}
          <BottomTimerTicker
            autoRefreshOnReset={settings.autoRefreshOnReset}
            onTimerResetRefresh={onForceRefresh}
            isActive={isOverlayVisible}
            staticMode={settings.staticTimerBar}
          />

          {/* Left-Anchored Account & Friends Slide-Out Drawer */}
          <SlideOutMenuDrawer
            isOpen={friendsDrawerOpen}
            onClose={() => setFriendsDrawerOpen(false)}
            isLoggedIn={isLoggedIn}
            authLoading={authLoading}
            syncError={syncError}
            profile={profile}
            builds={builds}
            wishlist={wishlist}
            friends={friends}
            sharedBuilds={sharedBuilds}
            arcadeRecords={arcadeRecords}
            preselectedShareBuild={preselectedShareBuild}
            onLinkDiscord={onLinkDiscord}
            onSignOut={onSignOut}
            onUpdateProfile={onUpdateProfile}
            onAddFriend={onAddFriend}
            onAcceptFriend={onAcceptFriend}
            onRemoveFriend={onRemoveFriend}
            onShareBuild={onShareBuild}
            onImportSharedBuild={onImportSharedBuild}
            onChallengeFriend={(friend, gameType) => {
              setFriendsDrawerOpen(false);
              onChallengeFriendFromDrawer(friend, gameType);
            }}
            discordRichPresenceEnabled={settings.discordRichPresenceEnabled}
            discordActivityStatus={settings.discordActivityStatus}
            onChangeDiscordActivity={(status) =>
              onUpdateSettings({ discordActivityStatus: status })
            }
          />

          {/* 8-Bit Queue Arcade Hub & Live Minigames Modal */}
          {arcadeOpen && (
            <QueueArcadeModal
              initialMatch={activeArcadeMatch}
              profile={profile}
              friends={friends}
              arcadeRecords={arcadeRecords}
              isLoggedIn={isLoggedIn}
              inviteFeedback={arcadeInviteFeedback}
              onSendFriendInvite={onSendArcadeFriendInvite}
              onMatchComplete={onRecordArcadeMatch}
              onClose={onCloseArcadeMenu}
            />
          )}

          {/* Changelog Modal */}
          {changelogOpen && (
            <ChangelogModal onClose={() => setChangelogOpen(false)} />
          )}

          {/* First-Startup "Link Discord" Recommendation Pop-up */}
          {showDiscordStartupPopup && !isLoggedIn && (
            <DiscordStartupPromptModal
              onLinkDiscord={onLinkDiscord}
              onDismiss={onDismissDiscordPopup}
              loading={authLoading}
              error={syncError}
            />
          )}
        </div>

        {/* Attached Side-by-Side Item Detail & Stat Graph Extension (+340px right) */}
        {isDetailOpen && selectedDetailItem && (
          <ItemDetailSidePanel
            item={selectedDetailItem}
            isSaved={wishlistedNames.has(selectedDetailItem.name.toLowerCase())}
            compareOpen={isCompareOpen}
            compareItem={isCompareOpen ? compareItem : null}
            overlapStats={overlapStats}
            widthPx={Math.round(DETAIL_PANEL_WIDTH / uiScale)}
            onToggleCompare={() => {
              if (!canCompareSelected) return;
              if (compareOpen) {
                handleCloseCompare();
              } else {
                setCompareOpen(true);
              }
            }}
            onToggleOverlapStats={() => setOverlapStats((prev) => !prev)}
            onAddToWishlist={onAddCatalogItemToWishlist}
            onClose={handleCloseDetail}
          />
        )}

        {/* Second Side-by-Side Comparison Extension (+340px right) */}
        {isCompareOpen && selectedDetailItem && (
          <ItemCompareSidePanel
            baseItem={selectedDetailItem}
            compareItem={compareItem}
            overlapStats={overlapStats}
            wishlistedNames={wishlistedNames}
            widthPx={Math.round(COMPARE_PANEL_WIDTH / uiScale)}
            onSelectCompareItem={(nextItem) => {
              setCompareItem(nextItem);
              if (!nextItem) setOverlapStats(false);
            }}
            onToggleOverlapStats={() => setOverlapStats((prev) => !prev)}
            onAddToWishlist={onAddCatalogItemToWishlist}
            onClose={handleCloseCompare}
          />
        )}
      </div>
    </div>
  );
}


