import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Flame,
  Search,
  Heart,
  Wrench,
  Compass,
  Map as MapIcon,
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
import { TabErrorBoundary } from './TabErrorBoundary';
import {
  readNavSide,
  readNavSize,
  readOverlayAnchor,
  readTickerMode,
  readCustomBaseColor,
  UI_CUSTOM_EVENT,
  type NavSide,
  type NavSize,
  type OverlayAnchor,
  type TickerMode,
} from '../lib/uiCustomization';
import { SearchTab } from './SearchTab';
import { WishlistTab } from './WishlistTab';
import { WorkbenchTab } from './WorkbenchTab';
const WalkthroughsTab = lazy(() =>
  import('./WalkthroughsTab').then((m) => ({ default: m.WalkthroughsTab }))
);
const MapsTab = lazy(() =>
  import('./MapsTab').then((m) => ({ default: m.MapsTab }))
);
import { NewsTab } from './NewsTab';
import { SettingsTab } from './SettingsTab';
import { BottomTimerTicker } from './BottomTimerTicker';
import { ItemDetailSidePanel } from './ItemDetailSidePanel';
import { ItemCompareSidePanel } from './ItemCompareSidePanel';
import { BuildBreakdownWindow } from './BuildBreakdownWindow';
import { FestiveEdgeLights, FestiveSnowLayer } from './FestiveOverlayEffects';
import { FactionAmbientLayer } from './FactionAmbientLayer';
import { SlideOutMenuDrawer } from './SlideOutMenuDrawer';
import {
  QueueArcadeModal,
  type ActiveArcadeMatchConfig,
} from './QueueArcadeModal';
import { ArcadeGamePopoutWindow } from './ArcadeGamePopoutWindow';
import { WalkthroughPopoutWindow } from './WalkthroughPopoutWindow';
import { PixelGamepadIcon } from './ArcadePixelSprites';
import { APP_FALLBACK_VERSION } from '../lib/appUpdater';
import { ChangelogModal } from './ChangelogModal';
import { DiscordStartupPromptModal } from './DiscordUnlinkedCard';
import { isArmorItem, isWeaponItem } from '../data/itemDetailEnricher';
import {
  resolveCatalogItemForCache,
  resolveCatalogItemForTargetLoot,
} from '../data';
import type { WalkthroughGuide } from '../data/walkthroughsCatalog';
import {
  resolveEffectiveHolidayTheme,
  type HolidayThemeDefinition,
} from '../data/holidayThemes';
import {
  closeCompareWindow,
  getSavedWindowBounds,
  loadLocalWindowBounds,
  openCompareWindow,
  saveLocalWindowBounds,
  saveWindowBoundsToRust,
  setOverlayExtension,
  setOverlaySize,
  snapOverlayToStandardDrawer,
  subscribeWindowBoundsSaved,
  type DiscordRpcStatus,
} from '../lib/tauriOverlay';
import { isClassicDefaultTheme, resolveThemeAccent } from '../lib/themeAccents';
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
  type VendorEntry,
  type WindowSizePreset,
  type WishlistRecord,
} from '../types/lootwatch';

const DETAIL_PANEL_WIDTH = 340;
const COMPARE_PANEL_WIDTH = 340;
const BUILD_BREAKDOWN_PANEL_WIDTH = 480;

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
  onToggleAutoLaunchWithGame: (
    enabled: boolean
  ) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
  isClickThrough: boolean;
  isOverlayVisible?: boolean;
  isDrawerOpen?: boolean;
  activeHolidayTheme?: HolidayThemeDefinition | null;
  isPinned: boolean;
  onTogglePin: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLElement>) => void;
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
  onBackToArcadeMenu: () => void;
  onLaunchArcadeGamePopout?: (matchConfig: ActiveArcadeMatchConfig) => Promise<boolean>;
  onSendArcadeFriendInvite: (
    friend: FriendRecord | FriendRecord[],
    gameType: ArcadeGameType
  ) => Promise<ActiveArcadeMatchConfig>;
  onInviteFriendToExistingRoom?: (
    friend: FriendRecord,
    roomId: string,
    gameType: ArcadeGameType
  ) => Promise<{ ok: boolean; error?: string }>;
  onChallengeFriendFromDrawer: (
    friend: FriendRecord,
    gameType: ArcadeGameType
  ) => void;
  // In-App Expanded Walkthroughs, Setup Wizard & Build Breakdown
  onOpenSetupWizard: () => void;
  onOpenBuildBreakdown: (build: BuildRecord) => void;
  expandedWalkthrough: WalkthroughGuide | null;
  onCloseExpandedWalkthrough: () => void;
  onOpenWalkthroughPopout: (guide: WalkthroughGuide) => void;
  onPullOutMiniWalkthrough?: (
    guide: WalkthroughGuide,
    sectionId?: string,
    stepId?: string
  ) => void;
  onPullOutMiniMap?: (mapId: 'interactive-nyc' | 'interactive-dc') => void;
  onPreviewWalkthrough?: (guide: WalkthroughGuide) => void;
  walkthroughCompletedIds: Set<string>;
  onToggleWalkthroughCompleted: (id: string) => void;
  // Discord Rich Presence & Auto-Updater
  discordRpcStatus: DiscordRpcStatus;
  autoActivityLabel?: string | null;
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
  onToggleAutoLaunchWithGame,
  isClickThrough,
  isOverlayVisible = true,
  isDrawerOpen,
  activeHolidayTheme: activeHolidayThemeProp,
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
  onBackToArcadeMenu,
  onLaunchArcadeGamePopout,
  onSendArcadeFriendInvite,
  onInviteFriendToExistingRoom,
  onChallengeFriendFromDrawer,
  onOpenSetupWizard,
  onOpenBuildBreakdown,
  expandedWalkthrough,
  onCloseExpandedWalkthrough,
  onOpenWalkthroughPopout,
  onPullOutMiniWalkthrough,
  onPullOutMiniMap,
  onPreviewWalkthrough,
  walkthroughCompletedIds,
  onToggleWalkthroughCompleted,
  discordRpcStatus,
  autoActivityLabel,
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: LootWatchHudProps) {
  const [navSide, setNavSide] = useState<NavSide>(() => readNavSide());
  const [navSize, setNavSize] = useState<NavSize>(() => readNavSize());
  const [overlayAnchor, setOverlayAnchor] = useState<OverlayAnchor>(() => readOverlayAnchor());
  const [tickerMode, setTickerMode] = useState<TickerMode>(() => readTickerMode());
  const [customBaseColor, setCustomBaseColor] = useState<string>(() => readCustomBaseColor());
  const [classicTheme, setClassicTheme] = useState<boolean>(() => isClassicDefaultTheme());
  useEffect(() => {
    const onCustom = () => {
      setNavSide(readNavSide());
      setNavSize(readNavSize());
      setOverlayAnchor(readOverlayAnchor());
      setTickerMode(readTickerMode());
      setCustomBaseColor(readCustomBaseColor());
      setClassicTheme(isClassicDefaultTheme());
    };
    window.addEventListener(UI_CUSTOM_EVENT, onCustom);
    return () => window.removeEventListener(UI_CUSTOM_EVENT, onCustom);
  }, []);

  const [friendsDrawerOpen, setFriendsDrawerOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState<boolean>(() => {
    try {
      const seen = localStorage.getItem('lootwatch_last_seen_version_v1');
      return seen !== APP_FALLBACK_VERSION;
    } catch {
      return false;
    }
  });
  const handleCloseChangelog = () => {
    setChangelogOpen(false);
    try {
      localStorage.setItem('lootwatch_last_seen_version_v1', APP_FALLBACK_VERSION);
    } catch {
      // ignore storage errors
    }
  };
  const [preselectedShareBuild, setPreselectedShareBuild] =
    useState<BuildRecord | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] =
    useState<DivisionCatalogItem | null>(null);
  const [selectedBreakdownBuild, setSelectedBreakdownBuild] =
    useState<BuildRecord | null>(null);
  const [mapsWideMode, setMapsWideMode] = useState(false);
  const [selectedWishlistId, setSelectedWishlistId] = useState<string | null>(null);
  const [selectedHappeningDetailId, setSelectedHappeningDetailId] =
    useState<string | null>(null);
  const [detailSourceTab, setDetailSourceTab] = useState<
    'happening' | 'search' | 'wishlist' | 'workbench' | null
  >(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareItem, setCompareItem] = useState<DivisionCatalogItem | null>(null);
  const [overlapStats, setOverlapStats] = useState(true);
  const [prototypeMode, setPrototypeMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lootwatch_search_prototype_mode_v1') === 'true';
    } catch {
      return false;
    }
  });
  const handleTogglePrototypeMode = () => {
    setPrototypeMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('lootwatch_search_prototype_mode_v1', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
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
  const isArcadeArenaExpanded = arcadeOpen && activeArcadeMatch !== null;
  const isWalkthroughExpanded = expandedWalkthrough !== null;
  const isExpandedPanelView = isArcadeArenaExpanded;

  const isBuildBreakdownOpen =
    !isExpandedPanelView &&
    selectedBreakdownBuild !== null;

  const isDetailOpen =
    !isExpandedPanelView &&
    selectedDetailItem !== null;
  const canCompareSelected =
    selectedDetailItem !== null &&
    (isWeaponItem(selectedDetailItem) || isArmorItem(selectedDetailItem));
  const isCompareOpen = isDetailOpen && canCompareSelected && compareOpen;
  const isCompareInlineOpen = !fullViewport && isCompareOpen;

  // Drive GPU-only left-edge slide-out/in animation strictly via transform: translate3d(...)
  // When showing (false -> true), paint one frame at -100% then slide smoothly to 0% over 200ms.
  const targetDrawerOpen = isDrawerOpen ?? isOverlayVisible;
  const [drawerSlideOpen, setDrawerSlideOpen] = useState<boolean>(targetDrawerOpen);
  useEffect(() => {
    if (!fullViewport) {
      setDrawerSlideOpen(targetDrawerOpen);
      return;
    }
    if (!targetDrawerOpen) {
      setDrawerSlideOpen(false);
      return;
    }
    // Double-rAF guarantees frame 1 paints offscreen at -100% before transitioning to 0%
    setDrawerSlideOpen(false);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setDrawerSlideOpen(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [fullViewport, targetDrawerOpen]);

  // Store user's manually dragged width separately as `baseOverlayWidth` so opening/closing
  // right-hand detail or build breakdown panels never overwrites their saved custom width.
  const [baseOverlayWidth, setBaseOverlayWidth] = useState<number>(() => {
    if (fullViewport) {
      const local = loadLocalWindowBounds();
      if (local && local.width >= 320) {
        return Math.min(1200, Math.max(360, Math.round(local.width)));
      }
      if (typeof window !== 'undefined' && window.innerWidth >= 360) {
        return Math.min(1200, Math.max(360, Math.round(window.innerWidth)));
      }
      return 540;
    }
    return presetSpec.width;
  });
  const [baseOverlayHeight, setBaseOverlayHeight] = useState<number>(() => {
    if (fullViewport) {
      const local = loadLocalWindowBounds();
      if (local && local.height >= 400) {
        return Math.min(4000, Math.max(560, Math.round(local.height)));
      }
      if (typeof window !== 'undefined' && window.innerHeight >= 400) {
        return Math.min(4000, Math.max(560, Math.round(window.innerHeight)));
      }
      return 1040;
    }
    return presetSpec.height;
  });
  const maxBaseAllowedWidth =
    typeof window !== 'undefined' && window.screen?.availWidth
      ? Math.max(440, Math.round(window.screen.availWidth * 0.30))
      : 540;
  const lockedBaseWidth = Math.min(baseOverlayWidth, maxBaseAllowedWidth);

  const isMapsWide =
    !isExpandedPanelView && activeTab === 'maps' && mapsWideMode;

  const stackGuideAndBuild =
    Boolean(isWalkthroughExpanded && expandedWalkthrough) &&
    Boolean(isBuildBreakdownOpen && selectedBreakdownBuild) &&
    Boolean(isDetailOpen && selectedDetailItem);

  const sidePanelExtensionWidth = stackGuideAndBuild
    ? 440 + DETAIL_PANEL_WIDTH + (isCompareInlineOpen ? COMPARE_PANEL_WIDTH : 0)
    : (isWalkthroughExpanded ? 380 : 0) +
      (isBuildBreakdownOpen ? BUILD_BREAKDOWN_PANEL_WIDTH : 0) +
      (isDetailOpen ? DETAIL_PANEL_WIDTH : 0) +
      (isCompareInlineOpen ? COMPARE_PANEL_WIDTH : 0);

  const rawExtensionWidth =
    isExpandedPanelView || isMapsWide
      ? Math.max(0, Math.max(760, lockedBaseWidth) - lockedBaseWidth)
      : sidePanelExtensionWidth;
  const maxTotalScreenWidth =
    typeof window !== 'undefined' && window.screen?.availWidth
      ? Math.min(1680, Math.round(window.screen.availWidth * 0.92))
      : 1680;
  const extensionWidth = Math.max(
    0,
    Math.min(rawExtensionWidth, Math.max(0, maxTotalScreenWidth - lockedBaseWidth))
  );

  // When stacked (Guide + Build + Detail), distribute extensionWidth exactly so there is zero empty gap on the right.
  const stackBaseTotal = 440 + DETAIL_PANEL_WIDTH + (isCompareInlineOpen ? COMPARE_PANEL_WIDTH : 0);
  const stackFitRatio =
    stackGuideAndBuild && sidePanelExtensionWidth > 0
      ? Math.min(1, extensionWidth / stackBaseTotal)
      : 1;
  const stackedColWidth = Math.round(440 * stackFitRatio);
  const stackedDetailWidth = Math.max(
    260,
    extensionWidth - stackedColWidth - (isCompareInlineOpen ? Math.round(COMPARE_PANEL_WIDTH * stackFitRatio) : 0)
  );

  const extensionWidthRef = React.useRef(extensionWidth);
  extensionWidthRef.current = extensionWidth;
  const suppressResizeCaptureRef = React.useRef(false);
  const suppressResizeTimerRef = React.useRef<number | null>(null);
  const resizeSaveDebounceRef = React.useRef<number | null>(null);

  // Hydrate baseOverlayWidth/Height from Rust (%LOCALAPPDATA%\LootWatch\window_bounds.json)
  // and keep localStorage (`lootwatch_window_bounds`) synced on every Rust window-bounds-saved event.
  useEffect(() => {
    if (!fullViewport) return;
    let active = true;
    void getSavedWindowBounds().then((saved) => {
      if (active && saved && saved.width >= 320 && saved.height >= 400) {
        setBaseOverlayWidth(Math.min(1200, Math.max(360, Math.round(saved.width))));
        setBaseOverlayHeight(Math.min(4000, Math.max(560, Math.round(saved.height))));
        saveLocalWindowBounds(saved);
      }
    });
    const unsubBounds = subscribeWindowBoundsSaved((saved) => {
      if (!active || extensionWidthRef.current > 0) return;
      if (saved.width >= 320 && saved.height >= 400) {
        setBaseOverlayWidth(Math.min(1200, Math.max(360, Math.round(saved.width))));
        setBaseOverlayHeight(Math.min(4000, Math.max(560, Math.round(saved.height))));
      }
    });
    return () => {
      active = false;
      unsubBounds();
    };
  }, [fullViewport]);

  // Track manual drag-resizes with 250ms debounce, ignore <320x400 events, and never overwrite
  // baseOverlayWidth while a right-hand extension panel is open.
  useEffect(() => {
    if (!fullViewport) {
      setBaseOverlayWidth(presetSpec.width);
      setBaseOverlayHeight(presetSpec.height);
      return;
    }
    const handleResize = () => {
      if (suppressResizeCaptureRef.current) return;
      if (extensionWidthRef.current > 0) return;
      const w = Math.round(window.innerWidth);
      const h = Math.round(window.innerHeight);
      if (w < 320 || h < 400) return;

      const nextW = Math.min(1200, Math.max(360, w));
      const nextH = Math.min(4000, Math.max(560, h));
      setBaseOverlayWidth(nextW);
      setBaseOverlayHeight(nextH);

      if (resizeSaveDebounceRef.current !== null) {
        window.clearTimeout(resizeSaveDebounceRef.current);
      }
      resizeSaveDebounceRef.current = window.setTimeout(() => {
        resizeSaveDebounceRef.current = null;
        if (suppressResizeCaptureRef.current || extensionWidthRef.current > 0) return;
        const prev = loadLocalWindowBounds();
        const bounds = {
          x: prev?.x ?? 0,
          y: prev?.y ?? 0,
          width: nextW,
          height: nextH,
        };
        void saveWindowBoundsToRust(bounds);
      }, 250);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeSaveDebounceRef.current !== null) {
        window.clearTimeout(resizeSaveDebounceRef.current);
        resizeSaveDebounceRef.current = null;
      }
    };
  }, [fullViewport, presetSpec.width, presetSpec.height]);

  const baseHeight = fullViewport ? baseOverlayHeight : presetSpec.height;
  const expandedWidth = lockedBaseWidth + extensionWidth;
  const fallbackWidthRef = React.useRef(lockedBaseWidth);
  const fallbackHeightRef = React.useRef(baseHeight);
  fallbackWidthRef.current = lockedBaseWidth;
  fallbackHeightRef.current = baseHeight;

  // Keep weapon/item detail & build breakdown panels open until manually closed.
  // Only close them when entering a full-viewport expanded panel (Arcade / Walkthrough).
  useEffect(() => {
    if (isExpandedPanelView) {
      if (selectedBreakdownBuild !== null) {
        setSelectedBreakdownBuild(null);
      }
      if (selectedDetailItem !== null) {
        setSelectedDetailItem(null);
        setSelectedWishlistId(null);
        setSelectedHappeningDetailId(null);
        setDetailSourceTab(null);
        setCompareOpen(false);
        setCompareItem(null);
        setOverlapStats(false);
      }
    }
    if (mapsWideMode && (isExpandedPanelView || activeTab !== 'maps')) {
      setMapsWideMode(false);
    }
  }, [
    activeTab,
    isExpandedPanelView,
    mapsWideMode,
    selectedBreakdownBuild,
    selectedDetailItem,
  ]);

  // Expand/collapse the native Tauri window outward to the right while keeping x anchored flush left
  // and preserving the user's saved `baseOverlayWidth`.
  const hasMountedExtRef = React.useRef(false);
  useEffect(() => {
    if (!hasMountedExtRef.current) {
      hasMountedExtRef.current = true;
      if (extensionWidth === 0) return;
    }
    let active = true;
    suppressResizeCaptureRef.current = true;
    if (suppressResizeTimerRef.current !== null) {
      window.clearTimeout(suppressResizeTimerRef.current);
      suppressResizeTimerRef.current = null;
    }
    void setOverlayExtension(
      extensionWidth,
      fallbackWidthRef.current,
      fallbackHeightRef.current
    )
      .then((returnedBase) => {
        if (
          active &&
          extensionWidth === 0 &&
          typeof returnedBase === 'number' &&
          returnedBase >= 360
        ) {
          setBaseOverlayWidth(Math.round(returnedBase));
        }
      })
      .finally(() => {
        suppressResizeTimerRef.current = window.setTimeout(() => {
          suppressResizeCaptureRef.current = false;
          suppressResizeTimerRef.current = null;
        }, 280);
      });
    return () => {
      active = false;
    };
  }, [extensionWidth]);

  useEffect(() => {
    return () => {
      if (suppressResizeTimerRef.current !== null) {
        window.clearTimeout(suppressResizeTimerRef.current);
      }
      if (extensionWidthRef.current > 0) {
        void setOverlayExtension(0, fallbackWidthRef.current, fallbackHeightRef.current);
      }
    };
  }, []);

  const handleSelectWindowPreset = (presetId: WindowSizePreset) => {
    onUpdateSettings({ windowPreset: presetId });
    suppressResizeCaptureRef.current = true;
    if (suppressResizeTimerRef.current !== null) {
      window.clearTimeout(suppressResizeTimerRef.current);
    }

    if (presetId === 'standard') {
      void snapOverlayToStandardDrawer()
        .then((snapped) => {
          if (snapped) {
            setBaseOverlayWidth(snapped.width);
            setBaseOverlayHeight(snapped.height);
          } else {
            setBaseOverlayWidth(WINDOW_SIZE_PRESETS.standard.width);
            setBaseOverlayHeight(WINDOW_SIZE_PRESETS.standard.height);
          }
        })
        .finally(() => {
          suppressResizeTimerRef.current = window.setTimeout(() => {
            suppressResizeCaptureRef.current = false;
            suppressResizeTimerRef.current = null;
          }, 280);
        });
      return;
    }

    const next = WINDOW_SIZE_PRESETS[presetId];
    setBaseOverlayWidth(next.width);
    setBaseOverlayHeight(next.height);
    void setOverlaySize(next.width, next.height).finally(() => {
      suppressResizeTimerRef.current = window.setTimeout(() => {
        suppressResizeCaptureRef.current = false;
        suppressResizeTimerRef.current = null;
      }, 280);
    });
  };

  const activeWishlist = wishlist.filter((w) => !w.acquired);
  const resolvedHolidayTheme =
    activeHolidayThemeProp !== undefined
      ? activeHolidayThemeProp
      : resolveEffectiveHolidayTheme({
          festiveTheme: settings.festiveTheme,
          override: settings.holidayThemeOverride ?? 'auto',
        });
  const isFestive = Boolean(resolvedHolidayTheme);
  const resolvedTheme = resolveThemeAccent(
    settings.themeAccent,
    settings.customThemeColor,
    isFestive,
    resolvedHolidayTheme?.colors ?? null,
    settings.colorMode ?? 'dark'
  );
  const accentColor = resolvedTheme.hex;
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
    setSelectedHappeningDetailId(null);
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
      setSelectedHappeningDetailId(null);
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

    setSelectedHappeningDetailId(null);
    setSelectedWishlistId(wishlistItem.id);
    setDetailSourceTab('wishlist');
    setSelectedDetailItem(catalogItem);
  };

  const openHappeningDetail = (
    targetId: string,
    catalogItem: DivisionCatalogItem
  ) => {
    if (selectedHappeningDetailId === targetId && detailSourceTab === 'happening') {
      setSelectedDetailItem(null);
      setSelectedWishlistId(null);
      setSelectedHappeningDetailId(null);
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

    setSelectedWishlistId(null);
    setSelectedHappeningDetailId(targetId);
    setDetailSourceTab('happening');
    setSelectedDetailItem(catalogItem);
  };

  const handleSelectHappeningMission = (mission: ProtoTrackMission) => {
    openHappeningDetail(mission.id, resolveCatalogItemForTargetLoot(mission));
  };

  const handleSelectHappeningCache = (cache: ProtoTrackCache) => {
    openHappeningDetail(cache.id, resolveCatalogItemForCache(cache));
  };

  const handleCloseDetail = () => {
    setSelectedDetailItem(null);
    setSelectedWishlistId(null);
    setSelectedHappeningDetailId(null);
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

  const handleToggleBuildBreakdown = (build: BuildRecord) => {
    onOpenBuildBreakdown(build);
    setSelectedWishlistId(null);
    setSelectedHappeningDetailId(null);
    // Keep any currently open weapon/item detail panel visible side-by-side with the build.
    setSelectedBreakdownBuild((prev) => (prev?.id === build.id ? null : build));
  };

  const handleCloseBuildBreakdown = () => {
    setSelectedBreakdownBuild(null);
  };

  const handleInspectBuildItemSideDetail = (item: DivisionCatalogItem) => {
    setSelectedWishlistId(null);
    setSelectedHappeningDetailId(null);
    setDetailSourceTab('workbench');
    setCompareOpen(false);
    setCompareItem(null);
    setOverlapStats(false);
    setSelectedDetailItem(item);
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
    { id: 'walkthroughs', label: 'Guides', icon: Compass },
    { id: 'maps', label: 'Maps', icon: MapIcon },
    { id: 'news', label: 'News', icon: Newspaper },
  ];

  const outerPreviewStyle: React.CSSProperties = fullViewport
    ? ({
        ...resolvedTheme.cssVars,
        borderColor: resolvedTheme.borderColor,
        boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.72), ${resolvedTheme.glowShadow}, inset 0 0 0 1px ${resolvedTheme.ringColor}`,
        // Native Windows builds use solid #0D0F14 + Win32 SetLayeredWindowAttributes opacity (zero per-pixel alpha / blur overhead)
        backgroundColor: '#0D0F14',
      } as React.CSSProperties)
    : ({
        ...resolvedTheme.cssVars,
        borderColor: resolvedTheme.borderColor,
        boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.72), ${resolvedTheme.glowShadow}, inset 0 0 0 1px ${resolvedTheme.ringColor}`,
        backgroundColor:
          settings.colorMode === 'light'
            ? `rgba(244, 246, 250, ${settings.opacity})`
            : `rgba(13, 15, 20, ${settings.opacity})`,
        width: `${expandedWidth}px`,
        maxWidth: 'calc(100vw - 32px)',
        height: `${baseHeight}px`,
        maxHeight: 'calc(100vh - 32px)',
      } as React.CSSProperties);

  const isSettingsActive = activeTab === 'settings';
  const isRightDock = overlayAnchor === 'top-right';
  const effectiveNavSide: NavSide = isRightDock ? 'right' : 'left';
  const fullViewportShapeClass = isRightDock
    ? 'w-screen h-screen rounded-l-2xl rounded-r-none border-r-0'
    : 'w-screen h-screen rounded-r-2xl rounded-l-none border-l-0';

  return (
    <div
      data-faction={
        settings.festiveTheme
          ? 'festive'
          : classicTheme
            ? 'classic'
            : settings.themeAccent
      }
      data-dev-ui={settings.mapPinDragEditorEnabled ? 'true' : undefined}
      className={`hud-theme-shell relative overflow-hidden border box-border shadow-2xl ${
        settings.colorMode === 'light' ? 'hud-light' : ''
      } ${
        settings.reduceAnimations ? 'hud-reduced-motion' : ''
      } ${
        fullViewport
          ? `${fullViewportShapeClass} transition-opacity ${
              drawerSlideOpen
                ? 'opacity-100 duration-[140ms] ease-out'
                : 'opacity-0 duration-[110ms] ease-in pointer-events-none'
            }`
          : `rounded-md transition-[opacity,transform,border-color,box-shadow] duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOverlayVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.98] pointer-events-none'
            }`
      } ${
        isClickThrough ? 'pointer-events-none select-none' : ''
      } ${!isOverlayVisible ? 'hud-suspended' : ''}`}
      style={
        settings.themeAccent === 'custom'
          ? {
              ...outerPreviewStyle,
              ['--custom-base-bg' as string]: customBaseColor,
            }
          : outerPreviewStyle
      }
    >
      {/* Zero-FPS pure-CSS ambient faction backgrounds (auto-paused when hidden, Light Mode, or Max FPS) */}
      <FactionAmbientLayer
        faction={isFestive ? 'festive' : classicTheme ? 'classic' : settings.themeAccent}
        isPaused={!isOverlayVisible}
        disabled={settings.reduceAnimations || settings.colorMode === 'light' || isFestive || classicTheme}
      />
      {/* Calendar-Aware Holiday & Division 2 Anniversary Particle Effects & Edge Lights (paused/unmounted when hidden) */}
      <FestiveSnowLayer
        active={isFestive}
        isPaused={!isOverlayVisible}
        holidayTheme={resolvedHolidayTheme}
      />
      <FestiveEdgeLights
        active={isFestive}
        isPaused={!isOverlayVisible}
        edge="top"
        holidayTheme={resolvedHolidayTheme}
      />
      <FestiveEdgeLights
        active={isFestive}
        isPaused={!isOverlayVisible}
        edge="bottom"
        holidayTheme={resolvedHolidayTheme}
      />

      {/* Root Scaled HUD Shell (80%–125% smooth zoom across text, icons, cards, rail & side panel) */}
      <div
        className="relative z-10 flex flex-row w-full h-full min-h-0 min-w-0 overflow-hidden"
        style={{ zoom: uiScale }}
      >
        {isArcadeArenaExpanded && activeArcadeMatch ? (
          <div className="relative flex flex-col w-full h-full min-w-0 min-h-0 overflow-hidden">
            <div
              className="h-[2px] w-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <div className="flex-1 min-h-0 overflow-hidden">
              <ArcadeGamePopoutWindow
                embedded
                match={activeArcadeMatch}
                profile={profile}
                friends={friends}
                arcadeRecords={arcadeRecords}
                isLoggedIn={isLoggedIn}
                inviteFeedback={arcadeInviteFeedback}
                initialOpacity={settings.opacity}
                themeAccent={settings.themeAccent}
                customThemeColor={settings.customThemeColor}
                onInviteFriendToRoom={onInviteFriendToExistingRoom}
                onMatchComplete={onRecordArcadeMatch}
                onBack={onBackToArcadeMenu}
                onClose={onCloseArcadeMenu}
                onMouseDownDrag={onMouseDownDrag}
              />
            </div>
          </div>
        ) : (
        <>
        {/* Primary LootWatch Overlay Column — width strictly locked when side extensions open */}
        <div
          className={`relative flex flex-col min-w-0 h-full overflow-hidden ${
            sidePanelExtensionWidth > 0 ? 'shrink-0' : 'flex-1'
          }`}
          style={
            sidePanelExtensionWidth > 0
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
            festiveTheme={isFestive}
            holidayTheme={resolvedHolidayTheme}
            disableDrag={fullViewport}
            onTogglePin={onTogglePin}
            onMouseDownDrag={onMouseDownDrag}
          />

          {/* Automatic Background App Update Banner */}
          {updateState.availableVersion &&
            (updateState.phase === 'available' ||
              updateState.phase === 'downloading' ||
              updateState.phase === 'ready-to-restart' ||
              updateState.phase === 'installing') && (
              <div className="w-full px-3 py-1.5 bg-[var(--accent-color)]/16 border-b border-[var(--accent-color)]/45 shrink-0 flex items-center justify-between gap-2 text-[10.5px]">
                <span className="flex items-center gap-1.5 font-semibold text-white truncate">
                  <Download
                    className={`w-3 h-3 text-[var(--accent-color)] shrink-0 ${
                      updateState.phase === 'downloading' ? 'animate-pulse' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {updateState.phase === 'downloading'
                      ? `Downloading Update ${formatVersionTag(updateState.availableVersion)} (${updateState.downloadProgress}%)...`
                      : updateState.phase === 'ready-to-restart'
                        ? `Update ${formatVersionTag(updateState.availableVersion)} Ready`
                        : updateState.phase === 'installing'
                          ? `Restarting to apply ${formatVersionTag(updateState.availableVersion)}...`
                          : `Update ${formatVersionTag(updateState.availableVersion)} Available`}
                  </span>
                </span>
                {updateState.phase === 'ready-to-restart' || updateState.phase === 'available' ? (
                  <button
                    type="button"
                    onClick={onInstallUpdate}
                    className="px-2 py-0.5 rounded bg-[var(--accent-color)] text-[#090B0F] font-mono text-[9.5px] font-bold hover:brightness-110 shrink-0 transition-all"
                  >
                    {updateState.phase === 'ready-to-restart'
                      ? 'Restart to Apply Update'
                      : 'Install Update'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTabChange('settings')}
                    className="font-mono text-[9.5px] text-[var(--accent-color)] shrink-0 hover:underline"
                  >
                    {updateState.downloadProgress}%
                  </button>
                )}
              </div>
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

          {/* Middle Split: Vertical Side Tab Rail (Left Dock / Mirrored Right Dock) + Scrollable Main Viewport */}
          <div className={`flex-1 min-h-0 flex ${effectiveNavSide === 'right' ? 'flex-row-reverse' : ''}`}>
            {(() => {
              const devRail = true;
              return (
            <nav
              aria-label="LootWatch Side Navigation"
              style={
                devRail
                  ? {
                      background:
                        'linear-gradient(180deg, color-mix(in srgb, var(--accent-color) 10%, var(--theme-bg, #0B0D13)) 0%, var(--theme-bg, #0B0D13) 42%, color-mix(in srgb, var(--accent-color) 6%, var(--theme-bg, #0B0D13)) 100%)',
                      borderColor: 'color-mix(in srgb, var(--accent-color) 28%, rgba(255,255,255,0.1))',
                      width: `${Math.round(68 * (settings.uiScale ?? 1))}px`,
                    }
                  : undefined
              }
              className={`py-2 shrink-0 ${effectiveNavSide === 'right' ? 'border-l' : 'border-r'} border-white/10 bg-[#0B0D13]/95 flex flex-col items-stretch select-none transition-[width] duration-150`}
            >
              {/* Dedicated Friends Button at Very Top (above Now) */}
              {devRail && (
                <div
                  className="px-2 pb-1 text-[7.5px] font-bold uppercase tracking-widest text-center"
                  style={{ color: 'color-mix(in srgb, var(--accent-color) 75%, #94a3b8)' }}
                >
                  Social
                </div>
              )}
              <button
                type="button"
                onClick={handleOpenFriendsDrawer}
                title="Account, Discord Profile & Friends"
                aria-label="Open Account and Friends Drawer"
                style={
                  devRail
                    ? {
                        borderColor: friendsDrawerOpen
                          ? 'var(--accent-color)'
                          : 'color-mix(in srgb, var(--accent-color) 32%, rgba(255,255,255,0.14))',
                        background: friendsDrawerOpen
                          ? 'color-mix(in srgb, var(--accent-color) 18%, transparent)'
                          : 'color-mix(in srgb, var(--accent-color) 8%, rgba(255,255,255,0.03))',
                      }
                    : undefined
                }
                className={`mx-1.5 mb-1.5 ${devRail ? 'py-2.5 rounded-lg' : 'py-2 rounded'} flex flex-col items-center justify-center gap-1 border transition-all ${
                  friendsDrawerOpen
                    ? 'text-[var(--accent-color)] border-[var(--accent-color)]/60 bg-[var(--accent-color)]/12'
                    : devRail
                      ? 'text-slate-100 hover:text-[var(--accent-color)]'
                      : 'text-slate-200 hover:text-white hover:bg-white/10 border-white/10 bg-white/[0.04]'
                }`}
              >
                <Users className={devRail ? 'w-5 h-5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
                <span className={`${devRail ? 'text-[10px]' : 'text-[9px]'} font-semibold tracking-wide whitespace-nowrap`}>
                  Friends
                </span>
              </button>

              <div
                className="mx-2 mb-1.5 border-t border-white/10"
                style={
                  devRail
                    ? { borderColor: 'color-mix(in srgb, var(--accent-color) 22%, rgba(255,255,255,0.08))' }
                    : undefined
                }
              />

              {/* Stacked Core Navigation Tabs */}
              <div className={`flex flex-col ${devRail ? 'gap-1 px-1.5 flex-1 justify-start' : 'gap-0.5'} overflow-y-auto hud-scroll`}>
                {railTabs.map((tab, idx) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const showDividerBefore =
                    devRail && (tab.id === 'search' || tab.id === 'walkthroughs');
                  const sectionLabel =
                    devRail && idx === 0
                      ? 'Live'
                      : devRail && tab.id === 'search'
                        ? 'Gear'
                        : devRail && tab.id === 'walkthroughs'
                          ? 'Intel'
                          : null;
                  return (
                    <React.Fragment key={tab.id}>
                      {showDividerBefore && (
                        <div
                          className="mx-1 my-1 border-t border-white/10"
                          style={{ borderColor: 'color-mix(in srgb, var(--accent-color) 22%, rgba(255,255,255,0.08))' }}
                        />
                      )}
                      {sectionLabel && (
                        <div
                          className="pt-0.5 pb-0.5 text-[7.5px] font-bold uppercase tracking-widest text-center"
                          style={{ color: 'color-mix(in srgb, var(--accent-color) 75%, #94a3b8)' }}
                        >
                          {sectionLabel}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => onTabChange(tab.id)}
                        style={
                          devRail && active
                            ? {
                                background: 'color-mix(in srgb, var(--accent-color) 18%, transparent)',
                                borderColor: 'color-mix(in srgb, var(--accent-color) 65%, transparent)',
                                boxShadow: '0 0 10px color-mix(in srgb, var(--accent-color) 22%, transparent)',
                              }
                            : devRail
                              ? {
                                  background: 'rgba(255,255,255,0.025)',
                                  borderColor: 'rgba(255,255,255,0.06)',
                                }
                              : undefined
                        }
                        className={`relative flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all ${
                          devRail ? 'py-2.5 px-1 rounded-lg border text-[10px] font-semibold' : 'py-2 px-1 text-[9px] font-semibold'
                        } ${
                          active
                            ? 'text-[var(--accent-color)] bg-white/[0.06]'
                            : devRail
                              ? 'text-slate-200 hover:text-[var(--accent-color)]'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                        }`}
                      >
                        {active && (
                          <span
                            className={`absolute ${effectiveNavSide === 'right' ? 'right-0 rounded-l' : 'left-0 rounded-r'} inset-y-1.5 w-[2.5px] bg-[var(--accent-color)]`}
                          />
                        )}
                        <Icon className={devRail ? 'w-5 h-5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
                        <span className="leading-none tracking-tight">
                          {tab.label}
                          {tab.badge !== undefined ? ` ${tab.badge}` : ''}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* 8-Bit Pixel Arcade Button directly above the Settings divider */}
              <div className="mt-auto pt-1">
                <button
                  type="button"
                  onClick={onOpenArcadeMenu}
                  title="Open 8-Bit Queue Arcade"
                  aria-label="Open 8-Bit Arcade"
                  className={`pixel-btn mx-1.5 mb-1.5 w-[calc(100%-12px)] py-2 px-1 flex flex-col items-center justify-center gap-1 border-2 transition-colors cursor-pointer ${
                    arcadeOpen
                      ? 'bg-[#FF6B00] text-[#090D16] border-amber-200 shadow-[0_0_0_1px_#090D16,inset_0_-2px_0_rgba(0,0,0,0.3)]'
                      : 'bg-[#0B101C] hover:bg-[#161F33] text-[#FF8C3A] hover:text-amber-200 border-[#FF6B00] shadow-[0_0_0_1px_#090D16,inset_0_-2px_0_rgba(255,107,0,0.28)]'
                  }`}
                >
                  <PixelGamepadIcon className="w-4 h-3.5 shrink-0" />
                  <span className="font-pixel text-[6.5px] leading-none tracking-tight whitespace-nowrap">
                    ARCADE
                  </span>
                </button>

                <div className="mx-2 mb-1.5 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => onTabChange('settings')}
                  title="Overlay Settings, Zoom & Window Size"
                  aria-label="Open Settings"
                  className={`relative w-full flex flex-col items-center justify-center gap-1 ${devRail ? 'py-2.5' : 'py-2'} px-1 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                    isSettingsActive
                      ? 'text-[var(--accent-color)] bg-white/[0.06]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                  }`}
                >
                  {isSettingsActive && (
                    <span
                      className={`absolute ${effectiveNavSide === 'right' ? 'right-0 rounded-l' : 'left-0 rounded-r'} inset-y-1.5 w-[2.5px] bg-[var(--accent-color)]`}
                    />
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
              );
            })()}

            {/* Main Tab Content */}
            <main className="flex-1 min-w-0 overflow-y-auto hud-scroll p-3">
              <div key={activeTab} className="animate-tab-in">
              <TabErrorBoundary tabName={activeTab}>
              {activeTab === 'happening' && (
                <HappeningNowTab
                  missions={protoMissions}
                  caches={protoCaches}
                  vendors={vendors}
                  vendorUsedFallback={vendorUsedFallback}
                  protoStatus={syncStatuses.prototrack}
                  wishlistedNames={wishlistedNames}
                  selectedDetailId={
                    detailSourceTab === 'happening' ? selectedHappeningDetailId : null
                  }
                  isRefreshing={isRefreshing}
                  compact={compact}
                  isOverlayVisible={isOverlayVisible}
                  onRefreshLive={onForceRefresh}
                  onTrackMission={onTrackMission}
                  onSelectMissionDetail={handleSelectHappeningMission}
                  onSelectCacheDetail={handleSelectHappeningCache}
                />
              )}

              {activeTab === 'search' && (
                <SearchTab
                  wishlistedNames={wishlistedNames}
                  compact={compact}
                  selectedItemId={
                    detailSourceTab === 'search' ? selectedDetailItem?.id ?? null : null
                  }
                  prototypeMode={prototypeMode}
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
                  onOpenBuildBreakdown={handleToggleBuildBreakdown}
                />
              )}

              {activeTab === 'walkthroughs' && (
                <Suspense
                  fallback={
                    <div className="p-4 text-[11px] text-slate-400">
                      Loading walkthroughs…
                    </div>
                  }
                >
                  <WalkthroughsTab
                    completedIds={walkthroughCompletedIds}
                    onToggleCompleted={onToggleWalkthroughCompleted}
                    onOpenWalkthroughPopout={onOpenWalkthroughPopout}
                    onPullOutMiniWalkthrough={onPullOutMiniWalkthrough}
                    onPreviewWalkthrough={onPreviewWalkthrough}
                    isLoggedIn={isLoggedIn}
                    devEditEnabled={Boolean(settings.mapPinDragEditorEnabled)}
                  />
                </Suspense>
              )}

              {activeTab === 'maps' && (
                <Suspense
                  fallback={
                    <div className="p-4 text-[11px] text-slate-400">
                      Loading tactical maps…
                    </div>
                  }
                >
                  <MapsTab
                    isWide={isMapsWide}
                    onToggleWide={() => setMapsWideMode((prev) => !prev)}
                    onPullOutMiniMap={onPullOutMiniMap}
                    enablePinDragEditor={Boolean(settings.mapPinDragEditorEnabled)}
                  />
                </Suspense>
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
                  onToggleAutoLaunchWithGame={onToggleAutoLaunchWithGame}
                  onForceRefresh={onForceRefresh}
                  isRefreshing={isRefreshing}
                  onResetDiscordPrompt={onResetDiscordPrompt}
                  onSignOut={onSignOut}
                  userId={profile.id}
                  ubisoftConnect={profile.ubisoft_connect ?? ''}
                  onUpdateUbisoftConnect={(next) =>
                    void onUpdateProfile({ ...profile, ubisoft_connect: next })
                  }
                  onOpenSetupWizard={onOpenSetupWizard}
                  prototypeMode={prototypeMode}
                  onTogglePrototypeMode={handleTogglePrototypeMode}
                  onClearCache={onClearCache}
                  onOpenChangelog={() => setChangelogOpen(true)}
                  syncStatuses={syncStatuses}
                  discordRpcStatus={discordRpcStatus}
                  updateState={updateState}
                  onCheckForUpdates={onCheckForUpdates}
                  onInstallUpdate={onInstallUpdate}
                />
              )}
              </TabErrorBoundary>
              </div>
            </main>
          </div>

          {/* Continuous News-Ticker (or Static / Hidden) UTC Timer Bar Pinned Along the Bottom */}
          {tickerMode !== 'hidden' && (
            <BottomTimerTicker
              autoRefreshOnReset={settings.autoRefreshOnReset}
              onTimerResetRefresh={onForceRefresh}
              isActive={isOverlayVisible}
              staticMode={settings.staticTimerBar || tickerMode === 'static'}
            />
          )}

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
            discordActivityStatus={
              profile.is_playing_division_2
                ? autoActivityLabel ||
                  discordRpcStatus.activity?.trim() ||
                  'Playing The Division 2'
                : 'In App'
            }
            discordActivityDetail=""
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
              onLaunchGamePopout={onLaunchArcadeGamePopout}
              onSendFriendInvite={onSendArcadeFriendInvite}
              onInviteFriendToRoom={onInviteFriendToExistingRoom}
              onMatchComplete={onRecordArcadeMatch}
              onClose={onCloseArcadeMenu}
            />
          )}

          {/* Changelog Modal (auto-opens on first install or version update) */}
          {changelogOpen && (
            <ChangelogModal onClose={handleCloseChangelog} />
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

        {/* When Guide + Build + Item Detail are ALL open, collapse Guide & Build into a 1×2 vertical stack */}
        {stackGuideAndBuild && expandedWalkthrough && selectedBreakdownBuild ? (
          <div
            className="relative h-full shrink-0 border-l border-white/12 overflow-hidden flex flex-col divide-y divide-white/12"
            style={{ width: `${Math.round(stackedColWidth / uiScale)}px` }}
          >
            <div className="h-1/2 min-h-0 overflow-hidden flex flex-col">
              <WalkthroughPopoutWindow
                embedded
                guide={expandedWalkthrough}
                completedIds={walkthroughCompletedIds}
                onToggleCompleted={onToggleWalkthroughCompleted}
                initialOpacity={settings.opacity}
                themeAccent={settings.themeAccent}
                customThemeColor={settings.customThemeColor}
                isPinnedOverride={isPinned}
                onTogglePinOverride={onTogglePin}
                onOpacityChange={(nextOp) => onUpdateSettings({ opacity: nextOp })}
                onPullOutMiniWalkthrough={onPullOutMiniWalkthrough}
                onClose={onCloseExpandedWalkthrough}
                onMouseDownDrag={onMouseDownDrag}
              />
            </div>
            <div className="h-1/2 min-h-0 overflow-hidden flex flex-col">
              <BuildBreakdownWindow
                embedded
                build={selectedBreakdownBuild}
                opacity={Math.max(0.94, settings.opacity)}
                themeAccent={settings.themeAccent}
                customThemeColor={settings.customThemeColor}
                festiveTheme={isFestive}
                holidayPalette={resolvedHolidayTheme?.colors ?? null}
                widthPx={Math.round(stackedColWidth / uiScale)}
                onInspectSideDetail={handleInspectBuildItemSideDetail}
                onClose={handleCloseBuildBreakdown}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Attached Side-by-Side Walkthrough Guide Extension (fixed non-resizable 380px column) */}
            {isWalkthroughExpanded && expandedWalkthrough && (
              <div
                className="relative h-full shrink-0 border-l border-white/12 overflow-hidden flex flex-col"
                style={{ width: `${Math.round(380 / uiScale)}px` }}
              >
                <WalkthroughPopoutWindow
                  embedded
                  guide={expandedWalkthrough}
                  completedIds={walkthroughCompletedIds}
                  onToggleCompleted={onToggleWalkthroughCompleted}
                  initialOpacity={settings.opacity}
                  themeAccent={settings.themeAccent}
                  customThemeColor={settings.customThemeColor}
                  isPinnedOverride={isPinned}
                  onTogglePinOverride={onTogglePin}
                  onOpacityChange={(nextOp) => onUpdateSettings({ opacity: nextOp })}
                  onPullOutMiniWalkthrough={onPullOutMiniWalkthrough}
                  onClose={onCloseExpandedWalkthrough}
                  onMouseDownDrag={onMouseDownDrag}
                />
              </div>
            )}

            {/* Attached Side-by-Side Build Breakdown Extension (+480px right, matching Search pop-out) */}
            {isBuildBreakdownOpen && selectedBreakdownBuild && (
              <BuildBreakdownWindow
                embedded
                build={selectedBreakdownBuild}
                opacity={Math.max(0.94, settings.opacity)}
                themeAccent={settings.themeAccent}
                customThemeColor={settings.customThemeColor}
                festiveTheme={isFestive}
                holidayPalette={resolvedHolidayTheme?.colors ?? null}
                widthPx={Math.round(BUILD_BREAKDOWN_PANEL_WIDTH / uiScale)}
                onInspectSideDetail={handleInspectBuildItemSideDetail}
                onClose={handleCloseBuildBreakdown}
              />
            )}
          </>
        )}

        {/* Attached Side-by-Side Item Detail & Stat Graph Extension (+340px right) */}
        {isDetailOpen && selectedDetailItem && (
          <ItemDetailSidePanel
            item={selectedDetailItem}
            isSaved={wishlistedNames.has(selectedDetailItem.name.toLowerCase())}
            compareOpen={isCompareOpen}
            compareItem={isCompareOpen ? compareItem : null}
            overlapStats={overlapStats}
            prototypeMode={prototypeMode}
            devEditEnabled={Boolean(settings.mapPinDragEditorEnabled)}
            widthPx={Math.round((stackGuideAndBuild ? stackedDetailWidth : DETAIL_PANEL_WIDTH) / uiScale)}
            onToggleCompare={() => {
              if (!canCompareSelected || !selectedDetailItem) return;
              if (fullViewport) {
                const safeCompare =
                  compareItem && compareItem.id !== selectedDetailItem.id
                    ? compareItem
                    : null;
                void openCompareWindow({
                  baseItem: selectedDetailItem,
                  compareItem: safeCompare,
                  overlapStats: true,
                });
                return;
              }
              if (compareOpen) {
                handleCloseCompare();
              } else {
                setCompareOpen(true);
                setOverlapStats(true);
              }
            }}
            onToggleOverlapStats={() => setOverlapStats((prev) => !prev)}
            onAddToWishlist={onAddCatalogItemToWishlist}
            onClose={() => {
              if (fullViewport) {
                void closeCompareWindow();
              }
              handleCloseDetail();
            }}
          />
        )}

        {/* Second Side-by-Side Comparison Extension (+340px right, inline browser preview only) */}
        {isCompareInlineOpen && selectedDetailItem && (
          <ItemCompareSidePanel
            baseItem={selectedDetailItem}
            compareItem={compareItem}
            overlapStats={overlapStats}
            wishlistedNames={wishlistedNames}
            widthPx={Math.round(COMPARE_PANEL_WIDTH / uiScale)}
            onSelectCompareItem={(nextItem) => {
              setCompareItem(nextItem);
              setOverlapStats(Boolean(nextItem));
            }}
            onToggleOverlapStats={() => setOverlapStats((prev) => !prev)}
            onAddToWishlist={onAddCatalogItemToWishlist}
            onClose={handleCloseCompare}
          />
        )}
        </>
        )}
      </div>
    </div>
  );
}


