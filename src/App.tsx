import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, Unlock, RotateCcw, Terminal, Crosshair } from 'lucide-react';
import { LootWatchHud } from './components/LootWatchHud';
import {
  SetupWizard,
  SETUP_COMPLETED_STORAGE_KEY,
} from './components/SetupWizard';
import { ArcadeInviteToastWindow } from './components/ArcadeInviteToastWindow';
import { BootStatusToastWindow } from './components/BootStatusToastWindow';
import { MiniPinWindow } from './components/MiniPinWindow';
import { resolveThemeAccent } from './lib/themeAccents';
import { appendAarReport } from './lib/aarHistory';
import { readCustomBaseColor, readOverlayAnchor, readToastScale, UI_CUSTOM_EVENT } from './lib/uiCustomization';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { LootSpotCalibratorWindow } from './components/LootSpotCalibratorWindow';
import { SquadLinkupToast } from './components/SquadLinkupToast';
import {
  AfterActionReportWindow,
  type AfterActionReportPayload,
} from './components/AfterActionReportWindow';
import { ArcadeGamePopoutWindow } from './components/ArcadeGamePopoutWindow';
import { ItemCompareSidePanel } from './components/ItemCompareSidePanel';
import { PixelGamepadIcon } from './components/ArcadePixelSprites';
import type { ActiveArcadeMatchConfig } from './components/QueueArcadeModal';
import { WindowsSetupModal } from './components/WindowsSetupModal';
import type { WalkthroughGuide } from './data/walkthroughsCatalog';
import {
  acceptArcadeInviteFromToast,
  closeArcadeGameWindow,
  closeCompareWindow,
  closeOverlayWindow,
  DEFAULT_DISCORD_CLIENT_ID,
  DEFAULT_OVERLAY_TOGGLE_HOTKEY,
  dismissArcadeInviteToast,
  emitWalkthroughProgressSync,
  getDiscordRpcStatus,
  getGameLaunchTriggerEnabled,
  getOverlayClickThrough,
  getOverlayVisible,
  getStartWithWindowsEnabled,
  isArcadeGameWindowRuntime,
  isCompareWindowRuntime,
  isMiniPinWindowRuntime,
  isTauriRuntime,
  loadArcadeMatchPayload,
  loadComparePayload,
  loadPendingArcadeInvite,
  matchesShortcutEvent,
  minimizeOverlayWindow,
  openArcadeGameWindow,
  openArcadeInviteToast,
  openMiniPinWindow,
  rebindOverlayHotkey,
  resolveGameMapFromText,
  saveArcadeMatchPayload,
  setActiveGameMap,
  saveWalkthroughGuideId,
  setDiscordRpcConfig,
  setGameExitBehavior,
  setGameLaunchTriggerEnabled,
  setOverlayClickThrough,
  setOverlayPinned,
  setStartWithWindows,
  setWindowOpacity,
  subscribeArcadeInviteDecisions,
  subscribeArcadeMatchLoad,
  subscribeArcadeRecordsSync,
  subscribeCompareLoad,
  subscribeArcadeToastPayload,
  subscribeAutoActivityChanged,
  subscribeDeepLinkAuth,
  subscribeDiscordRpcStatus,
  subscribeDivision2ProcessStatus,
  subscribeTauriOverlayEvents,
  subscribeWalkthroughProgressSync,
  syncWatcherSettingsToRust,
  type DiscordRpcStatus,
  type MiniWindowPayload,
} from './lib/tauriOverlay';
import {
  checkForAppUpdate,
  closePendingUpdate,
  downloadAndInstallAppUpdate,
  downloadAppUpdateInBackground,
  getInstalledAppVersion,
  INITIAL_APP_UPDATE_STATE,
  relaunchAppNow,
  type AppUpdateState,
  type Update,
} from './lib/appUpdater';
import {
  fetchDivGamingFeeds,
  fetchProtoTrackFeed,
} from './services/externalFeeds';
import {
  hydrateCachedLiveCatalog,
  syncDivGamingCatalog,
} from './services/divgaming';
import {
  acceptFriendRequest,
  clearAllLocalCaches,
  declineOrRemoveFriendship,
  deleteUserBuild,
  deleteUserWishlist,
  extractWalkthroughProgressFromUser,
  fetchArcadeRecords,
  fetchFriendships,
  fetchProfile,
  fetchSharedBuilds,
  fetchUserBuilds,
  fetchUserWishlist,
  handleDeepLinkAuthCallback,
  insertUserWishlist,
  isSupabaseConfigured,
  loadLocalArcadeRecords,
  loadLocalBuilds,
  loadLocalFriends,
  loadLocalProfile,
  loadLocalSharedBuilds,
  loadLocalWalkthroughProgress,
  loadLocalWishlist,
  mapAuthUserToProfile,
  recordArcadeMatchResult,
  saveLocalBuilds,
  saveLocalFriends,
  saveLocalProfile,
  saveLocalWalkthroughProgress,
  saveLocalWishlist,
  sendArcadeChallengeInvite,
  sendArcadeChallengeResponse,
  sendFriendRequest,
  shareBuildWithFriend,
  signInWithDiscord,
  signOutDiscord,
  subscribeArcadeInvites,
  subscribeTwoWayRealtime,
  supabase,
  syncWalkthroughProgressToSupabase,
  updatePresence,
  updateUserWishlistAcquired,
  upsertProfile,
  upsertUserBuild,
} from './services/supabase';
import { scanAndUpdateLivePresence } from './services/presenceScanner';
import { BUNDLED_WEEKLY_VENDORS } from './data/modsVendors';
import {
  normalizeHexColor,
  normalizeThemeAccentId,
} from './lib/themeAccents';
import {
  detectCalendarHolidayTheme,
  msUntilNextLocalMidnight,
  resolveEffectiveHolidayTheme,
  type HolidayThemeOverride,
} from './data/holidayThemes';
import type {
  AgentProfile,
  ArcadeChallengeInvite,
  ArcadeGameType,
  ArcadeRecord,
  BuildRecord,
  DivGamingCommunityBuild,
  DivGamingNewsArticle,
  DivisionCatalogItem,
  FeedSyncStatus,
  FriendRecord,
  HudTab,
  OverlaySettings,
  ProtoTrackCache,
  ProtoTrackMission,
  SharedBuildRecord,
  VendorEntry,
  WishlistRecord,
} from './types/lootwatch';

const PREVIEW_BACKDROP =
  '/src/assets/images/dc_tactical_backdrop_1797087498904.jpg';

const SETTINGS_STORAGE_KEY = 'lootwatch_overlay_settings_v2';
const DISCORD_PROMPT_DISMISSED_KEY = 'lootwatch_discord_prompt_dismissed_v1';
const OVERLAY_PINNED_STORAGE_KEY = 'lootwatch_overlay_pinned_v1';
const PREVIEW_HUD_OFFSET_STORAGE_KEY = 'lootwatch_preview_hud_offset_v1';

const SETTINGS_SCHEMA_VERSION = 5;

const DEFAULT_SETTINGS: OverlaySettings = {
  settingsVersion: SETTINGS_SCHEMA_VERSION,
  themeAccent: 'shd-orange',
  colorMode: 'dark',
  customThemeColor: '#FF6B00',
  festiveTheme: false,
  holidayThemeOverride: 'auto',
  lastAutoHolidayId: null,
  mapPinDragEditorEnabled: false,
  opacity: 1,
  uiScale: 1,
  windowPreset: 'standard',
  density: 'standard',
  reduceAnimations: false,
  autoRefreshOnReset: true,
  showLockedGameplayStrip: true,
  divGamingApiKeyOverride: '',
  toggleHotkey: DEFAULT_OVERLAY_TOGGLE_HOTKEY,
  startWithWindows: false,
  autoLaunchWithGame: true,
  autoOpenOnGameStart: true,
  autoHideOnGameFocus: true,
  onGameExitAction: 'exit',
  minimizeToTrayOnClose: true,
  staticTimerBar: false,
  discordRichPresenceEnabled: true,
  discordClientId: DEFAULT_DISCORD_CLIENT_ID,
  discordActivityStatus: 'In Free Roam',
  discordActivityDetail: '',
};

interface ClickPing {
  id: number;
  x: number;
  y: number;
}

function resolveFallbackDiscordRpcStatus(s: OverlaySettings): DiscordRpcStatus {
  const clientId = DEFAULT_DISCORD_CLIENT_ID;
  if (!s.discordRichPresenceEnabled) {
    return {
      state: 'disabled',
      message: 'Disabled',
      clientId,
      gameRunning: false,
      activity: s.discordActivityStatus,
    };
  }
  if (!/^\d{16,24}$/.test(clientId)) {
    return {
      state: 'missing_app_id',
      message: 'Enter App ID',
      clientId,
      gameRunning: false,
      activity: s.discordActivityStatus,
    };
  }
  return {
    state: 'waiting',
    message: 'Waiting for Discord',
    clientId,
    gameRunning: false,
    activity: s.discordActivityStatus,
  };
}

function normalizeLegacyDiscordActivity(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return 'In Free Roam';
  switch (trimmed) {
    case 'In Free Roam — Washington D.C.':
    case 'Legendary Stronghold':
    case 'Inspecting Builds in LootWatch':
      return 'In Free Roam';
    case 'Farming Countdown':
      return 'Countdown';
    case 'Running Incursion / Raid':
      return 'In Incursion';
    case 'Dark Zone Patrol':
      return 'Dark Zone Sweat';
    default:
      return trimmed;
  }
}

function readStoredSettings(): OverlaySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OverlaySettings>;
      const merged: OverlaySettings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        discordClientId: DEFAULT_DISCORD_CLIENT_ID,
        discordActivityStatus: normalizeLegacyDiscordActivity(
          parsed.discordActivityStatus
        ),
        discordActivityDetail:
          typeof parsed.discordActivityDetail === 'string'
            ? parsed.discordActivityDetail
            : '',
        themeAccent: normalizeThemeAccentId(parsed.themeAccent),
        customThemeColor: normalizeHexColor(parsed.customThemeColor, '#FF6B00'),
        festiveTheme: Boolean(parsed.festiveTheme),
        holidayThemeOverride:
          typeof parsed.holidayThemeOverride === 'string'
            ? (parsed.holidayThemeOverride as HolidayThemeOverride)
            : 'auto',
        lastAutoHolidayId: parsed.lastAutoHolidayId ?? null,
      };
      if (
        parsed.discordClientId !== DEFAULT_DISCORD_CLIENT_ID ||
        !parsed.settingsVersion ||
        parsed.settingsVersion < SETTINGS_SCHEMA_VERSION
      ) {
        merged.discordClientId = DEFAULT_DISCORD_CLIENT_ID;
        if (!parsed.settingsVersion || parsed.settingsVersion < SETTINGS_SCHEMA_VERSION) {
          merged.settingsVersion = SETTINGS_SCHEMA_VERSION;
          merged.startWithWindows = false;
          merged.autoLaunchWithGame = parsed.autoLaunchWithGame ?? true;
          merged.onGameExitAction = 'exit';
        }
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
      return merged;
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

/**
 * Standalone frameless always-on-top Tauri v2 WebviewWindow (`label: 'arcade-invite-toast'`)
 * rendered when opened via `index.html?window=arcade-invite-toast` even if the main HUD is hidden.
 */
function ArcadeInviteToastPopoutApp() {
  const [invite, setInvite] = useState<ArcadeChallengeInvite | null>(() =>
    loadPendingArcadeInvite()
  );
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const localProfile = useMemo(() => loadLocalProfile(), []);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setAuthUserId(data.session?.user?.id ?? null);
    });
  }, []);

  useEffect(() => {
    return subscribeArcadeToastPayload((nextInvite) => {
      setInvite(nextInvite);
    });
  }, []);

  const handleAccept = useCallback(
    async (acceptedInvite: ArcadeChallengeInvite) => {
      await sendArcadeChallengeResponse({
        inviteId: acceptedInvite.inviteId,
        roomId: acceptedInvite.roomId,
        gameType: acceptedInvite.gameType,
        accepted: true,
        fromUserId: authUserId ?? localProfile.id,
        fromDisplayName: localProfile.display_name || localProfile.username,
        toUserId: acceptedInvite.fromUserId,
      });
      setInvite(null);
      await acceptArcadeInviteFromToast(acceptedInvite);
    },
    [authUserId, localProfile.display_name, localProfile.id, localProfile.username]
  );

  const handleDecline = useCallback(
    async (declinedInvite: ArcadeChallengeInvite) => {
      await sendArcadeChallengeResponse({
        inviteId: declinedInvite.inviteId,
        roomId: declinedInvite.roomId,
        gameType: declinedInvite.gameType,
        accepted: false,
        fromUserId: authUserId ?? localProfile.id,
        fromDisplayName: localProfile.display_name || localProfile.username,
        toUserId: declinedInvite.fromUserId,
      });
      setInvite(null);
      await dismissArcadeInviteToast(declinedInvite);
    },
    [authUserId, localProfile.display_name, localProfile.id, localProfile.username]
  );

  if (!invite) {
    return <div className="w-screen h-screen bg-transparent" />;
  }

  return (
    <ArcadeInviteToastWindow
      fullViewport
      invite={invite}
      onAccept={(inv) => void handleAccept(inv)}
      onDecline={(inv) => void handleDecline(inv)}
    />
  );
}

/**
 * Standalone frameless, click-through top-left ReShade-style Tauri v2 WebviewWindow
 * (`label: 'reshade-banner'`) spawned at (16, 16) once The Division 2 reaches its menu.
 */
interface SquadToastItem {
  id: string;
  friendName: string;
  sessions: number;
  minutes: number;
  streakDays?: number;
  mode?: 'online' | 'squad' | 'reset' | 'recap';
  statusText?: string;
}

function useLiveStoredSettings() {
  const [stored, setStored] = useState(() => readStoredSettings());
  useEffect(() => {
    const sync = () => setStored(readStoredSettings());
    window.addEventListener('storage', sync);
    window.addEventListener(UI_CUSTOM_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(UI_CUSTOM_EVENT, sync);
    };
  }, []);
  return stored;
}

function SquadLinkupToastPopoutApp() {
  const stored = useLiveStoredSettings();
  const activeHoliday = useMemo(
    () =>
      resolveEffectiveHolidayTheme({
        festiveTheme: stored.festiveTheme,
        override: stored.holidayThemeOverride,
      }),
    [stored.festiveTheme, stored.holidayThemeOverride]
  );
  const baseAccent = useMemo(
    () => resolveThemeAccent(stored.themeAccent, stored.customThemeColor).hex,
    [stored.themeAccent, stored.customThemeColor]
  );
  const accentHex = activeHoliday ? activeHoliday.colors.primary : baseAccent;
  const secondaryHex = activeHoliday ? activeHoliday.colors.secondary : baseAccent;
  const baseColor = stored.themeAccent === 'custom' && !activeHoliday ? readCustomBaseColor() : undefined;
  const [toastScale, setToastScale] = useState(() => readToastScale());
  const [queue, setQueue] = useState<SquadToastItem[]>([]);
  const seenEventIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const onCustom = () => setToastScale(readToastScale());
    window.addEventListener(UI_CUSTOM_EVENT, onCustom);
    return () => window.removeEventListener(UI_CUSTOM_EVENT, onCustom);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('lw-transparent-window');
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';

    const pushFromStorage = () => {
      try {
        const raw = localStorage.getItem('lootwatch_squad_toast_payload_v1');
        if (!raw) return;
        const parsed = JSON.parse(raw) as Omit<SquadToastItem, 'id'> & { eventId?: string };
        if (parsed.eventId) {
          if (seenEventIdsRef.current.has(parsed.eventId)) return;
          seenEventIdsRef.current.add(parsed.eventId);
        }
        const item: SquadToastItem = {
          ...parsed,
          id: parsed.eventId || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        setQueue((prev) => [...prev.slice(-5), item]);
      } catch {
        // ignore
      }
    };

    pushFromStorage();
    let unlisten: (() => void) | undefined;
    void import('@tauri-apps/api/event').then(({ listen }) =>
      listen('squad-linkup-toast-show', () => {
        pushFromStorage();
      }).then((fn) => {
        unlisten = fn;
      })
    );
    return () => {
      document.documentElement.classList.remove('lw-transparent-window');
      unlisten?.();
    };
  }, []);

  const handleDismiss = (id: string) => {
    setQueue((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        void import('@tauri-apps/api/core').then(({ invoke }) =>
          invoke('hide_squad_linkup_toast').catch(() => {})
        );
      }
      return next;
    });
  };

  return (
    <div className="w-screen h-screen bg-transparent overflow-hidden flex flex-col-reverse items-start justify-start gap-2 p-2">
      {queue.map((item) => (
        <div
          key={item.id}
          className="transition-all duration-300 ease-out"
        >
          <SquadLinkupToast
            friendName={item.friendName}
            sessions={item.sessions}
            minutes={item.minutes}
            streakDays={item.streakDays}
            mode={item.mode}
            statusText={item.statusText}
            accentColor={accentHex}
            secondaryAccentColor={secondaryHex}
            baseColor={baseColor}
            scale={toastScale}
            autoFadeMs={item.mode === 'recap' ? 9000 : 7500}
            onClose={() => handleDismiss(item.id)}
          />
        </div>
      ))}
    </div>
  );
}

function AfterActionReportPopoutApp() {
  const stored = useLiveStoredSettings();
  const activeHoliday = useMemo(
    () =>
      resolveEffectiveHolidayTheme({
        festiveTheme: stored.festiveTheme,
        override: stored.holidayThemeOverride,
      }),
    [stored.festiveTheme, stored.holidayThemeOverride]
  );
  const baseAccent = useMemo(
    () => resolveThemeAccent(stored.themeAccent, stored.customThemeColor).hex,
    [stored.themeAccent, stored.customThemeColor]
  );
  const accentHex = activeHoliday ? activeHoliday.colors.primary : baseAccent;
  const secondaryHex = activeHoliday ? activeHoliday.colors.secondary : baseAccent;
  const baseColor = stored.themeAccent === 'custom' && !activeHoliday ? readCustomBaseColor() : undefined;
  const [payload, setPayload] = useState<AfterActionReportPayload | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('lw-transparent-window');
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';

    const readPayload = () => {
      try {
        const raw = localStorage.getItem('lootwatch_aar_payload_v1');
        if (!raw) return;
        setPayload(JSON.parse(raw) as AfterActionReportPayload);
      } catch {
        // ignore
      }
    };
    readPayload();
    let unlisten: (() => void) | undefined;
    void import('@tauri-apps/api/event').then(({ listen }) =>
      listen('after-action-report-show', () => readPayload()).then((fn) => {
        unlisten = fn;
      })
    );
    return () => {
      document.documentElement.classList.remove('lw-transparent-window');
      unlisten?.();
    };
  }, []);

  if (!payload) return null;
  return (
    <div className="w-screen h-screen bg-transparent overflow-hidden flex items-end justify-center p-2">
      <AfterActionReportWindow
        payload={payload}
        accentColor={accentHex}
        secondaryAccentColor={secondaryHex}
        baseColor={baseColor}
        autoFadeMs={9000}
        onClose={() => {
          void import('@tauri-apps/api/core').then(({ invoke }) =>
            invoke('hide_after_action_report').catch(() => {})
          );
        }}
      />
    </div>
  );
}

function ReshadeBannerPopoutApp() {
  const stored = useLiveStoredSettings();
  const activeHoliday = useMemo(
    () =>
      resolveEffectiveHolidayTheme({
        festiveTheme: stored.festiveTheme,
        override: stored.holidayThemeOverride,
      }),
    [stored.festiveTheme, stored.holidayThemeOverride]
  );
  const baseAccent = useMemo(
    () => resolveThemeAccent(stored.themeAccent, stored.customThemeColor).hex,
    [stored.themeAccent, stored.customThemeColor]
  );
  const accentHex = activeHoliday ? activeHoliday.colors.primary : baseAccent;
  const secondaryHex = activeHoliday ? activeHoliday.colors.secondary : baseAccent;
  const baseColor = stored.themeAccent === 'custom' && !activeHoliday ? readCustomBaseColor() : undefined;
  const [toastScale, setToastScale] = useState(() => readToastScale());
  useEffect(() => {
    const onCustom = () => setToastScale(readToastScale());
    window.addEventListener(UI_CUSTOM_EVENT, onCustom);
    return () => window.removeEventListener(UI_CUSTOM_EVENT, onCustom);
  }, []);
  const params = useMemo(
    () =>
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams(),
    []
  );
  const version = params.get('version') || '0.1.0-alpha.2';
  const hotkey = params.get('hotkey') || stored.toggleHotkey || 'F9';
  return (
    <BootStatusToastWindow
      fullViewport
      version={version}
      toggleHotkey={hotkey}
      accentColor={accentHex}
      secondaryAccentColor={secondaryHex}
      baseColor={baseColor}
      scale={toastScale}
    />
  );
}

function formatArcadeGameLabel(gameType: ArcadeGameType): string {
  switch (gameType) {
    case 'battleship':
      return '8-Bit Battleship';
    case 'pool':
      return '3D Pixel 8-Ball Pool';
    case 'tetris':
      return '8-Bit Tetris VS';
    case 'connect4':
      return '8-Bit Connect 4';
    default:
      return '8-Bit Tic-Tac-Toe';
  }
}

function ArcadeGamePopoutApp() {
  const stored = useMemo(() => readStoredSettings(), []);
  const [session, setSession] = useState(() => loadArcadeMatchPayload());

  useEffect(() => {
    return subscribeArcadeMatchLoad((next) => {
      setSession(next);
    });
  }, []);

  if (!session?.match) {
    return (
      <div className="w-screen h-screen bg-[#0D0F14] text-slate-300 flex items-center justify-center p-6 text-sm rounded-[8px] border border-white/15">
        No active Arcade match loaded. Launch a game from LootWatch.
      </div>
    );
  }

  return (
    <ArcadeGamePopoutWindow
      fullViewport
      match={session.match}
      profile={session.profile}
      friends={session.friends}
      arcadeRecords={session.arcadeRecords}
      isLoggedIn={session.isLoggedIn}
      initialOpacity={Math.max(0.85, stored.opacity)}
      themeAccent={stored.themeAccent}
      customThemeColor={stored.customThemeColor}
      onMatchComplete={async ({ friendId, gameType, didWin, updateBothViaRpc }) => {
        const activeUserId = session.profile.id || 'local-agent';
        const res = await recordArcadeMatchResult({
          userId: activeUserId,
          friendId,
          gameType,
          didWin,
          updateBothViaRpc,
        });
        setSession((prev) => {
          if (!prev) return prev;
          const exists = prev.arcadeRecords.some(
            (r) => r.user_id === res.data.user_id && r.friend_id === res.data.friend_id
          );
          const nextRecords = exists
            ? prev.arcadeRecords.map((r) =>
                r.user_id === res.data.user_id && r.friend_id === res.data.friend_id
                  ? res.data
                  : r
              )
            : [res.data, ...prev.arcadeRecords];
          return { ...prev, arcadeRecords: nextRecords };
        });
      }}
      onClose={() => void closeArcadeGameWindow()}
      onBack={() => void closeArcadeGameWindow()}
    />
  );
}

function ComparePopoutApp() {
  const [payload, setPayload] = useState(() => loadComparePayload());
  const [wishlistNames] = useState<Set<string>>(() => {
    try {
      const local = loadLocalWishlist();
      return new Set(local.map((w) => w.item_name.toLowerCase()));
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    return subscribeCompareLoad((next) => {
      setPayload(next);
    });
  }, []);

  if (!payload?.baseItem) {
    return (
      <div className="w-screen h-screen bg-[#0D0F14] text-slate-300 flex items-center justify-center p-6 text-xs rounded-[8px] border border-white/15">
        No item selected to compare. Click Compare in LootWatch Item Details.
      </div>
    );
  }

  return (
    <ItemCompareSidePanel
      fullViewport
      baseItem={payload.baseItem as DivisionCatalogItem}
      compareItem={(payload.compareItem as DivisionCatalogItem | null) ?? null}
      overlapStats={payload.overlapStats}
      wishlistedNames={wishlistNames}
      onSelectCompareItem={(nextItem) =>
        setPayload((prev) =>
          prev
            ? { ...prev, compareItem: nextItem, overlapStats: nextItem ? prev.overlapStats : false }
            : prev
        )
      }
      onToggleOverlapStats={() =>
        setPayload((prev) => (prev ? { ...prev, overlapStats: !prev.overlapStats } : prev))
      }
      onAddToWishlist={() => {}}
      onClose={() => void closeCompareWindow()}
    />
  );
}

export default function App() {
  const popoutRoute = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const fromQuery = new URLSearchParams(window.location.search).get('window');
    if (fromQuery) return fromQuery;
    try {
      const label = getCurrentWindow().label;
      if (
        label === 'squad-linkup-toast' ||
        label === 'after-action-report' ||
        label === 'reshade-banner' ||
        label === 'loot-calibrator' ||
        label === 'arcade-invite-toast'
      ) {
        return label;
      }
    } catch {
      // ignore outside Tauri
    }
    return null;
  }, []);
  const isMiniPin = useMemo(() => isMiniPinWindowRuntime(), []);
  const isArcadeGame = useMemo(() => isArcadeGameWindowRuntime(), []);
  const isCompareWin = useMemo(() => isCompareWindowRuntime(), []);

  if (isMiniPin || popoutRoute === 'mini-pin-window') {
    return <MiniPinWindow />;
  }
  if (isArcadeGame || popoutRoute === 'arcade-game') {
    return <ArcadeGamePopoutApp />;
  }
  if (isCompareWin || popoutRoute === 'compare-window') {
    return <ComparePopoutApp />;
  }
  if (popoutRoute === 'arcade-invite-toast') {
    return <ArcadeInviteToastPopoutApp />;
  }
  if (popoutRoute === 'reshade-banner') {
    return <ReshadeBannerPopoutApp />;
  }
  if (popoutRoute === 'loot-calibrator') {
    return <LootSpotCalibratorWindow />;
  }
  if (popoutRoute === 'squad-linkup-toast') {
    return <SquadLinkupToastPopoutApp />;
  }
  if (popoutRoute === 'after-action-report') {
    return <AfterActionReportPopoutApp />;
  }

  return <MainOverlayApp />;
}

function MainOverlayApp() {
  const inTauri = useMemo(() => isTauriRuntime(), []);

  const [activeTab, setActiveTab] = useState<HudTab>('happening');
  const [settings, setSettings] = useState<OverlaySettings>(() => readStoredSettings());

  const [isClickThrough, setIsClickThrough] = useState(false);
  const [isOverlayVisible, setIsOverlayVisible] = useState(true);
  const [isDocHidden, setIsDocHidden] = useState<boolean>(() =>
    typeof document === 'undefined' ? false : document.hidden
  );
  const effectiveOverlayVisible = isOverlayVisible && !isDocHidden;

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsDocHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Automatic local calendar holiday & Division 2 Anniversary detection (startup + midnight + wake)
  const [calendarNow, setCalendarNow] = useState<Date>(() => new Date());

  const applyCalendarHolidaySync = useCallback((now: Date) => {
    setCalendarNow(now);
    const detected = detectCalendarHolidayTheme(now);
    setSettings((prev) => {
      const override = prev.holidayThemeOverride ?? 'auto';
      // Don't touch settings if Developer Settings preview override is active
      if (override !== 'auto') return prev;

      const detectedId = detected?.id ?? null;
      const lastAutoId = prev.lastAutoHolidayId ?? null;

      // Entering a new holiday window OR rolling directly into the next holiday (e.g., Dec 28 -> Dec 29)
      if (detectedId && detectedId !== lastAutoId) {
        const next: OverlaySettings = {
          ...prev,
          festiveTheme: true,
          lastAutoHolidayId: detectedId,
        };
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      }

      // Leaving a holiday window cleanly resets back to standard Faction/Hunter/Rogue theme
      if (!detectedId && lastAutoId !== null) {
        const next: OverlaySettings = {
          ...prev,
          festiveTheme: false,
          lastAutoHolidayId: null,
        };
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      }

      return prev;
    });
  }, []);

  useEffect(() => {
    applyCalendarHolidaySync(new Date());
    let midnightTimer: number | null = null;
    let disposed = false;

    const scheduleMidnightCheck = () => {
      if (midnightTimer !== null) window.clearTimeout(midnightTimer);
      midnightTimer = window.setTimeout(() => {
        if (disposed) return;
        const now = new Date();
        applyCalendarHolidaySync(now);
        scheduleMidnightCheck();
      }, msUntilNextLocalMidnight(new Date()));
    };

    scheduleMidnightCheck();

    const onWakeCheck = () => {
      if (!document.hidden) {
        applyCalendarHolidaySync(new Date());
        scheduleMidnightCheck();
      }
    };
    document.addEventListener('visibilitychange', onWakeCheck);

    return () => {
      disposed = true;
      if (midnightTimer !== null) window.clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', onWakeCheck);
    };
  }, [applyCalendarHolidaySync]);

  const activeHolidayTheme = useMemo(
    () =>
      resolveEffectiveHolidayTheme({
        festiveTheme: settings.festiveTheme,
        override: settings.holidayThemeOverride ?? 'auto',
        date: calendarNow,
      }),
    [settings.festiveTheme, settings.holidayThemeOverride, calendarNow]
  );
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem(OVERLAY_PINNED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  // First-Run Setup Wizard (persisted via localStorage `lootwatch_setup_completed`)
  const [showSetupWizard, setShowSetupWizard] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SETUP_COMPLETED_STORAGE_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  // First-startup "Link Discord" recommendation pop-up (only if Setup Wizard was already completed previously)
  const [showDiscordStartupPopup, setShowDiscordStartupPopup] = useState<boolean>(() => {
    try {
      if (localStorage.getItem(SETUP_COMPLETED_STORAGE_KEY) !== 'true') {
        return false;
      }
      return localStorage.getItem(DISCORD_PROMPT_DISMISSED_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  // Browser preview draggable HUD offset (persisted across reloads) & click-through proof pings
  const [hudOffset, setHudOffset] = useState<{ x: number; y: number }>(() => {
    try {
      const raw = localStorage.getItem(PREVIEW_HUD_OFFSET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown };
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return { x: parsed.x, y: parsed.y };
        }
      }
    } catch {
      // ignore
    }
    return { x: 0, y: 0 };
  });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [clickPings, setClickPings] = useState<ClickPing[]>([]);
  const [passthroughCount, setPassthroughCount] = useState(0);

  // Live ProtoTrack.gg & DivGaming Feed State
  const [protoMissions, setProtoMissions] = useState<ProtoTrackMission[]>([]);
  const [protoCaches, setProtoCaches] = useState<ProtoTrackCache[]>([]);
  const [communityBuilds, setCommunityBuilds] = useState<DivGamingCommunityBuild[]>([]);
  const [news, setNews] = useState<DivGamingNewsArticle[]>([]);
  const [vendors, setVendors] = useState<VendorEntry[]>(BUNDLED_WEEKLY_VENDORS);
  const [vendorUsedFallback, setVendorUsedFallback] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [discordRpcStatus, setDiscordRpcStatus] = useState<DiscordRpcStatus>(() =>
    resolveFallbackDiscordRpcStatus(readStoredSettings())
  );
  const [autoActivityLabel, setAutoActivityLabel] = useState<string | null>(null);
  const [isDivision2Running, setIsDivision2Running] = useState<boolean>(false);
  const [previewMiniPayload, setPreviewMiniPayload] =
    useState<MiniWindowPayload | null>(null);
  const [updateState, setUpdateState] = useState<AppUpdateState>(
    INITIAL_APP_UPDATE_STATE
  );
  const pendingUpdateRef = useRef<Update | null>(null);
  const updateBusyRef = useRef(false);

  const [protoStatus, setProtoStatus] = useState<FeedSyncStatus>({
    source: 'prototrack',
    live: false,
    label: 'prototrack.gg • Connecting...',
    lastSyncedAt: null,
    detail: 'Initializing feed via Rust fetch_external_url.',
  });
  const [divGamingStatus, setDivGamingStatus] = useState<FeedSyncStatus>({
    source: 'divgaming',
    live: false,
    label: 'divgaming.com • Connecting...',
    lastSyncedAt: null,
    detail: 'Initializing DivGaming feeds.',
  });
  const [supabaseStatus, setSupabaseStatus] = useState<FeedSyncStatus>({
    source: 'supabase',
    live: false,
    label: isSupabaseConfigured ? 'Supabase Ready (Logged Out)' : 'Local Offline Mode',
    lastSyncedAt: null,
    detail: isSupabaseConfigured
      ? 'Link Discord to activate two-way Supabase Realtime channels.'
      : 'Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env for cloud sync.',
  });

  // Supabase Auth & Social Tables State
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [profile, setProfile] = useState<AgentProfile>(() => loadLocalProfile());
  const [wishlist, setWishlist] = useState<WishlistRecord[]>(() => loadLocalWishlist());
  const [builds, setBuilds] = useState<BuildRecord[]>(() => loadLocalBuilds());
  const [friends, setFriends] = useState<FriendRecord[]>(() => loadLocalFriends());
  const [sharedBuilds, setSharedBuilds] = useState<SharedBuildRecord[]>(() =>
    loadLocalSharedBuilds()
  );
  const [arcadeRecords, setArcadeRecords] = useState<ArcadeRecord[]>(() =>
    loadLocalArcadeRecords()
  );

  // Walkthrough Progress (Hunter Masks, Raid/Incursion encounters, and step checklists)
  const [walkthroughCompletedIds, setWalkthroughCompletedIds] = useState<Set<string>>(
    () => new Set(loadLocalWalkthroughProgress())
  );

  // 8-Bit Queue Arcade Hub & Floating Challenge Notification Toast State
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [activeArcadeMatch, setActiveArcadeMatch] =
    useState<ActiveArcadeMatchConfig | null>(null);
  const [arcadeInviteFeedback, setArcadeInviteFeedback] = useState<string | null>(null);
  const [previewIncomingInvite, setPreviewIncomingInvite] =
    useState<ArcadeChallengeInvite | null>(null);
  const arcadeFeedbackTimerRef = useRef<number | null>(null);
  const previewDemoGameToggleRef = useRef(0);

  // In-App 760px Expanded Walkthrough Guide
  const [expandedWalkthrough, setExpandedWalkthrough] =
    useState<WalkthroughGuide | null>(null);
  const preArcadeStatusRef = useRef<{ status: string; detail: string } | null>(null);
  const settingsRef = useRef<OverlaySettings>(settings);
  settingsRef.current = settings;

  const isLoggedIn = Boolean(authUserId);
  const wishlistedNames = useMemo(
    () => new Set(wishlist.map((w) => w.item_name.toLowerCase())),
    [wishlist]
  );

  const handleUpdateSettings = useCallback((patch: Partial<OverlaySettings>) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        ...patch,
        opacity:
          patch.opacity !== undefined
            ? Math.min(1, Math.max(0.4, patch.opacity))
            : prev.opacity,
        uiScale:
          patch.uiScale !== undefined
            ? Math.min(1.25, Math.max(0.8, patch.uiScale))
            : prev.uiScale,
      };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Hydrate cached live DivGaming catalog immediately on mount
  useEffect(() => {
    hydrateCachedLiveCatalog();
  }, []);

  // Load ProtoTrack.gg, DivGaming feeds & live Open Data catalog sync
  const refreshExternalFeeds = useCallback(
    async (options?: { forceCatalogRefresh?: boolean }) => {
      setIsRefreshing(true);
      const [pt, dg] = await Promise.all([
        fetchProtoTrackFeed(),
        fetchDivGamingFeeds(settings.divGamingApiKeyOverride),
        syncDivGamingCatalog({
          forceRefresh: Boolean(options?.forceCatalogRefresh),
          apiKey: settings.divGamingApiKeyOverride,
        }).catch(() => null),
      ]);

      setProtoMissions(pt.missions);
      setProtoCaches(pt.caches);
      setProtoStatus(pt.status);

      setCommunityBuilds(dg.communityBuilds);
      setNews(dg.news);
      setVendors(dg.vendors);
      setVendorUsedFallback(dg.vendorUsedFallback);
      setDivGamingStatus(dg.status);
      setIsRefreshing(false);
    },
    [settings.divGamingApiKeyOverride]
  );

  useEffect(() => {
    void refreshExternalFeeds();
  }, [refreshExternalFeeds]);

  // Keep latest profile in a ref so syncSupabaseTables & Realtime subscriptions stay stable
  const profileRef = useRef<AgentProfile>(profile);
  profileRef.current = profile;

  // Sync all Supabase tables for authenticated user (decoupled so one table error never blocks another)
  const syncSupabaseTables = useCallback(
    async (userId: string, baseProfile?: AgentProfile) => {
      const [prof, wl, bl, fr, sb, ar] = await Promise.all([
        fetchProfile(userId, baseProfile ?? profileRef.current),
        fetchUserWishlist(userId),
        fetchUserBuilds(userId),
        fetchFriendships(userId),
        fetchSharedBuilds(userId),
        fetchArcadeRecords(userId),
      ]);

      setProfile(prof);
      if (!wl.error) {
        setWishlist(wl.data);
      }
      if (!bl.error) {
        setBuilds(bl.data);
      }
      const syncErrors = [
        wl.error ? `Wishlist sync: ${wl.error}` : null,
        bl.error ? `Builds sync: ${bl.error}` : null,
      ].filter(Boolean);
      setSyncError(syncErrors.length > 0 ? syncErrors.join(' · ') : null);
      setFriends(fr);
      setSharedBuilds(sb);
      setArcadeRecords(ar);
    },
    []
  );

  const handleForceRefresh = useCallback(() => {
    void refreshExternalFeeds({ forceCatalogRefresh: true });
    if (authUserId) {
      void syncSupabaseTables(authUserId);
    }
  }, [authUserId, refreshExternalFeeds, syncSupabaseTables]);

  // Subscribe to Tauri deep-link callback (lootwatch://auth-callback) and surface any OAuth errors
  useEffect(() => {
    let unsub: (() => void) | undefined;
    void subscribeDeepLinkAuth((url) => {
      void handleDeepLinkAuthCallback(url).then((res) => {
        setAuthLoading(false);
        if (res.error) {
          setSyncError(res.error);
        } else {
          setSyncError(null);
        }
      });
    }).then((fn) => {
      unsub = fn;
    });
    return () => unsub?.();
  }, []);

  // Initialize Supabase Auth & Two-Way Realtime subscriptions
  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const user = data.session?.user ?? null;
      if (user) {
        const mapped = mapAuthUserToProfile(user);
        setAuthUserId(user.id);
        setShowDiscordStartupPopup(false);
        const cloudProgress = extractWalkthroughProgressFromUser(user);
        if (cloudProgress.length > 0) {
          setWalkthroughCompletedIds((prev) => {
            const merged = Array.from(new Set([...prev, ...cloudProgress]));
            saveLocalWalkthroughProgress(merged);
            return new Set(merged);
          });
        }
        void syncSupabaseTables(user.id, mapped);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      if (user) {
        const mapped = mapAuthUserToProfile(user);
        setAuthUserId(user.id);
        setShowDiscordStartupPopup(false);
        const cloudProgress = extractWalkthroughProgressFromUser(user);
        if (cloudProgress.length > 0) {
          setWalkthroughCompletedIds((prev) => {
            const merged = Array.from(new Set([...prev, ...cloudProgress]));
            saveLocalWalkthroughProgress(merged);
            return new Set(merged);
          });
        }
        void syncSupabaseTables(user.id, mapped);
      } else {
        setAuthUserId(null);
        setProfile(loadLocalProfile());
        setWishlist(loadLocalWishlist());
        setBuilds(loadLocalBuilds());
        setFriends(loadLocalFriends());
        setSharedBuilds(loadLocalSharedBuilds());
        setArcadeRecords(loadLocalArcadeRecords());
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [syncSupabaseTables]);

  // Listen for progress & Arcade W/L updates synced from pop-out windows
  useEffect(() => {
    const unsubWalkthrough = subscribeWalkthroughProgressSync((ids) => {
      setWalkthroughCompletedIds(new Set(ids));
    });
    const unsubArcadeRecords = subscribeArcadeRecordsSync((record) => {
      setArcadeRecords((prev) => {
        const exists = prev.some(
          (r) => r.user_id === record.user_id && r.friend_id === record.friend_id
        );
        return exists
          ? prev.map((r) =>
              r.user_id === record.user_id && r.friend_id === record.friend_id
                ? record
                : r
            )
          : [record, ...prev];
      });
    });
    return () => {
      unsubWalkthrough();
      unsubArcadeRecords();
    };
  }, []);

  // Two-way Supabase Realtime channels for user_wishlist, user_builds, profiles, shared_builds
  useEffect(() => {
    if (!authUserId || !supabase) return;
    return subscribeTwoWayRealtime(authUserId, {
      onWishlistChange: () => {
        void fetchUserWishlist(authUserId).then((res) => {
          if (!res.error) setWishlist(res.data);
        });
      },
      onBuildsChange: () => {
        void fetchUserBuilds(authUserId).then((res) => {
          if (!res.error) setBuilds(res.data);
        });
      },
      onProfileChange: () => {
        void fetchProfile(authUserId, profileRef.current).then(setProfile);
      },
      onSharedBuildsChange: () => {
        void fetchSharedBuilds(authUserId).then(setSharedBuilds);
      },
      onFriendshipsChange: () => {
        void fetchFriendships(authUserId).then(setFriends);
      },
      onArcadeRecordsChange: () => {
        void fetchArcadeRecords(authUserId).then(setArcadeRecords);
      },
      onStatusChange: (connected, statusLabel) => {
        setSupabaseStatus({
          source: 'supabase',
          live: connected,
          label: statusLabel,
          lastSyncedAt: new Date().toLocaleTimeString(),
          detail: connected
            ? 'Two-way Realtime active on user_wishlist, user_builds, profiles, shared_builds, friendships & arcade_records.'
            : 'Reconnecting to Supabase Realtime channel.',
        });
      },
    });
  }, [authUserId]);

  const showArcadeFeedback = useCallback((message: string) => {
    setArcadeInviteFeedback(message);
    if (arcadeFeedbackTimerRef.current) {
      window.clearTimeout(arcadeFeedbackTimerRef.current);
    }
    arcadeFeedbackTimerRef.current = window.setTimeout(() => {
      setArcadeInviteFeedback(null);
      arcadeFeedbackTimerRef.current = null;
    }, 6500);
  }, []);

  useEffect(() => {
    return () => {
      if (arcadeFeedbackTimerRef.current) {
        window.clearTimeout(arcadeFeedbackTimerRef.current);
      }
    };
  }, []);

  const handleLaunchArcadeGamePopout = useCallback(
    async (matchConfig: ActiveArcadeMatchConfig): Promise<boolean> => {
      const payload = {
        match: matchConfig,
        profile,
        isLoggedIn,
        arcadeRecords,
        friends,
      };
      saveArcadeMatchPayload(payload);
      // Do NOT override Discord Rich Presence with LootWatch Arcade activity.
      if (inTauri) {
        const opened = await openArcadeGameWindow(payload);
        if (opened) {
          // Keep the main HUD completely undisturbed so the user can browse while playing!
          setArcadeOpen(false);
          setActiveArcadeMatch(null);
          return true;
        }
      }
      setExpandedWalkthrough(null);
      setIsOverlayVisible(true);
      setActiveArcadeMatch(matchConfig);
      setArcadeOpen(true);
      return true;
    },
    [arcadeRecords, friends, handleUpdateSettings, inTauri, isLoggedIn, profile]
  );

  const openAcceptedChallengeMatch = useCallback(
    (invite: ArcadeChallengeInvite) => {
      const matchedFriend =
        friends.find((f) => f.friend_user_id === invite.fromUserId) ?? {
          id: `arcade-friend-${invite.fromUserId}`,
          friend_user_id: invite.fromUserId,
          username: invite.fromUsername || invite.fromDisplayName,
          display_name: invite.fromDisplayName,
          status: 'accepted' as const,
          is_playing_division_2: true,
        };

      const matchConfig: ActiveArcadeMatchConfig = {
        gameType: invite.gameType,
        mode: 'friend',
        friend: matchedFriend,
        invitedFriends: [matchedFriend],
        roomId: invite.roomId,
        isHost: false,
      };

      void handleLaunchArcadeGamePopout(matchConfig);

      showArcadeFeedback(
        `Joined ${invite.fromDisplayName}'s ${formatArcadeGameLabel(invite.gameType)} match!`
      );
    },
    [friends, handleLaunchArcadeGamePopout, showArcadeFeedback]
  );

  // Continuous live subscription to `supabase.channel('arcade-invites')` even when main HUD is hidden
  useEffect(() => {
    if (!authUserId || !supabase) return;
    return subscribeArcadeInvites(authUserId, {
      onInviteReceived: (invite) => {
        void openArcadeInviteToast(invite).then((spawnedNative) => {
          if (!spawnedNative) {
            setPreviewIncomingInvite(invite);
          }
        });
      },
      onInviteResponse: (res) => {
        const label = formatArcadeGameLabel(res.gameType);
        showArcadeFeedback(
          res.accepted
            ? `${res.fromDisplayName} accepted your ${label} challenge!`
            : `${res.fromDisplayName} declined the ${label} challenge.`
        );
      },
    });
  }, [authUserId, showArcadeFeedback]);

  // Listen for ACCEPT click coming from the always-on-top `arcade-invite-toast` Tauri window
  useEffect(() => {
    if (!inTauri) return;
    return subscribeArcadeInviteDecisions({
      onAccepted: (invite) => {
        openAcceptedChallengeMatch(invite);
      },
    });
  }, [inTauri, openAcceptedChallengeMatch]);

  // Tauri native global hotkey events (default F9 & Alt+K) + startup sync for persisted hotkey & autostart status
  useEffect(() => {
    if (!inTauri) return;
    let cleanup: (() => void) | undefined;
    void (async () => {
      setIsClickThrough(await getOverlayClickThrough());

      // Sync persisted custom toggle hotkey into Rust & System Tray if user previously rebound from F9
      const initialHotkey = readStoredSettings().toggleHotkey?.trim();
      if (initialHotkey && initialHotkey !== DEFAULT_OVERLAY_TOGGLE_HOTKEY) {
        void rebindOverlayHotkey(initialHotkey);
      }

      const [initialClickThrough, initialVisible, osAutostart, gameTriggerEnabled] =
        await Promise.all([
          getOverlayClickThrough(),
          getOverlayVisible(),
          getStartWithWindowsEnabled(),
          getGameLaunchTriggerEnabled(),
        ]);

      setIsClickThrough(initialClickThrough);
      setIsOverlayVisible(initialVisible);

      // Read OS autostart & game-launch trigger status passively without auto-enabling Windows startup
      if (osAutostart !== null || gameTriggerEnabled !== null) {
        handleUpdateSettings({
          ...(osAutostart !== null ? { startWithWindows: osAutostart } : {}),
          ...(gameTriggerEnabled !== null
            ? { autoLaunchWithGame: gameTriggerEnabled }
            : {}),
        });
      }

      cleanup = await subscribeTauriOverlayEvents({
        onHudLockChanged: setIsClickThrough,
        onVisibilityChanged: setIsOverlayVisible,
      });
    })();
    return () => cleanup?.();
  }, [inTauri, handleUpdateSettings]);

  // Load installed app version and run a silent GitHub Releases update check 5s after startup
  const runAppUpdateCheck = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = Boolean(options?.silent);
      if (updateBusyRef.current) return;
      updateBusyRef.current = true;

      if (!silent) {
        setUpdateState((prev) => ({
          ...prev,
          phase: 'checking',
          errorMessage: null,
        }));
      }

      if (!inTauri) {
        updateBusyRef.current = false;
        if (!silent) {
          setUpdateState((prev) => ({
            ...prev,
            phase: 'error',
            errorMessage:
              'Automatic updates are only available in the installed LootWatch Windows desktop app.',
          }));
        }
        return;
      }

      try {
        const installedVersion = await getInstalledAppVersion();
        const foundUpdate = await checkForAppUpdate();

        await closePendingUpdate(pendingUpdateRef.current);
        pendingUpdateRef.current = foundUpdate;

        const checkedAt = new Date().toISOString();
        if (foundUpdate) {
          const baseState: AppUpdateState = {
            phase: silent ? 'downloading' : 'available',
            currentVersion: foundUpdate.currentVersion || installedVersion,
            availableVersion: foundUpdate.version,
            releaseNotes: foundUpdate.body?.trim() || null,
            releaseDate: foundUpdate.date ?? null,
            downloadProgress: 0,
            downloadedBytes: 0,
            totalBytes: null,
            errorMessage: null,
            lastCheckedAt: checkedAt,
          };
          setUpdateState(baseState);

          // Automatically download update silently in the background on startup check
          if (silent) {
            try {
              await downloadAppUpdateInBackground(
                foundUpdate,
                ({ percent, downloadedBytes, totalBytes }) => {
                  setUpdateState((prev) => ({
                    ...prev,
                    phase: 'downloading',
                    downloadProgress: percent,
                    downloadedBytes,
                    totalBytes,
                  }));
                }
              );
              setUpdateState((prev) => ({
                ...prev,
                phase: 'ready-to-restart',
                downloadProgress: 100,
              }));
            } catch {
              // Keep 'available' phase so user can retry with 1 click
              setUpdateState((prev) => ({
                ...prev,
                phase: 'available',
              }));
            }
          }
        } else {
          setUpdateState((prev) => ({
            ...prev,
            phase: silent && prev.phase === 'idle' ? 'idle' : 'up-to-date',
            currentVersion: installedVersion,
            availableVersion: null,
            releaseNotes: null,
            releaseDate: null,
            downloadProgress: 0,
            downloadedBytes: 0,
            totalBytes: null,
            errorMessage: null,
            lastCheckedAt: checkedAt,
          }));
        }
      } catch (err) {
        if (!silent) {
          const message =
            err instanceof Error ? err.message : String(err || 'Unknown updater error');
          setUpdateState((prev) => ({
            ...prev,
            phase: 'error',
            errorMessage: message,
          }));
        }
      } finally {
        updateBusyRef.current = false;
      }
    },
    [inTauri]
  );

  const handleCheckForUpdates = useCallback(() => {
    void runAppUpdateCheck({ silent: false });
  }, [runAppUpdateCheck]);

  const handleInstallUpdate = useCallback(async () => {
    // If update already downloaded silently in the background, relaunch immediately!
    if (updateState.phase === 'ready-to-restart') {
      setUpdateState((prev) => ({ ...prev, phase: 'installing' }));
      try {
        await relaunchAppNow();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : String(err || 'Restart failed');
        setUpdateState((prev) => ({ ...prev, phase: 'error', errorMessage: message }));
      }
      return;
    }

    const update = pendingUpdateRef.current;
    if (!update || updateBusyRef.current) return;
    updateBusyRef.current = true;

    setUpdateState((prev) => ({
      ...prev,
      phase: 'downloading',
      downloadProgress: 0,
      downloadedBytes: 0,
      totalBytes: null,
      errorMessage: null,
    }));

    try {
      await downloadAndInstallAppUpdate(update, ({ percent, downloadedBytes, totalBytes, finished }) => {
        setUpdateState((prev) => ({
          ...prev,
          phase: finished ? 'installing' : 'downloading',
          downloadProgress: percent,
          downloadedBytes,
          totalBytes,
        }));
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : String(err || 'Update installation failed');
      setUpdateState((prev) => ({
        ...prev,
        phase: 'error',
        errorMessage: message,
      }));
      updateBusyRef.current = false;
    }
  }, [updateState.phase]);

  useEffect(() => {
    let active = true;
    void getInstalledAppVersion().then((version) => {
      if (!active) return;
      setUpdateState((prev) => ({
        ...prev,
        currentVersion: version,
      }));
    });

    if (!inTauri) {
      return () => {
        active = false;
      };
    }

    const timer = window.setTimeout(() => {
      if (active) {
        void runAppUpdateCheck({ silent: true });
      }
    }, 3500);

    // Also silently check for updates whenever LootWatch wakes up with The Division 2
    const unsubGameWake = subscribeDivision2ProcessStatus((running) => {
      if (active && running && !updateBusyRef.current) {
        void runAppUpdateCheck({ silent: true });
      }
    });

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubGameWake();
      void closePendingUpdate(pendingUpdateRef.current);
      pendingUpdateRef.current = null;
    };
  }, [inTauri, runAppUpdateCheck]);

  // Keep Rust TheDivision2.exe process watcher, auto-hide on game focus, and exit behavior synchronized
  useEffect(() => {
    if (!inTauri) return;
    void syncWatcherSettingsToRust({
      autoOpenOnGameStart: settings.autoOpenOnGameStart,
      autoHideOnGameFocus: settings.autoHideOnGameFocus,
      onGameExitAction: settings.onGameExitAction,
      minimizeToTrayOnClose: settings.minimizeToTrayOnClose,
    });
    void setGameExitBehavior(settings.onGameExitAction === 'hide' ? 'tray' : 'close');
  }, [
    inTauri,
    settings.autoOpenOnGameStart,
    settings.autoHideOnGameFocus,
    settings.onGameExitAction,
    settings.minimizeToTrayOnClose,
  ]);

  // Subscribe to native Discord Rich Presence connection status updates from Rust
  useEffect(() => {
    if (!inTauri) return;
    let active = true;
    void getDiscordRpcStatus().then((initial) => {
      if (active && initial) {
        setDiscordRpcStatus(initial);
      }
    });
    const unlisten = subscribeDiscordRpcStatus((nextStatus) => {
      if (active) {
        setDiscordRpcStatus(nextStatus);
      }
    });
    const unlistenAutoActivity = subscribeAutoActivityChanged((payload) => {
      if (!active) return;
      const act = payload.activity?.trim() ?? '';
      const map = payload.map?.trim() ?? '';
      if (act === 'AFK') {
        setAutoActivityLabel(map ? `AFK • ${map}` : 'AFK • In Game');
      } else if (act === 'In Main Menu') {
        setAutoActivityLabel('In Main Menu');
      } else if (act && map) {
        setAutoActivityLabel(`${act} • ${map}`);
      } else if (payload.label?.trim()) {
        setAutoActivityLabel(payload.label.replace(/\s*—\s*/, ' • ').trim());
      }
    });
    const unlistenProcess = subscribeDivision2ProcessStatus((running) => {
      if (!active) return;
      setIsDivision2Running(running);
      if (!running) {
        setAutoActivityLabel(null);
      }
    });
    return () => {
      active = false;
      unlisten();
      unlistenAutoActivity();
      unlistenProcess();
    };
  }, [inTauri]);

  const liveActivityForFriends = useMemo(() => {
    if (!isDivision2Running) return '';
    if (autoActivityLabel) return autoActivityLabel;
    return 'Playing The Division 2';
  }, [isDivision2Running, autoActivityLabel]);

  const profileWithLivePresence = useMemo(
    () => ({
      ...profile,
      is_playing_division_2: isDivision2Running,
    }),
    [profile, isDivision2Running]
  );

  // Synchronize Discord Rich Presence toggle, Client ID, primary status & secondary detail to Rust IPC & Supabase
  useEffect(() => {
    if (!inTauri) {
      setDiscordRpcStatus(resolveFallbackDiscordRpcStatus(settings));
    } else {
      void setDiscordRpcConfig({
        enabled: settings.discordRichPresenceEnabled,
        clientId: DEFAULT_DISCORD_CLIENT_ID,
        activity: settings.discordActivityStatus,
        detail: settings.discordActivityDetail ?? '',
      }).then((next) => {
        if (next) {
          setDiscordRpcStatus(next);
        }
      });
    }
  }, [
    inTauri,
    settings,
    settings.discordRichPresenceEnabled,
    settings.discordClientId,
    settings.discordActivityStatus,
    settings.discordActivityDetail,
  ]);

  useEffect(() => {
    if (!authUserId) return;
    const pushPresence = () => {
      void updatePresence(
        authUserId,
        isDivision2Running,
        liveActivityForFriends,
        profileRef.current.active_build_name
      );
    };
    pushPresence();
    // Heartbeat every 2 minutes so last_played_at never goes stale while playing/using the app
    const hbId = window.setInterval(pushPresence, 120_000);
    return () => window.clearInterval(hbId);
  }, [authUserId, isDivision2Running, liveActivityForFriends]);

  // Safety-net friends refresh every 45s + instant resync on wake/reconnect alongside Realtime
  useEffect(() => {
    if (!authUserId) return;
    const resync = () => {
      void fetchFriendships(authUserId).then(setFriends);
      void updatePresence(
        authUserId,
        isDivision2Running,
        liveActivityForFriends,
        profileRef.current.active_build_name
      );
    };
    const id = window.setInterval(() => {
      void fetchFriendships(authUserId).then(setFriends);
    }, 45_000);
    const onOnline = () => resync();
    const onVis = () => {
      if (document.visibilityState === 'visible') resync();
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [authUserId, isDivision2Running, liveActivityForFriends]);

  const friendsRef = useRef(friends);
  friendsRef.current = friends;

  // Track live Division 2 session for bottom-slide After Action Report (with full timesheet)
  // Sync saved overlay anchor into Rust after initial paint so WebView2 never stalls on startup.
  useEffect(() => {
    if (!inTauri) return;
    const savedAnchor = readOverlayAnchor();
    if (savedAnchor === 'top-left') return;
    const timer = window.setTimeout(() => {
      void import('@tauri-apps/api/core').then(({ invoke }) =>
        invoke('snap_overlay_to_anchor', { anchor: savedAnchor }).catch(() => {})
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [inTauri]);

  const sessionStartMsRef = useRef<number | null>(null);
  const sessionModesRef = useRef<Set<string>>(new Set());
  const sessionModeMinutesRef = useRef<Record<string, number>>({});
  const sessionHadEndgameRef = useRef(false);
  const wasDiv2RunningRef = useRef(false);

  // Increment per-activity session minutes every 60s (pauses on AFK / Main Menu / menus)
  useEffect(() => {
    if (!isDivision2Running) return;
    const raw = (autoActivityLabel || '').trim();
    if (
      !raw ||
      /^(afk|in main menu|in menus|in game|playing the division 2)/i.test(
        raw
      )
    ) {
      return;
    }
    const base = raw
      .replace(/\s*•\s*(Normal|Hard|Challenging|Heroic|Legendary)\s*$/i, '')
      .trim();
    if (!base) return;
    const id = window.setInterval(() => {
      sessionModeMinutesRef.current[base] =
        (sessionModeMinutesRef.current[base] ?? 0) + 1;
    }, 60_000);
    return () => window.clearInterval(id);
  }, [isDivision2Running, autoActivityLabel]);

  useEffect(() => {
    if (isDivision2Running && !wasDiv2RunningRef.current) {
      sessionStartMsRef.current = Date.now();
      sessionModesRef.current = new Set();
      sessionModeMinutesRef.current = {};
      sessionHadEndgameRef.current = false;
    } else if (!isDivision2Running && wasDiv2RunningRef.current && sessionStartMsRef.current) {
      const elapsedMs = Date.now() - sessionStartMsRef.current;
      // Skip bogus After Action Reports for brief Easy Anti-Cheat splash handoffs (< 60s)
      if (elapsedMs < 60_000) {
        sessionStartMsRef.current = null;
        wasDiv2RunningRef.current = isDivision2Running;
        return;
      }
      const elapsedMins = Math.max(1, Math.round(elapsedMs / 60_000));
      const closingLine = sessionHadEndgameRef.current
        ? 'Endgame run logged.'
        : elapsedMins >= 120
          ? 'Long session logged.'
          : elapsedMins >= 30
            ? 'Logged for today.'
            : 'Session complete.';
      const entries = Object.entries(sessionModeMinutesRef.current)
        .map(([mode, minutes]) => ({ mode, minutes }))
        .sort((a, b) => b.minutes - a.minutes);
      // Ensure any quick mode touched under 1 minute still appears in the timesheet
      for (const m of sessionModesRef.current) {
        if (!entries.some((e) => e.mode === m)) {
          entries.push({ mode: m, minutes: 1 });
        }
      }

      // Persist every After Action Report to local history so it stays in Profile after closing
      appendAarReport({
        totalMinutes: elapsedMins,
        closingLine,
        entries,
      });

      if (inTauri) {
        try {
          localStorage.setItem(
            'lootwatch_aar_payload_v1',
            JSON.stringify({
              totalMinutes: elapsedMins,
              closingLine,
              entries,
            })
          );
          void import('@tauri-apps/api/core').then(({ invoke }) =>
            invoke('show_after_action_report').catch(() => {})
          );
        } catch {
          // ignore
        }
      }
      sessionStartMsRef.current = null;
    }
    wasDiv2RunningRef.current = isDivision2Running;
  }, [inTauri, isDivision2Running]);

  useEffect(() => {
    if (!isDivision2Running || !autoActivityLabel) return;
    if (/\b(raid|incursion|legendary)\b/i.test(autoActivityLabel)) {
      sessionHadEndgameRef.current = true;
    }
    const base = autoActivityLabel
      .replace(/\s*•\s*(Normal|Hard|Challenging|Heroic|Legendary)\s*$/i, '')
      .trim();
    if (
      base &&
      !/^(afk|in main menu|in menus|in game|playing the division 2)/i.test(
        base
      )
    ) {
      sessionModesRef.current.add(base);
    }
  }, [isDivision2Running, autoActivityLabel]);

  // Automatic 10-minute reset warnings (Daily / Weekly Vendor / Incursion Cache)
  const notifiedResetsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!inTauri) return;
    const checkResets = () => {
      const now = new Date();
      const minsLeftDaily = (23 - now.getUTCHours()) * 60 + (59 - now.getUTCMinutes()) + 1;
      const dayKey = now.toISOString().slice(0, 10);
      if (minsLeftDaily <= 10 && minsLeftDaily >= 9) {
        const k = `daily-${dayKey}`;
        if (!notifiedResetsRef.current.has(k)) {
          notifiedResetsRef.current.add(k);
          try {
            localStorage.setItem(
              'lootwatch_squad_toast_payload_v1',
              JSON.stringify({
                eventId: k,
                friendName: 'Daily Reset in 10m',
                sessions: 0,
                minutes: 0,
                mode: 'reset',
                statusText: 'Projects, bounties & targeted loot rotating soon',
              })
            );
            void import('@tauri-apps/api/core').then(({ invoke }) =>
              invoke('show_squad_linkup_toast').catch(() => {})
            );
          } catch {
            // ignore
          }
        }
      }
      // Tuesday 08:00 UTC Weekly Vendor & Incursion Cache Reset
      if (now.getUTCDay() === 2) {
        const minsLeftWeekly = (7 - now.getUTCHours()) * 60 + (59 - now.getUTCMinutes()) + 1;
        if (minsLeftWeekly <= 10 && minsLeftWeekly >= 9) {
          const k = `weekly-${dayKey}`;
          if (!notifiedResetsRef.current.has(k)) {
            notifiedResetsRef.current.add(k);
            try {
              localStorage.setItem(
                'lootwatch_squad_toast_payload_v1',
                JSON.stringify({
                  eventId: k,
                  friendName: 'Weekly Reset in 10m',
                  sessions: 0,
                  minutes: 0,
                  mode: 'reset',
                  statusText: 'Vendors & Incursion caches resetting soon',
                })
              );
              void import('@tauri-apps/api/core').then(({ invoke }) =>
                invoke('show_squad_linkup_toast').catch(() => {})
              );
            } catch {
              // ignore
            }
          }
        }
      }
    };
    const id = window.setInterval(checkResets, 60_000);
    return () => window.clearInterval(id);
  }, [inTauri]);

  // Automatic local Windows OCR activity scanner (updates Discord RPC + Supabase activity + tracking)
  useEffect(() => {
    if (!inTauri || !isDivision2Running) return;
    let cancelled = false;
    const runScan = async () => {
      const squadMembers = friendsRef.current
        .filter((f) => f.status === 'accepted')
        .map((f) => ({
          id: f.friend_user_id,
          names: [f.ubisoft_connect ?? '', f.display_name ?? ''].filter(
            (n) => n.trim().length >= 3
          ),
        }))
        .filter((m) => m.names.length > 0);
      const res = await scanAndUpdateLivePresence(squadMembers);
      if (!cancelled && res.ok && res.label) {
        setAutoActivityLabel(res.label);
      }
    };
    const firstId = window.setTimeout(() => void runScan(), 5_000);
    const loopId = window.setInterval(() => void runScan(), 15_000);
    return () => {
      cancelled = true;
      window.clearTimeout(firstId);
      window.clearInterval(loopId);
    };
  }, [inTauri, isDivision2Running]);

  // Apply native OS-level layered window opacity (SetLayeredWindowAttributes) instead of per-pixel Chromium alpha
  useEffect(() => {
    if (!inTauri) return;
    void setWindowOpacity(settings.opacity);
  }, [inTauri, settings.opacity]);

  // Synchronize persisted Pin state with Rust auto-hide-on-game-focus logic
  useEffect(() => {
    try {
      localStorage.setItem(OVERLAY_PINNED_STORAGE_KEY, isPinned ? 'true' : 'false');
    } catch {
      // ignore
    }
    if (inTauri) {
      void setOverlayPinned(isPinned);
    }
  }, [inTauri, isPinned]);

  // Persist browser preview dragged HUD offset across reloads
  useEffect(() => {
    if (inTauri) return;
    try {
      localStorage.setItem(PREVIEW_HUD_OFFSET_STORAGE_KEY, JSON.stringify(hudOffset));
    } catch {
      // ignore
    }
  }, [inTauri, hudOffset]);

  // Browser preview keyboard shortcuts matching Windows rebindable toggle hotkey (default F9) & Alt+K
  useEffect(() => {
    if (inTauri) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.body.dataset.recordingHotkey === 'true') return;

      if (matchesShortcutEvent(e, settings.toggleHotkey)) {
        e.preventDefault();
        setIsOverlayVisible((v) => !v);
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsClickThrough((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inTauri, settings.toggleHotkey]);

  // Browser preview HUD dragging
  useEffect(() => {
    if (inTauri) return;
    const onMove = (e: MouseEvent) => {
      if (dragRef.current) {
        setHudOffset({
          x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
          y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
        });
      }
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [inTauri]);

  const handleToggleClickThrough = useCallback(async () => {
    const next = !isClickThrough;
    setIsClickThrough(next);
    if (inTauri) {
      await setOverlayClickThrough(next);
    }
  }, [inTauri, isClickThrough]);

  const handleTogglePin = useCallback(() => {
    setIsPinned((prev) => !prev);
  }, []);

  const handleRebindToggleHotkey = useCallback(
    async (nextHotkey: string) => {
      const res = await rebindOverlayHotkey(nextHotkey);
      if (res.ok) {
        handleUpdateSettings({ toggleHotkey: res.hotkey });
      }
      return res;
    },
    [handleUpdateSettings]
  );

  const handleToggleStartWithWindows = useCallback(
    async (enabled: boolean) => {
      const res = await setStartWithWindows(enabled);
      if (res.ok) {
        handleUpdateSettings({ startWithWindows: res.enabled });
      }
      return res;
    },
    [handleUpdateSettings]
  );

  const handleToggleAutoLaunchWithGame = useCallback(
    async (enabled: boolean) => {
      const res = await setGameLaunchTriggerEnabled(enabled);
      if (res.ok) {
        handleUpdateSettings({
          startWithWindows: res.enabled,
          autoLaunchWithGame: res.enabled,
          autoOpenOnGameStart: res.enabled,
        });
      }
      return res;
    },
    [handleUpdateSettings]
  );

  const handleLinkDiscord = useCallback(async () => {
    setAuthLoading(true);
    setSyncError(null);
    const res = await signInWithDiscord();
    if (res.error) setSyncError(res.error);
    setAuthLoading(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutDiscord(authUserId ?? undefined);
    setAuthUserId(null);
    setSyncError(null);
  }, [authUserId]);

  const handleDismissDiscordPopup = useCallback(() => {
    setShowDiscordStartupPopup(false);
    try {
      localStorage.setItem(DISCORD_PROMPT_DISMISSED_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const handleResetDiscordPrompt = useCallback(() => {
    try {
      localStorage.removeItem(DISCORD_PROMPT_DISMISSED_KEY);
    } catch {
      // ignore
    }
    setShowDiscordStartupPopup(true);
  }, []);

  const handleCompleteSetupWizard = useCallback(() => {
    try {
      localStorage.setItem(SETUP_COMPLETED_STORAGE_KEY, 'true');
      localStorage.setItem(DISCORD_PROMPT_DISMISSED_KEY, 'true');
    } catch {
      // ignore
    }
    setShowDiscordStartupPopup(false);
    setShowSetupWizard(false);
  }, []);

  const handleOpenSetupWizard = useCallback(() => {
    setShowSetupWizard(true);
  }, []);

  const handleClearCache = useCallback(() => {
    clearAllLocalCaches();
    if (!authUserId) {
      setProfile(loadLocalProfile());
      setWishlist(loadLocalWishlist());
      setBuilds(loadLocalBuilds());
      setFriends(loadLocalFriends());
      setSharedBuilds(loadLocalSharedBuilds());
      setArcadeRecords(loadLocalArcadeRecords());
    }
  }, [authUserId]);

  const handleUpdateProfile = useCallback(
    async (nextProfile: AgentProfile) => {
      setProfile(nextProfile);
      if (authUserId) {
        const res = await upsertProfile(nextProfile);
        if (res.error) setSyncError(res.error);
      } else {
        saveLocalProfile(nextProfile);
      }
    },
    [authUserId]
  );

  // Wishlist handlers
  const handleAddWishlist = useCallback(
    async (item: Omit<WishlistRecord, 'id'>) => {
      if (authUserId && supabase) {
        const res = await insertUserWishlist(authUserId, item);
        if (res.error) {
          setSyncError(res.error);
          return;
        }
        if (res.data) setWishlist((prev) => [res.data!, ...prev]);
        return;
      }
      const record: WishlistRecord = {
        ...item,
        id: `local-w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        created_at: new Date().toISOString(),
      };
      setWishlist((prev) => {
        const next = [record, ...prev];
        saveLocalWishlist(next);
        return next;
      });
    },
    [authUserId]
  );

  const handleToggleWishlist = useCallback(
    async (id: string) => {
      const target = wishlist.find((w) => w.id === id);
      if (!target) return;
      const nextAcq = !target.acquired;
      setWishlist((prev) => {
        const next = prev.map((w) =>
          w.id === id ? { ...w, acquired: nextAcq } : w
        );
        if (!authUserId) saveLocalWishlist(next);
        return next;
      });
      if (authUserId && supabase) {
        await updateUserWishlistAcquired(id, nextAcq);
      }
    },
    [authUserId, wishlist]
  );

  const handleRemoveWishlist = useCallback(
    async (id: string) => {
      const target = wishlist.find((w) => w.id === id);
      setWishlist((prev) => {
        const next = prev.filter((w) => w.id !== id);
        if (!authUserId) saveLocalWishlist(next);
        return next;
      });
      if (authUserId && supabase) {
        await deleteUserWishlist(
          target?.item_id || id,
          authUserId,
          target?.item_name
        );
      }
    },
    [authUserId, wishlist]
  );

  const handleTrackMission = useCallback(
    (mission: ProtoTrackMission) => {
      void handleAddWishlist({
        item_id: mission.id,
        item_name: mission.targetLoot,
        category: 'Escalation Loot',
        drop_source: `${mission.missionName} (${mission.faction}) · ${mission.difficulty}`,
        notes: mission.rewardNote,
        acquired: false,
        icon_url: mission.iconUrl,
      });
    },
    [handleAddWishlist, handleUpdateSettings]
  );

  const handleAddCatalogItemToWishlist = useCallback(
    (item: DivisionCatalogItem) => {
      void handleAddWishlist({
        item_id: item.id,
        item_name: item.name,
        category: item.modColor
          ? `${item.modColor.charAt(0).toUpperCase()}${item.modColor.slice(1)} Gear Mod`
          : item.rarity,
        rarity: item.rarity,
        drop_source: item.obtainGuide,
        notes: item.maxLv40Roll,
        acquired: false,
        icon_url: item.iconUrl,
      });
    },
    [handleAddWishlist]
  );

  // Build handlers
  const handleSaveBuild = useCallback(
    async (build: Omit<BuildRecord, 'id'> & { id?: string }) => {
      if (authUserId && supabase) {
        const res = await upsertUserBuild(authUserId, build);
        if (res.error) {
          setSyncError(res.error);
          return;
        }
        if (res.data) {
          setBuilds((prev) => {
            const exists = prev.some((b) => b.id === res.data!.id);
            return exists
              ? prev.map((b) => (b.id === res.data!.id ? res.data! : b))
              : [res.data!, ...prev];
          });
        }
        return;
      }

      setBuilds((prev) => {
        const id = build.id || `local-b-${Date.now()}`;
        const full: BuildRecord = {
          ...build,
          id,
          updated_at: new Date().toISOString(),
        };
        const exists = prev.some((b) => b.id === id);
        const next = exists
          ? prev.map((b) => (b.id === id ? full : b))
          : [full, ...prev];
        saveLocalBuilds(next);
        return next;
      });
    },
    [authUserId]
  );

  const handleDeleteBuild = useCallback(
    async (id: string) => {
      setBuilds((prev) => {
        const next = prev.filter((b) => b.id !== id);
        if (!authUserId) saveLocalBuilds(next);
        return next;
      });
      if (authUserId && supabase) {
        await deleteUserBuild(id, authUserId);
      }
    },
    [authUserId]
  );

  // Friends & Shared Builds handlers (matching SupabaseSocialService.kt Friend Code + Username lookup)
  const handleAddFriend = useCallback(
    async (codeOrUsername: string): Promise<{ error?: string }> => {
      const res = await sendFriendRequest(
        authUserId ?? 'local-agent',
        codeOrUsername
      );
      if (res.error) {
        setSyncError(res.error);
        return { error: res.error };
      }
      if (res.friend) {
        setSyncError(null);
        setFriends((prev) => {
          const exists = prev.some((f) => f.id === res.friend!.id);
          return exists ? prev : [res.friend!, ...prev];
        });
      }
      return {};
    },
    [authUserId]
  );

  const handleAcceptFriend = useCallback(
    async (friendshipId: string) => {
      setFriends((prev) =>
        prev.map((f) =>
          f.id === friendshipId
            ? { ...f, status: 'accepted', is_incoming: false }
            : f
        )
      );
      if (authUserId && supabase) {
        const res = await acceptFriendRequest(friendshipId);
        if (res.error) setSyncError(res.error);
      }
    },
    [authUserId]
  );

  const handleRemoveFriend = useCallback(
    async (friendshipId: string) => {
      setFriends((prev) => {
        const next = prev.filter((f) => f.id !== friendshipId);
        if (!authUserId) saveLocalFriends(next);
        return next;
      });
      if (authUserId && supabase) {
        const res = await declineOrRemoveFriendship(friendshipId);
        if (res.error) setSyncError(res.error);
      }
    },
    [authUserId]
  );

  const handleShareBuild = useCallback(
    async (friend: FriendRecord, build: BuildRecord, message?: string) => {
      const res = await shareBuildWithFriend(profile, friend, build, message);
      if (res.data) {
        setSharedBuilds((prev) => [res.data!, ...prev]);
      } else if (res.error) {
        setSyncError(res.error);
      }
    },
    [profile]
  );

  const handleImportSharedBuild = useCallback(
    async (build: BuildRecord) => {
      await handleSaveBuild({
        ...build,
        id: undefined,
        name: `${build.name} (Shared)`,
      });
      setActiveTab('workbench');
    },
    [handleSaveBuild]
  );

  const handleRecordArcadeMatch = useCallback(
    async (params: {
      friendId: string;
      gameType: ArcadeGameType;
      didWin: boolean;
      updateBothViaRpc: boolean;
    }) => {
      const activeUserId = authUserId ?? profile.id ?? 'local-agent';
      const res = await recordArcadeMatchResult({
        userId: activeUserId,
        friendId: params.friendId,
        gameType: params.gameType,
        didWin: params.didWin,
        updateBothViaRpc: params.updateBothViaRpc,
      });

      setArcadeRecords((prev) => {
        const exists = prev.some(
          (r) => r.user_id === res.data.user_id && r.friend_id === res.data.friend_id
        );
        return exists
          ? prev.map((r) =>
              r.user_id === res.data.user_id && r.friend_id === res.data.friend_id
                ? res.data
                : r
            )
          : [res.data, ...prev];
      });
    },
    [authUserId, profile.id]
  );

  const handleOpenArcadeMenu = useCallback(() => {
    setExpandedWalkthrough(null);
    setArcadeOpen((prev) => {
      if (!prev) {
        setActiveArcadeMatch(null);
      }
      return !prev;
    });
  }, []);

  const restorePreArcadePresence = useCallback(() => {
    const prev = preArcadeStatusRef.current;
    preArcadeStatusRef.current = null;
    if (
      settingsRef.current.discordActivityStatus.startsWith(
        'Matchmaking Queue — Playing '
      )
    ) {
      handleUpdateSettings({
        discordActivityStatus: prev?.status || 'In Free Roam',
        discordActivityDetail: prev?.detail ?? '',
      });
    }
  }, [handleUpdateSettings]);

  const handleBackToArcadeMenu = useCallback(() => {
    restorePreArcadePresence();
    setActiveArcadeMatch(null);
    setArcadeOpen(true);
  }, [restorePreArcadePresence]);

  const handleCloseArcadeMenu = useCallback(() => {
    restorePreArcadePresence();
    setArcadeOpen(false);
    setActiveArcadeMatch(null);
  }, [restorePreArcadePresence]);

  const handleSendArcadeFriendInvite = useCallback(
    async (
      target: FriendRecord | FriendRecord[],
      gameType: ArcadeGameType
    ): Promise<ActiveArcadeMatchConfig> => {
      const targetList = Array.isArray(target) ? target.slice(0, 3) : [target];
      const primaryFriend = targetList[0] ?? null;
      const roomId = `arcade-${gameType}-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;

      const results = await Promise.all(
        targetList.map((friend) => {
          const invite: ArcadeChallengeInvite = {
            inviteId: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            roomId,
            gameType,
            fromUserId: authUserId ?? profile.id ?? 'local-agent',
            fromDisplayName: profile.display_name || profile.username || 'Agent',
            fromUsername: profile.username,
            toUserId: friend.friend_user_id,
            toDisplayName: friend.display_name,
            maxPlayers: gameType === 'tetris' ? 4 : 2,
            createdAt: new Date().toISOString(),
          };
          return sendArcadeChallengeInvite(invite);
        })
      );

      const label = formatArcadeGameLabel(gameType);
      const anyOk = results.some((r) => r.ok);
      const namesLabel =
        targetList.length === 1
          ? primaryFriend?.display_name ?? 'Friend'
          : `${targetList.length} friends`;

      if (anyOk) {
        showArcadeFeedback(
          `${label} challenge sent to ${namesLabel}! Waiting for accept...`
        );
      } else {
        showArcadeFeedback(
          `Match room created for ${namesLabel} (${results[0]?.error ?? 'offline mode'}).`
        );
      }

      return {
        gameType,
        mode: 'friend',
        friend: primaryFriend,
        invitedFriends: targetList,
        roomId,
        isHost: true,
      };
    },
    [authUserId, profile.display_name, profile.id, profile.username, showArcadeFeedback]
  );

  const handleInviteFriendToExistingRoom = useCallback(
    async (friend: FriendRecord, roomId: string, gameType: ArcadeGameType) => {
      const invite: ArcadeChallengeInvite = {
        inviteId: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        roomId,
        gameType,
        fromUserId: authUserId ?? profile.id ?? 'local-agent',
        fromDisplayName: profile.display_name || profile.username || 'Agent',
        fromUsername: profile.username,
        toUserId: friend.friend_user_id,
        toDisplayName: friend.display_name,
        maxPlayers: gameType === 'tetris' ? 4 : 2,
        createdAt: new Date().toISOString(),
      };
      return sendArcadeChallengeInvite(invite);
    },
    [authUserId, profile.display_name, profile.id, profile.username]
  );

  const handleChallengeFriendFromDrawer = useCallback(
    (friend: FriendRecord, gameType: ArcadeGameType) => {
      void handleSendArcadeFriendInvite(friend, gameType).then(async (matchConfig) => {
        const spawned = await handleLaunchArcadeGamePopout(matchConfig);
        if (!spawned) {
          setActiveArcadeMatch(matchConfig);
          setArcadeOpen(true);
        }
      });
    },
    [handleLaunchArcadeGamePopout, handleSendArcadeFriendInvite]
  );

  const handleAcceptPreviewInvite = useCallback(
    (invite: ArcadeChallengeInvite) => {
      setPreviewIncomingInvite(null);
      if (authUserId) {
        void sendArcadeChallengeResponse({
          inviteId: invite.inviteId,
          roomId: invite.roomId,
          gameType: invite.gameType,
          accepted: true,
          fromUserId: authUserId,
          fromDisplayName: profile.display_name || profile.username,
          toUserId: invite.fromUserId,
        });
      }
      openAcceptedChallengeMatch(invite);
    },
    [authUserId, openAcceptedChallengeMatch, profile.display_name, profile.username]
  );

  const handleDeclinePreviewInvite = useCallback(
    (invite: ArcadeChallengeInvite) => {
      setPreviewIncomingInvite(null);
      if (authUserId) {
        void sendArcadeChallengeResponse({
          inviteId: invite.inviteId,
          roomId: invite.roomId,
          gameType: invite.gameType,
          accepted: false,
          fromUserId: authUserId,
          fromDisplayName: profile.display_name || profile.username,
          toUserId: invite.fromUserId,
        });
      }
    },
    [authUserId, profile.display_name, profile.username]
  );

  const handleTriggerPreviewChallengeToast = useCallback(() => {
    const cycle: ArcadeGameType[] = ['tetris', 'connect4', 'battleship', 'tictactoe', 'pool'];
    const nextGame: ArcadeGameType = cycle[previewDemoGameToggleRef.current % cycle.length];
    previewDemoGameToggleRef.current += 1;
    const sampleFriend = friends.find((f) => f.status === 'accepted');
    const demoInvite: ArcadeChallengeInvite = {
      inviteId: `demo-inv-${Date.now()}`,
      roomId: `demo-${nextGame}-${Date.now().toString(36)}`,
      gameType: nextGame,
      fromUserId: sampleFriend?.friend_user_id ?? 'agent-viper-demo',
      fromDisplayName: sampleFriend?.display_name ?? 'Agent_Viper',
      fromUsername: sampleFriend?.username ?? 'Agent_Viper',
      toUserId: authUserId ?? profile.id ?? 'local-agent',
      toDisplayName: profile.display_name || profile.username || 'Agent',
      maxPlayers: nextGame === 'tetris' ? 4 : 2,
      createdAt: new Date().toISOString(),
    };
    setPreviewIncomingInvite(demoInvite);
  }, [authUserId, friends, profile.display_name, profile.id, profile.username]);

  const handleOpenBuildBreakdown = useCallback((_build: BuildRecord) => {
    // Build Breakdown opens directly inside the docked right-hand extension panel.
  }, []);

  const applyWalkthroughActivityStatus = useCallback(
    (_guide: WalkthroughGuide) => {
      // Strictly game-only presence: opening guides in the app never changes live status.
    },
    []
  );

  const handleOpenWalkthroughPopout = useCallback(
    (guide: WalkthroughGuide) => {
      applyWalkthroughActivityStatus(guide);
      saveWalkthroughGuideId(guide.id);
      setArcadeOpen(false);
      setActiveArcadeMatch(null);
      setIsOverlayVisible(true);
      setExpandedWalkthrough(guide);
    },
    [applyWalkthroughActivityStatus]
  );

  const handleCloseExpandedWalkthrough = useCallback(() => {
    setExpandedWalkthrough(null);
  }, []);

  const handleToggleWalkthroughCompleted = useCallback(
    (id: string) => {
      setWalkthroughCompletedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        const arr = Array.from(next);
        saveLocalWalkthroughProgress(arr);
        void emitWalkthroughProgressSync(arr);
        if (authUserId) {
          void syncWalkthroughProgressToSupabase(arr);
        }
        return next;
      });
    },
    [authUserId]
  );

  const handleGameSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setClickPings((prev) => [
      ...prev.slice(-4),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    if (isClickThrough) {
      setPassthroughCount((c) => c + 1);
    } else if (settings.autoHideOnGameFocus && !isPinned && isOverlayVisible) {
      setIsOverlayVisible(false);
    }
    window.setTimeout(() => {
      setClickPings((prev) => prev.filter((p) => p.id !== id));
    }, 650);
  };

  const sharedHudProps = {
    activeTab,
    onTabChange: setActiveTab,
    settings,
    onUpdateSettings: handleUpdateSettings,
    onRebindToggleHotkey: handleRebindToggleHotkey,
    onToggleStartWithWindows: handleToggleStartWithWindows,
    onToggleAutoLaunchWithGame: handleToggleAutoLaunchWithGame,
    isClickThrough,
    isOverlayVisible: effectiveOverlayVisible,
    isDrawerOpen: isOverlayVisible,
    activeHolidayTheme,
    isPinned,
    onTogglePin: handleTogglePin,
    protoMissions,
    protoCaches,
    communityBuilds,
    news,
    vendors,
    vendorUsedFallback,
    syncStatuses: {
      prototrack: protoStatus,
      divgaming: divGamingStatus,
      supabase: supabaseStatus,
    },
    isRefreshing,
    onForceRefresh: handleForceRefresh,
    isLoggedIn,
    authLoading,
    syncError,
    showDiscordStartupPopup,
    onDismissDiscordPopup: handleDismissDiscordPopup,
    onResetDiscordPrompt: handleResetDiscordPrompt,
    onClearCache: handleClearCache,
    onLinkDiscord: () => void handleLinkDiscord(),
    onSignOut: () => void handleSignOut(),
    profile: profileWithLivePresence,
    onUpdateProfile: handleUpdateProfile,
    wishlist,
    wishlistedNames,
    onTrackMission: handleTrackMission,
    onAddCatalogItemToWishlist: handleAddCatalogItemToWishlist,
    onAddWishlist: handleAddWishlist,
    onToggleWishlist: handleToggleWishlist,
    onRemoveWishlist: handleRemoveWishlist,
    builds,
    onSaveBuild: handleSaveBuild,
    onDeleteBuild: handleDeleteBuild,
    friends,
    sharedBuilds,
    arcadeRecords,
    onAddFriend: handleAddFriend,
    onAcceptFriend: handleAcceptFriend,
    onRemoveFriend: handleRemoveFriend,
    onShareBuild: handleShareBuild,
    onImportSharedBuild: handleImportSharedBuild,
    onRecordArcadeMatch: handleRecordArcadeMatch,
    arcadeOpen,
    activeArcadeMatch,
    arcadeInviteFeedback,
    onOpenArcadeMenu: handleOpenArcadeMenu,
    onCloseArcadeMenu: handleCloseArcadeMenu,
    onBackToArcadeMenu: handleBackToArcadeMenu,
    onLaunchArcadeGamePopout: handleLaunchArcadeGamePopout,
    onSendArcadeFriendInvite: handleSendArcadeFriendInvite,
    onInviteFriendToExistingRoom: handleInviteFriendToExistingRoom,
    onChallengeFriendFromDrawer: handleChallengeFriendFromDrawer,
    onOpenSetupWizard: handleOpenSetupWizard,
    onOpenBuildBreakdown: handleOpenBuildBreakdown,
    expandedWalkthrough,
    onCloseExpandedWalkthrough: handleCloseExpandedWalkthrough,
    onOpenWalkthroughPopout: handleOpenWalkthroughPopout,
    onPullOutMiniWalkthrough: (
      guide: WalkthroughGuide,
      sectionId?: string,
      stepId?: string
    ) => {
      applyWalkthroughActivityStatus(guide);
      const payload: MiniWindowPayload = {
        type: 'walkthrough',
        guideId: guide.id,
        sectionId,
        stepId,
      };
      if (inTauri) {
        void openMiniPinWindow(payload);
      } else {
        setPreviewMiniPayload(payload);
      }
    },
    onPullOutMiniMap: (mapId: 'interactive-nyc' | 'interactive-dc') => {
      void setActiveGameMap(
        mapId === 'interactive-dc' ? 'Washington D.C.' : 'Lower Manhattan (NYC)'
      );
      const payload: MiniWindowPayload = {
        type: 'map',
        mapId,
      };
      if (inTauri) {
        void openMiniPinWindow(payload);
      } else {
        setPreviewMiniPayload(payload);
      }
    },
    onPreviewWalkthrough: applyWalkthroughActivityStatus,
    walkthroughCompletedIds,
    onToggleWalkthroughCompleted: handleToggleWalkthroughCompleted,
    discordRpcStatus,
    autoActivityLabel,
    updateState,
    onCheckForUpdates: handleCheckForUpdates,
    onInstallUpdate: () => void handleInstallUpdate(),
  };

  // NATIVE TAURI V2 WINDOWS RUNTIME: Frameless full-height left-docked HUD drawer
  if (inTauri) {
    if (showSetupWizard) {
      return (
        <div
          className={`w-screen h-screen ${
            !isOverlayVisible ? 'pointer-events-none hud-suspended' : ''
          }`}
        >
          <SetupWizard
            fullViewport
            settings={settings}
            isLoggedIn={isLoggedIn}
            authLoading={authLoading}
            syncError={syncError}
            profile={profile}
            onUpdateSettings={handleUpdateSettings}
            onToggleStartWithWindows={handleToggleStartWithWindows}
            onLinkDiscord={() => void handleLinkDiscord()}
            onComplete={handleCompleteSetupWizard}
            onMinimize={() => void minimizeOverlayWindow()}
            onClose={() => void closeOverlayWindow()}
          />
        </div>
      );
    }
    return <LootWatchHud fullViewport {...sharedHudProps} />;
  }

  // WEB BROWSER DESKTOP OVERLAY SIMULATOR
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090B0F] text-slate-100 select-none">
      {/* Simulated Division 2 Borderless Windowed Backdrop */}
      <div
        onClick={handleGameSurfaceClick}
        className="absolute inset-0 cursor-crosshair"
        aria-label="Simulated game viewport behind the overlay"
      >
        {!backdropFailed ? (
          <img
            src={PREVIEW_BACKDROP}
            alt="Twilight rain-slicked Washington D.C. tactical backdrop"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="w-full h-full object-cover opacity-50"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#121620] via-[#0A0D13] to-[#19120D]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B0F]/92 via-[#090B0F]/55 to-[#090B0F]/35" />

        {clickPings.map((ping) => (
          <span
            key={ping.id}
            style={{ left: ping.x, top: ping.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[#FF6B00] animate-ping opacity-75"
          />
        ))}
      </div>

      {/* Desktop Simulator Layout: Left Controls + Right Floating 440x760 (or 860x760) HUD */}
      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-4 lg:px-8 py-6 flex flex-col lg:flex-row items-center justify-between gap-6 pointer-events-none">
        <section className="max-w-sm space-y-5 pointer-events-auto self-start lg:self-center">
          <div className="space-y-2.5">
            <div className="text-xs font-mono text-[#FF6B00] tracking-wider">
              LOOTWATCH BY KYUOX · TAURI V2 WINDOWS OVERLAY
            </div>
            <h1
              className="text-4xl lg:text-5xl font-bold text-white leading-[1.04] tracking-tight"
              style={{
                fontFamily: 'var(--font-display)',
                textWrap: 'balance',
              }}
            >
              DIVISION 2 FLOATING SHD HUD
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Full 5-tab Android parity in a zero-performance-impact 440×760
              transparent Windows overlay—featuring native Rust CORS-free
              ProtoTrack.gg &amp; DivGaming feeds, two-way Supabase Realtime
              Discord sync, and global click-through hotkeys.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <div className="text-xs font-semibold text-slate-300">
              Test Global Windows Hotkeys
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsOverlayVisible((v) => !v)}
                className="flex items-center gap-2 px-3.5 py-2 rounded text-xs font-semibold bg-white/[0.07] hover:bg-white/[0.13] border border-white/12 text-white whitespace-nowrap transition-colors"
              >
                {isOverlayVisible ? (
                  <EyeOff className="w-3.5 h-3.5 text-[#FF6B00]" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-[#FF6B00]" />
                )}
                <span>{isOverlayVisible ? 'Hide Overlay' : 'Show Overlay'}</span>
                <kbd className="font-mono text-[10px] text-slate-400">
                  {settings.toggleHotkey}
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleClickThrough()}
                className={`flex items-center gap-2 px-3.5 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors border ${
                  isClickThrough
                    ? 'bg-[#FF6B00] text-[#0F1117] border-[#FF6B00]'
                    : 'bg-white/[0.07] hover:bg-white/[0.13] border-white/12 text-white'
                }`}
              >
                {isClickThrough ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-[#FF6B00]" />
                )}
                <span>
                  {isClickThrough ? 'Unlock Click-Through' : 'Lock Click-Through'}
                </span>
                <kbd
                  className={`font-mono text-[10px] ${
                    isClickThrough ? 'text-[#0F1117]/80' : 'text-slate-400'
                  }`}
                >
                  Alt+K
                </kbd>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setShowSetupModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold bg-[#FF6B00] hover:bg-[#ff7f24] text-[#0F1117] whitespace-nowrap transition-colors"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Windows Build &amp; Project Files</span>
              </button>

              <button
                type="button"
                onClick={handleTriggerPreviewChallengeToast}
                className="flex items-center gap-2 px-3 py-2 rounded text-xs font-semibold bg-[#131B2E] hover:bg-[#1B2742] text-amber-200 border border-[#FF6B00]/55 whitespace-nowrap transition-colors"
              >
                <PixelGamepadIcon className="w-4 h-3.5" />
                <span>Test Challenge Toast</span>
              </button>

              {(hudOffset.x !== 0 || hudOffset.y !== 0) && (
                <button
                  type="button"
                  onClick={() => setHudOffset({ x: 0, y: 0 })}
                  className="flex items-center gap-1.5 px-3 py-2 rounded text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] border border-white/10 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Position</span>
                </button>
              )}
            </div>
          </div>

          {isClickThrough && (
            <div className="p-3 rounded bg-[#0F1117]/90 border border-[#FF6B00]/50 text-xs text-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#FF6B00]">
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Click-Through Mode Active</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Click anywhere over the 440×760 LootWatch HUD on the right—clicks
                pass directly through to the game viewport. Press{' '}
                <strong className="font-mono text-white">Alt+K</strong> to unlock.
              </p>
              {passthroughCount > 0 && (
                <div className="font-mono text-[11px] tabular-nums text-emerald-400">
                  Game viewport clicks passed through: {passthroughCount}
                </div>
              )}
            </div>
          )}

          <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-slate-300">440×760 Borderless</span>
            <span aria-hidden="true">·</span>
            <span>Rust CORS Proxy</span>
            <span aria-hidden="true">·</span>
            <span>Supabase Realtime</span>
            <span aria-hidden="true">·</span>
            <span>Discord Deep-Link</span>
          </div>
        </section>

        {/* Right Floating 440x760 LootWatch Overlay (or First-Run Setup Wizard) */}
        <div
          className={`shrink-0 ${
            isOverlayVisible
              ? isClickThrough && !showSetupWizard
                ? 'pointer-events-none'
                : 'pointer-events-auto'
              : 'pointer-events-none'
          }`}
          style={{
            transform: `translate3d(${hudOffset.x}px, ${hudOffset.y}px, 0)`,
          }}
        >
          {showSetupWizard ? (
            <div
              className={`transition-[opacity,transform] duration-[180ms] ease-out ${
                isOverlayVisible
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[0.98] pointer-events-none'
              }`}
            >
              <SetupWizard
                settings={settings}
                isLoggedIn={isLoggedIn}
                authLoading={authLoading}
                syncError={syncError}
                profile={profile}
                onUpdateSettings={handleUpdateSettings}
                onToggleStartWithWindows={handleToggleStartWithWindows}
                onLinkDiscord={() => void handleLinkDiscord()}
                onComplete={handleCompleteSetupWizard}
                onMinimize={() => setIsOverlayVisible(false)}
                onClose={() => setIsOverlayVisible(false)}
                onMouseDownDrag={(e) => {
                  dragRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: hudOffset.x,
                    origY: hudOffset.y,
                  };
                }}
              />
            </div>
          ) : (
            <LootWatchHud
              {...sharedHudProps}
              onMouseDownDrag={(e) => {
                if (isClickThrough) return;
                dragRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: hudOffset.x,
                  origY: hudOffset.y,
                };
              }}
            />
          )}
        </div>
      </div>

      {/* Floating Bottom-Right 8-Bit Challenge Toast (stays visible even when HUD is hidden via F9) */}
      {previewIncomingInvite && (
        <div className="fixed bottom-5 right-5 z-50 pointer-events-auto">
          <ArcadeInviteToastWindow
            invite={previewIncomingInvite}
            onAccept={handleAcceptPreviewInvite}
            onDecline={handleDeclinePreviewInvite}
          />
        </div>
      )}

      {previewMiniPayload && (
        <div className="fixed top-5 right-5 w-[460px] h-[480px] max-w-[92vw] max-h-[85vh] z-50 rounded-2xl shadow-2xl overflow-hidden">
          <MiniPinWindow
            initialPayload={previewMiniPayload}
            onClosePreview={() => setPreviewMiniPayload(null)}
            mainOverlayVisiblePreview={isOverlayVisible}
            previewMode
          />
        </div>
      )}

      {showSetupModal && (
        <WindowsSetupModal onClose={() => setShowSetupModal(false)} />
      )}
    </div>
  );
}
