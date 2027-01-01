import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BootStatusToastWindow } from './BootStatusToastWindow';
import { ArcadeInviteToastWindow } from './ArcadeInviteToastWindow';
import { SquadLinkupToast } from './SquadLinkupToast';
import { scanAndUpdateLivePresence } from '../services/presenceScanner';
import {
  deleteSavedCustomTheme,
  readAfkMinutes,
  readCustomBaseColor,
  readDockWidth,
  readOverlayAnchor,
  readSavedCustomThemes,
  readTickerMode,
  readToastCorner,
  readToastScale,
  resetAllVisualDefaults,
  saveAfkMinutes,
  saveCustomBaseColor,
  saveDockWidth,
  saveNamedCustomTheme,
  saveOverlayAnchor,
  saveTickerMode,
  saveToastCorner,
  saveToastScale,
  type AfkMinutes,
  type OverlayAnchor,
  type SavedCustomTheme,
  type TickerMode,
  type ToastCorner,
  type ToastScale,
} from '../lib/uiCustomization';
import {
  Palette,
  Radio,
  RefreshCw,
  Sliders,
  X,
  Code2,
  ScrollText,
  Trash2,
  ZoomIn,
  Maximize2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Keyboard,
  MonitorPlay,
  SlidersHorizontal,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Loader2,
  Snowflake,
  Sun,
  Moon,
} from 'lucide-react';
import { useAppAdminStatus } from '../lib/contentOverrides';
import { invoke } from '@tauri-apps/api/core';
import { CALIBRATOR_PAYLOAD_KEY } from './LootSpotCalibratorWindow';
import { bmpDataUrlToJpeg, type UploadMapFocus } from './DailyTargetedLootModal';
import { supabase, updateProfileBannerMeta } from '../services/supabase';
import {
  isTargetedLootDevMode,
  loadCustomZoneSpots,
  setTargetedLootDevMode,
} from '../lib/targetedLootMatcher';
import {
  DEFAULT_DISCORD_CLIENT_ID,
  DEFAULT_OVERLAY_TOGGLE_HOTKEY,
  formatKeyboardEventToShortcut,
  getInstallPath,
  getPrimaryWorkArea,
  type DiscordRpcStatus,
} from '../lib/tauriOverlay';
import {
  formatBytesCompact,
  formatVersionTag,
  type AppUpdateState,
} from '../lib/appUpdater';
import {
  FACTION_THEME_PRESETS,
  isClassicDefaultTheme,
  setClassicDefaultTheme,
  isValidHexColor,
  normalizeHexColor,
} from '../lib/themeAccents';
import {
  detectCalendarHolidayTheme,
  getNearestUpcomingHolidayTheme,
  HOLIDAY_THEMES,
  resolveEffectiveHolidayTheme,
  type HolidayThemeOverride,
} from '../data/holidayThemes';
import {
  WINDOW_SIZE_PRESETS,
  type FeedSyncStatus,
  type GameExitAction,
  type OverlaySettings,
  type WindowSizePreset,
} from '../types/lootwatch';

interface SettingsTabProps {
  settings: OverlaySettings;
  onUpdateSettings: (patch: Partial<OverlaySettings>) => void;
  onSelectWindowPreset: (preset: WindowSizePreset) => void;
  onRebindToggleHotkey: (
    nextHotkey: string
  ) => Promise<{ ok: boolean; hotkey: string; error?: string }>;
  onToggleAutoLaunchWithGame: (
    enabled: boolean
  ) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
  onForceRefresh: () => void;
  isRefreshing: boolean;
  onResetDiscordPrompt: () => void;
  onSignOut?: () => void;
  userId?: string;
  ubisoftConnect?: string;
  onUpdateUbisoftConnect?: (next: string) => void;
  onClearCache: () => void;
  onOpenChangelog: () => void;
  onOpenSetupWizard: () => void;
  prototypeMode?: boolean;
  onTogglePrototypeMode?: () => void;
  syncStatuses: {
    prototrack: FeedSyncStatus;
    divgaming: FeedSyncStatus;
    supabase: FeedSyncStatus;
  };
  discordRpcStatus: DiscordRpcStatus;
  updateState: AppUpdateState;
  onCheckForUpdates: () => void;
  onInstallUpdate: () => void;
}

const SIZE_PRESET_ORDER: WindowSizePreset[] = ['compact', 'standard', 'wide'];

function TacticalSwitch({
  checked,
  disabled,
  ariaLabel,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  ariaLabel: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded border transition-colors disabled:opacity-50 ${
        checked
          ? 'bg-[var(--accent-color)]/90 border-[var(--accent-color)]'
          : 'bg-black/50 border-white/15 hover:border-white/30'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-[2px] transition-transform ${
          checked
            ? 'translate-x-[18px] bg-[#0F1117]'
            : 'translate-x-[2px] bg-slate-400'
        }`}
      />
    </button>
  );
}

export function SettingsTab({
  settings,
  onUpdateSettings,
  onSelectWindowPreset,
  onRebindToggleHotkey,
  onToggleAutoLaunchWithGame,
  onForceRefresh,
  isRefreshing,
  onResetDiscordPrompt,
  onSignOut,
  userId,
  ubisoftConnect = '',
  onUpdateUbisoftConnect,
  onClearCache,
  onOpenChangelog,
  onOpenSetupWizard,
  prototypeMode = false,
  onTogglePrototypeMode,
  syncStatuses,
  discordRpcStatus,
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: SettingsTabProps) {
  const [showDiagnosticsDev, setShowDiagnosticsDev] = useState(false);
  const adminStatus = useAppAdminStatus();
  const [devModeEnabled, setDevModeEnabled] = useState<boolean>(
    () => Boolean(settings.mapPinDragEditorEnabled) || isTargetedLootDevMode()
  );
  const [devMapFocus, setDevMapFocus] = useState<UploadMapFocus>('dc');
  const [devCalibrating, setDevCalibrating] = useState(false);
  const [devCalibrateMsg, setDevCalibrateMsg] = useState<string | null>(null);
  const [showDevCapabilities, setShowDevCapabilities] = useState(false);
  const [previewBootToast, setPreviewBootToast] = useState(false);
  const [previewArcadeToast, setPreviewArcadeToast] = useState(false);
  const [previewSquadTierIdx, setPreviewSquadTierIdx] = useState<number | null>(null);
  const [previewDelay3s, setPreviewDelay3s] = useState(false);
  const [overlayAnchor, setOverlayAnchor] = useState<OverlayAnchor>(() => readOverlayAnchor());
  const [dockWidth, setDockWidth] = useState<number>(() => readDockWidth());
  const [dockWidthDraft, setDockWidthDraft] = useState<number>(() => readDockWidth());
  const [uiScaleDraft, setUiScaleDraft] = useState<number>(() =>
    Math.round((settings.uiScale ?? 1) * 100)
  );
  useEffect(() => {
    setUiScaleDraft(Math.round((settings.uiScale ?? 1) * 100));
  }, [settings.uiScale]);
  const [toastCorner, setToastCorner] = useState<ToastCorner>(() => readToastCorner());
  const [tickerMode, setTickerMode] = useState<TickerMode>(() => readTickerMode());
  const [afkMinutes, setAfkMinutes] = useState<AfkMinutes>(() => readAfkMinutes());
  const [customBaseColor, setCustomBaseColor] = useState<string>(() => readCustomBaseColor());
  const [savedThemes, setSavedThemes] = useState<SavedCustomTheme[]>(() => readSavedCustomThemes());
  const [classicMode, setClassicMode] = useState<boolean>(() => isClassicDefaultTheme());
  const [installPath, setInstallPath] = useState<string>('C:\\Program Files\\LootWatch');
  const [pendingInstallPath, setPendingInstallPath] = useState<string | null>(null);
  const [installPathBusy, setInstallPathBusy] = useState(false);
  const [installPathMsg, setInstallPathMsg] = useState<string | null>(null);
  const [watcherActive, setWatcherActive] = useState<boolean | null>(null);
  const [watcherBusy, setWatcherBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void invoke<boolean>('get_watcher_status')
      .then((running) => {
        if (active) setWatcherActive(running);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    void getInstallPath().then((dir) => {
      if (active && dir) setInstallPath(dir);
    });
    return () => {
      active = false;
    };
  }, []);
  const [themeNameDraft, setThemeNameDraft] = useState('');
  const [confirmDeleteThemeId, setConfirmDeleteThemeId] = useState<string | null>(null);
  const [toastScaleState, setToastScaleState] = useState<ToastScale>(() => readToastScale());
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const [ubiDraft, setUbiDraft] = useState(ubisoftConnect);
  const [ubiLocked, setUbiLocked] = useState<boolean>(() => Boolean(ubisoftConnect.trim()));
  const [ubiMsg, setUbiMsg] = useState<string | null>(null);
  const [cacheClearedMsg, setCacheClearedMsg] = useState(false);

  useEffect(() => {
    setUbiDraft(ubisoftConnect);
    if (ubisoftConnect.trim()) setUbiLocked(true);
  }, [ubisoftConnect]);
  const [customThemeOpen, setCustomThemeOpen] = useState(
    () => settings.themeAccent === 'custom'
  );
  const [customHexInput, setCustomHexInput] = useState(() =>
    normalizeHexColor(settings.customThemeColor, '#FF6B00')
  );

  // Interactive Overlay Toggle Hotkey recorder state
  const [isRecordingHotkey, setIsRecordingHotkey] = useState(false);
  const [hotkeyBusy, setHotkeyBusy] = useState(false);
  const [hotkeyFeedback, setHotkeyFeedback] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Game-launch trigger toggle busy/error feedback
  const [gameTriggerBusy, setGameTriggerBusy] = useState(false);
  const [gameTriggerError, setGameTriggerError] = useState<string | null>(null);
  const [presenceScanBusy, setPresenceScanBusy] = useState(false);
  const [presenceScanNote, setPresenceScanNote] = useState<string | null>(null);

  const zoomPercent = Math.round(settings.uiScale * 100);
  const resolvedCustomHex = normalizeHexColor(settings.customThemeColor, '#FF6B00');

  useEffect(() => {
    setCustomHexInput(normalizeHexColor(settings.customThemeColor, '#FF6B00'));
  }, [settings.customThemeColor]);

  // Clear any transient Task Scheduler error banner once LootWatchGameTrigger is registered/enabled
  useEffect(() => {
    if (settings.autoLaunchWithGame && settings.autoOpenOnGameStart) {
      setGameTriggerError(null);
    }
  }, [settings.autoLaunchWithGame, settings.autoOpenOnGameStart]);

  // Mark body dataset while recording so browser-preview shortcut listeners pause cleanly
  useEffect(() => {
    if (!isRecordingHotkey) {
      delete document.body.dataset.recordingHotkey;
      return;
    }

    document.body.dataset.recordingHotkey = 'true';

    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      const parsed = formatKeyboardEventToShortcut(e);
      if (parsed.ignoredModifierOnly) return;

      if (parsed.cancelled) {
        setIsRecordingHotkey(false);
        setHotkeyFeedback(null);
        return;
      }

      if (parsed.error || !parsed.shortcut) {
        setHotkeyFeedback({
          tone: 'error',
          text: parsed.error || 'Unsupported key combination.',
        });
        return;
      }

      const nextShortcut = parsed.shortcut;
      setIsRecordingHotkey(false);
      setHotkeyBusy(true);
      setHotkeyFeedback(null);

      void onRebindToggleHotkey(nextShortcut).then((res) => {
        setHotkeyBusy(false);
        if (res.ok) {
          setHotkeyFeedback({
            tone: 'ok',
            text: `Bound to ${res.hotkey} (System Tray updated).`,
          });
        } else {
          setHotkeyFeedback({
            tone: 'error',
            text: res.error || `Could not bind ${nextShortcut}.`,
          });
        }
      });
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      delete document.body.dataset.recordingHotkey;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isRecordingHotkey, onRebindToggleHotkey]);

  const handleResetHotkeyToF9 = async () => {
    setIsRecordingHotkey(false);
    setHotkeyBusy(true);
    setHotkeyFeedback(null);
    const res = await onRebindToggleHotkey(DEFAULT_OVERLAY_TOGGLE_HOTKEY);
    setHotkeyBusy(false);
    if (res.ok) {
      setHotkeyFeedback({
        tone: 'ok',
        text: `Reset overlay toggle hotkey to ${DEFAULT_OVERLAY_TOGGLE_HOTKEY}.`,
      });
    } else {
      setHotkeyFeedback({
        tone: 'error',
        text: res.error || 'Could not reset hotkey to F9.',
      });
    }
  };

  const handleUnifiedAutoLaunchChange = async (next: boolean) => {
    setGameTriggerBusy(true);
    setGameTriggerError(null);
    onUpdateSettings({
      autoLaunchWithGame: next,
      autoOpenOnGameStart: next,
    });
    const res = await onToggleAutoLaunchWithGame(next);
    setGameTriggerBusy(false);
    if (!res.ok && res.error) {
      setGameTriggerError(res.error);
    }
  };

  const handleSelectCustomHex = (rawHex: string) => {
    setCustomHexInput(rawHex);
    if (isValidHexColor(rawHex)) {
      const normalized = normalizeHexColor(rawHex, '#FF6B00');
      onUpdateSettings({
        themeAccent: 'custom',
        customThemeColor: normalized,
      });
    }
  };

  const handleClear = () => {
    onClearCache();
    setCacheClearedMsg(true);
    window.setTimeout(() => setCacheClearedMsg(false), 2200);
  };

  const [workAreaHeight, setWorkAreaHeight] = useState<number>(
    WINDOW_SIZE_PRESETS.standard.height
  );

  useEffect(() => {
    let active = true;
    void getPrimaryWorkArea().then((area) => {
      if (active && area && area.height >= 480) {
        setWorkAreaHeight(Math.round(area.height));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const formatPresetDims = (presetId: WindowSizePreset): string => {
    const preset = WINDOW_SIZE_PRESETS[presetId];
    return preset.fullHeight ? `${preset.width}×Full` : `${preset.width}×${preset.height}`;
  };

  return (
    <div className="space-y-3.5 pb-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-white">Overlay Settings</h2>
        <span className="font-mono text-[10px] text-slate-400">
          {WINDOW_SIZE_PRESETS[settings.windowPreset].fullHeight
            ? `540×${workAreaHeight} · Left Dock`
            : `${WINDOW_SIZE_PRESETS[settings.windowPreset].width}×${WINDOW_SIZE_PRESETS[settings.windowPreset].height}`}{' '}
          · {zoomPercent}%
        </span>
      </div>

      {/* 0. App Updates (Tauri v2 Updater via GitHub Releases) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Download className="w-3.5 h-3.5 text-[var(--accent-color)]" />
            <span>App Updates</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-white/[0.06] border border-white/12 font-mono text-[10px] font-semibold text-slate-200 tabular-nums">
            {formatVersionTag(updateState.currentVersion)}
          </span>
        </div>

        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-2.5">
          {/* Status Header + Check Button */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-1.5 text-[11px]">
              {updateState.phase === 'checking' && (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-[var(--accent-color)] animate-spin shrink-0" />
                  <span className="text-slate-200 font-medium truncate">
                    Checking for updates...
                  </span>
                </>
              )}

              {updateState.phase === 'up-to-date' && (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300 font-medium truncate">
                    You&apos;re up to date ({formatVersionTag(updateState.currentVersion)})
                  </span>
                </>
              )}

              {updateState.phase === 'available' && updateState.availableVersion && (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" />
                  <span className="text-white font-semibold truncate">
                    Update Available: {formatVersionTag(updateState.availableVersion)}
                  </span>
                </>
              )}

              {(updateState.phase === 'downloading' ||
                updateState.phase === 'installing') && (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-[var(--accent-color)] animate-spin shrink-0" />
                  <span className="text-white font-semibold truncate">
                    {updateState.phase === 'installing'
                      ? 'Installing & restarting...'
                      : `Downloading ${formatVersionTag(updateState.availableVersion ?? '')}...`}
                  </span>
                </>
              )}

              {updateState.phase === 'error' && (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-amber-300 font-medium truncate">
                    Update check failed
                  </span>
                </>
              )}

              {updateState.phase === 'idle' && (
                <span className="text-slate-400 text-[10.5px] truncate">
                  GitHub Releases auto-updater ready
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={
                updateState.phase === 'checking' ||
                updateState.phase === 'downloading' ||
                updateState.phase === 'installing'
              }
              onClick={onCheckForUpdates}
              className="px-2.5 py-1.5 rounded border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[10.5px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3 h-3 ${
                  updateState.phase === 'checking' ? 'animate-spin' : ''
                }`}
              />
              <span>
                {updateState.phase === 'checking'
                  ? 'Checking...'
                  : 'Check for Updates'}
              </span>
            </button>
          </div>

          {/* Live Download Progress Bar (0%–100%) */}
          {(updateState.phase === 'downloading' ||
            updateState.phase === 'installing') && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="text-slate-400">
                  {updateState.totalBytes
                    ? `${formatBytesCompact(updateState.downloadedBytes)} / ${formatBytesCompact(updateState.totalBytes)}`
                    : updateState.downloadedBytes > 0
                      ? `${formatBytesCompact(updateState.downloadedBytes)} downloaded`
                      : 'Preparing download...'}
                </span>
                <span className="text-[var(--accent-color)] font-semibold">
                  {updateState.downloadProgress}%
                </span>
              </div>
              <div className="h-2 w-full rounded bg-black/50 border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-color)] transition-[width] duration-150 ease-out"
                  style={{ width: `${Math.min(100, Math.max(0, updateState.downloadProgress))}%` }}
                />
              </div>
            </div>
          )}

          {/* Available Update Release Notes + Install & Restart Now CTA */}
          {updateState.phase === 'available' && updateState.availableVersion && (
            <div className="space-y-2 pt-2 border-t border-white/[0.07]">
              {updateState.releaseNotes && (
                <div className="p-2 rounded bg-black/35 border border-white/[0.08] max-h-28 overflow-y-auto hud-scroll">
                  <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Release Notes
                  </div>
                  <p className="text-[10.5px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {updateState.releaseNotes}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onInstallUpdate}
                className="w-full py-2 px-3 rounded text-xs font-semibold bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110 transition flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install &amp; Restart Now</span>
              </button>
            </div>
          )}

          {/* Error Detail */}
          {updateState.phase === 'error' && updateState.errorMessage && (
            <p className="text-[10px] text-amber-300/90 leading-snug pt-1 border-t border-white/[0.07]">
              {updateState.errorMessage}
            </p>
          )}
        </div>
      </section>

      {/* 1. Hotkeys, Windows Startup & Division 2 Process Watcher */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <MonitorPlay className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>Hotkeys, Startup &amp; Game Watcher</span>
        </div>

        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3">
          {/* Interactive Rebindable Overlay Toggle Hotkey (Default: F9) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
                <Keyboard className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                <span>Overlay Toggle Hotkey</span>
              </div>
              <span className="font-mono text-[9.5px] text-slate-500">
                Click-Through: Alt+K
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={hotkeyBusy}
                onClick={() => {
                  setHotkeyFeedback(null);
                  setIsRecordingHotkey((prev) => !prev);
                }}
                className={`flex-1 px-2.5 py-2 rounded border text-left transition-colors flex items-center justify-between gap-2 ${
                  isRecordingHotkey
                    ? 'bg-[var(--accent-color)]/15 border-[var(--accent-color)] text-[var(--accent-color)]'
                    : 'bg-black/40 border-white/15 hover:border-white/30 text-white'
                }`}
              >
                <span className="font-mono text-xs font-semibold tracking-wide">
                  {isRecordingHotkey
                    ? 'Press any key...'
                    : hotkeyBusy
                      ? 'Updating...'
                      : settings.toggleHotkey}
                </span>
                <span className="text-[10px] text-slate-400">
                  {isRecordingHotkey ? 'Esc to cancel' : 'Click to rebind'}
                </span>
              </button>

              <button
                type="button"
                disabled={
                  hotkeyBusy ||
                  (!isRecordingHotkey &&
                    settings.toggleHotkey === DEFAULT_OVERLAY_TOGGLE_HOTKEY)
                }
                onClick={() => void handleResetHotkeyToF9()}
                title="Reset overlay show/hide hotkey to F9"
                className="px-2.5 py-2 rounded border border-white/12 bg-white/[0.04] hover:bg-white/[0.1] text-[10.5px] font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap disabled:opacity-45 disabled:hover:bg-white/[0.04] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset to F9</span>
              </button>
            </div>

            {hotkeyFeedback && (
              <p
                className={`text-[10px] leading-snug ${
                  hotkeyFeedback.tone === 'ok'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {hotkeyFeedback.text}
              </p>
            )}
          </div>

          {/* Always-On Background Service Status (RivaTuner-style, no toggle needed) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200 flex items-center gap-1.5">
                <span>Background Service (Division 2 Auto-Start)</span>
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[8.5px] font-bold uppercase">
                  Always On
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                LootWatch runs silently in your system tray (hidden from the taskbar, like RivaTuner) and automatically activates when{' '}
                <span className="font-mono text-slate-300">TheDivision2.exe</span> launches. Press{' '}
                <span className="font-mono text-slate-200">{settings.toggleHotkey}</span> anytime to show or hide.
              </p>
            </div>
          </div>

          {/* Auto-Hide Overlay When Game Is Focused (Default: ON) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Auto-Hide Overlay When Game Is Focused
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Smoothly hides LootWatch when clicking back into The Division 2 (paused during Alt+K HUD lock; press{' '}
                <span className="font-mono text-slate-300">{settings.toggleHotkey}</span> to return).
              </p>
            </div>
            <TacticalSwitch
              checked={settings.autoHideOnGameFocus}
              ariaLabel="Auto-Hide Overlay When Game Is Focused"
              onChange={(next) => onUpdateSettings({ autoHideOnGameFocus: next })}
            />
          </div>

          {/* When The Division 2 Closes: Close App Completely (Default) vs Hide to System Tray */}
          <div className="space-y-1.5 pt-2.5 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-medium text-slate-200">
                When The Division 2 Closes
              </div>
              <span className="font-mono text-[9.5px] text-slate-400">
                3s after exit
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'exit', label: 'Close App Completely' },
                  { id: 'hide', label: 'Hide to System Tray' },
                ] as Array<{ id: GameExitAction; label: string }>
              ).map((opt) => {
                const active = settings.onGameExitAction === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ onGameExitAction: opt.id })
                    }
                    className={`px-2 py-1.5 rounded border text-[10.5px] font-medium transition-colors text-center ${
                      active
                        ? 'bg-[var(--accent-color)]/18 border-[var(--accent-color)] text-white font-semibold'
                        : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Install Location with Native Folder Picker + Change Confirmation */}
          <div className="pt-2.5 border-t border-white/[0.07] space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-200">
                Install Location
              </span>
              <button
                type="button"
                disabled={installPathBusy}
                onClick={() => {
                  setInstallPathMsg(null);
                  void invoke<string | null>('browse_install_folder', {
                    initialPath: installPath,
                  })
                    .then((picked) => {
                      if (!picked) return;
                      const next = picked.toLowerCase().endsWith('lootwatch')
                        ? picked
                        : `${picked.replace(/[\\/]+$/, '')}\\LootWatch`;
                      setPendingInstallPath(next);
                    })
                    .catch((err) => setInstallPathMsg(String(err)));
                }}
                className="px-2 py-0.5 rounded border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[10px] font-semibold text-slate-200 disabled:opacity-50"
              >
                Change
              </button>
            </div>
            <div
              title={installPath}
              className="px-2.5 py-1.5 rounded bg-[#0A0C12] border border-white/10 font-mono text-[10px] text-slate-300 truncate"
            >
              {installPath}
            </div>
            {pendingInstallPath && (
              <div className="p-2 rounded bg-amber-500/10 border border-amber-500/35 space-y-1.5 text-[10px]">
                <div className="text-amber-200 leading-snug">
                  Change install folder to{' '}
                  <span className="font-mono text-white break-all">{pendingInstallPath}</span>?
                  Future silent updates will target this folder.
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={installPathBusy}
                    onClick={() => setPendingInstallPath(null)}
                    className="px-2 py-0.5 rounded border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={installPathBusy}
                    onClick={() => {
                      const target = pendingInstallPath;
                      setInstallPathBusy(true);
                      void invoke<string>('install_lootwatch_to_dir', {
                        targetDir: target,
                      })
                        .then((saved) => {
                          setInstallPath(saved);
                          setPendingInstallPath(null);
                          setInstallPathMsg('Updated install folder preference.');
                        })
                        .catch((err) => setInstallPathMsg(String(err)))
                        .finally(() => setInstallPathBusy(false));
                    }}
                    className="px-2.5 py-0.5 rounded bg-[var(--accent-color)] text-[#0D0F14] font-bold hover:brightness-110 disabled:opacity-50"
                  >
                    {installPathBusy ? 'Saving…' : 'Confirm'}
                  </button>
                </div>
              </div>
            )}
            {installPathMsg && (
              <p className="text-[10px] text-emerald-300">{installPathMsg}</p>
            )}
          </div>
        </div>
      </section>

      {/* 2. Discord (All Discord controls grouped together) */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <Radio className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
          <span>Discord</span>
        </div>
        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3">
          {/* Discord Rich Presence Activity (Default: ON) + Application ID & Live Status */}
          <div className="space-y-2.5 ">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="text-[11px] font-medium text-slate-200">
                    Discord Rich Presence Activity
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border font-mono text-[9px] font-semibold leading-none ${
                      discordRpcStatus.state === 'connected'
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                        : discordRpcStatus.state === 'waiting'
                          ? 'bg-amber-500/15 border-amber-400/45 text-amber-300'
                          : discordRpcStatus.state === 'missing_app_id'
                            ? 'bg-rose-500/15 border-rose-400/45 text-rose-300'
                            : 'bg-white/[0.05] border-white/15 text-slate-400'
                    }`}
                  >
                    {discordRpcStatus.message}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Automatically sets your Discord status to{' '}
                  <span className="text-slate-200 font-medium">Playing The Division 2</span>{' '}
                  with your active session timer while{' '}
                  <span className="font-mono text-slate-300">TheDivision2.exe</span> is running.
                </p>
              </div>
              <TacticalSwitch
                checked={settings.discordRichPresenceEnabled}
                ariaLabel="Discord Rich Presence Activity"
                onChange={(next) =>
                  onUpdateSettings({ discordRichPresenceEnabled: next })
                }
              />
            </div>

            {settings.discordRichPresenceEnabled && (
              <div className="space-y-2 pt-2 border-t border-white/[0.07]">
                {/* Locked Official Discord Application ID */}
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-medium text-slate-400">
                    Discord Application ID
                  </span>
                  <span className="font-mono text-slate-300 select-all">
                    {DEFAULT_DISCORD_CLIENT_ID}
                  </span>
                </div>

                {/* Automatic Local OCR Presence Readout */}
                <div className="pt-2 border-t border-white/[0.07] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-medium text-slate-200">
                      Live Activity (Auto-Detected)
                    </span>
                    <span className="text-[10px] font-mono text-emerald-300 truncate max-w-[200px]">
                      {discordRpcStatus.activity?.trim() ||
                        (settings.discordActivityDetail?.trim()
                          ? `${settings.discordActivityStatus} — ${settings.discordActivityDetail.trim()}`
                          : settings.discordActivityStatus)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9.5px] text-slate-500 leading-snug min-w-0">
                      {presenceScanNote ||
                        'Uses 100% local built-in Windows OCR + real keyboard/mouse idle AFK detection (0 billing, EAC-safe).'}
                    </p>
                    <button
                      type="button"
                      disabled={presenceScanBusy}
                      onClick={() => {
                        setPresenceScanBusy(true);
                        setPresenceScanNote('Scanning…');
                        void scanAndUpdateLivePresence().then((res) => {
                          setPresenceScanBusy(false);
                          setPresenceScanNote(
                            res.ok
                              ? `Updated: ${res.label}`
                              : 'Could not detect — make sure Division 2 is open.'
                          );
                        });
                      }}
                      className="shrink-0 px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[9.5px] font-semibold text-slate-200 disabled:opacity-50"
                    >
                      {presenceScanBusy ? 'Scanning…' : 'Scan Status'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>


          <div className="pt-2.5 border-t border-white/[0.07] space-y-2">
            {/* Ubisoft Connect Name (appears here once saved, locked by default to prevent misclicks) */}
            {ubisoftConnect.trim().length > 0 && (
              <div className="space-y-1 pb-2 border-b border-white/[0.07]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-semibold text-white">
                    Ubisoft Connect Name
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">
                    {ubiLocked ? 'Locked' : 'Editing'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={ubiDraft}
                    disabled={ubiLocked}
                    onChange={(e) => setUbiDraft(e.target.value)}
                    placeholder="In-game Ubisoft Connect handle..."
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded border text-[10.5px] transition-colors ${
                      ubiLocked
                        ? 'bg-white/[0.03] border-white/10 text-slate-400 cursor-not-allowed'
                        : 'bg-black/45 border-[var(--accent-color)]/60 text-white focus:outline-none focus:border-[var(--accent-color)]'
                    }`}
                  />
                  {ubiLocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        setUbiLocked(false);
                        setUbiMsg(null);
                      }}
                      className="px-2.5 py-1.5 rounded bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-[10.5px] font-semibold text-white shrink-0"
                    >
                      Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!ubiDraft.trim()}
                      onClick={() => {
                        void (async () => {
                          const cleaned = ubiDraft.trim();
                          if (!cleaned || !userId) return;
                          setUbiMsg(null);
                          const res = await updateProfileBannerMeta(userId, {
                            ubisoft_connect: cleaned,
                          });
                          if (res.error) {
                            setUbiMsg(res.error);
                          } else {
                            setUbiLocked(true);
                            setUbiMsg('Saved & locked.');
                            onUpdateUbisoftConnect?.(cleaned);
                          }
                        })();
                      }}
                      className="px-2.5 py-1.5 rounded bg-[var(--accent-color)] text-[#0A0D14] text-[10.5px] font-bold hover:brightness-110 disabled:opacity-40 shrink-0"
                    >
                      Save
                    </button>
                  )}
                </div>
                {ubiMsg && <p className="text-[9.5px] text-emerald-300">{ubiMsg}</p>}
              </div>
            )}

            {onSignOut && (
              confirmingSignOut ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingSignOut(false);
                      onSignOut();
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded text-[11px] font-bold bg-rose-500/25 hover:bg-rose-500/35 text-rose-200 border border-rose-400/60 transition-colors"
                  >
                    Confirm Sign Out
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingSignOut(false)}
                    className="py-1.5 px-3 rounded text-[11px] font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border border-white/15 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingSignOut(true)}
                  className="w-full py-1.5 px-2.5 rounded text-[11px] font-semibold bg-rose-500/12 hover:bg-rose-500/22 text-rose-300 border border-rose-500/35 transition-colors"
                >
                  Sign Out of Discord
                </button>
              )
            )}

          </div>
        </div>
      </section>

      {/* Prototype Gear Mode (Persistent Search & Item Detail Setting) */}
      {onTogglePrototypeMode && (
        <section
          className={`rounded-md border p-3 space-y-2 transition-colors ${
            prototypeMode
              ? 'bg-purple-950/30 border-purple-400/55'
              : 'bg-[#13161F] border-white/10'
          }`}
        >
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <h3
                className={`text-xs font-semibold ${
                  prototypeMode ? 'text-purple-200' : 'text-white'
                }`}
              >
                Prototype Gear Mode
              </h3>
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                  prototypeMode
                    ? 'bg-purple-500/25 border-purple-400/60 text-purple-200'
                    : 'bg-white/[0.05] border-white/15 text-slate-400'
                }`}
              >
                {prototypeMode ? 'Prototype Active' : 'Standard Active'}
              </span>
            </div>
            <p className="text-[10.5px] text-slate-300 leading-relaxed">
              Click a mode below to switch eligible items in Search and Item Details between standard Lv.40 caps and{' '}
              <span className="font-semibold text-purple-300">Prototype</span> stats. Stays saved across restarts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5 border-t border-white/[0.08] text-[10px]">
            <button
              type="button"
              onClick={() => {
                if (prototypeMode) onTogglePrototypeMode();
              }}
              aria-pressed={!prototypeMode}
              className={`text-left rounded border px-2.5 py-2 space-y-0.5 transition-all cursor-pointer ${
                !prototypeMode
                  ? 'bg-white/[0.08] border-[var(--accent-color)] ring-1 ring-[var(--accent-color)]/40'
                  : 'bg-black/25 border-white/[0.08] hover:bg-white/[0.05] hover:border-white/25 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-100">
                  Non-Prototype (Standard Lv.40)
                </span>
                {!prototypeMode && (
                  <span className="px-1 py-0.2 rounded bg-[var(--accent-color)]/20 border border-[var(--accent-color)]/50 text-[8.5px] font-mono font-bold text-[var(--accent-color)] uppercase shrink-0">
                    Active
                  </span>
                )}
              </div>
              <div className="text-slate-400 leading-snug">
                Normal drop rolls with standard Lv.40 stat caps and default rarity colors
                (Exotic orange, Gear Set green, Named/High-End gold).
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!prototypeMode) onTogglePrototypeMode();
              }}
              aria-pressed={prototypeMode}
              className={`text-left rounded border px-2.5 py-2 space-y-0.5 transition-all cursor-pointer ${
                prototypeMode
                  ? 'bg-purple-950/50 border-purple-400 ring-1 ring-purple-400/50'
                  : 'bg-purple-950/20 border-purple-400/25 hover:bg-purple-950/35 hover:border-purple-400/50 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-purple-200">
                  Prototype Gear (1.5× Ceiling)
                </span>
                {prototypeMode && (
                  <span className="px-1 py-0.2 rounded bg-purple-500/30 border border-purple-400/60 text-[8.5px] font-mono font-bold text-purple-200 uppercase shrink-0">
                    Active
                  </span>
                )}
              </div>
              <div className="text-purple-100/80 leading-snug">
                Higher Prototype ceiling rolls (up to 1.5× max cap). Every affected item
                turns <span className="font-semibold text-purple-200">Prototype Purple</span>{' '}
                and shows both Prototype &amp; Standard max rolls.
              </div>
            </button>
          </div>
        </section>
      )}

      {/* 2. Themes & Display (Faction/Hunter/Rogue Themes, Custom Theme, Opacity, UI Zoom, Window Size Presets) */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <Palette className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>Customization &amp; Display</span>
        </div>

        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3.5">
          {/* Calendar-Aware Seasonal / Holiday Overlay Toggle ("Festive?") */}
          {(() => {
            const holidayOverride: HolidayThemeOverride =
              settings.holidayThemeOverride ?? 'auto';
            const calendarHoliday = detectCalendarHolidayTheme();
            const upcomingHoliday = getNearestUpcomingHolidayTheme();
            const activeHoliday = resolveEffectiveHolidayTheme({
              festiveTheme: settings.festiveTheme,
              override: holidayOverride,
            });
            const displayHoliday = activeHoliday ?? calendarHoliday ?? upcomingHoliday;
            const isSeasonalOn = Boolean(activeHoliday);
            const subLabel =
              holidayOverride !== 'auto' && activeHoliday
                ? `Preview: ${activeHoliday.shortName}`
                : activeHoliday
                  ? `Active: ${activeHoliday.shortName}`
                  : calendarHoliday
                    ? `Active Window: ${calendarHoliday.shortName}`
                    : `Next: ${upcomingHoliday.shortName} (Off-Season)`;

            return (
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-white flex items-center gap-1.5">
                    <Snowflake
                      className="w-3.5 h-3.5 shrink-0"
                      style={{
                        color: isSeasonalOn ? displayHoliday.colors.accent : '#7dd3fc',
                      }}
                      aria-hidden="true"
                    />
                    <span>Seasonal Holiday Overlay</span>
                  </div>
                  <div className="text-[10px] text-slate-400 leading-snug truncate">
                    {subLabel} · {displayHoliday.effectSummary}
                  </div>
                </div>

                <button
                  type="button"
                  aria-pressed={isSeasonalOn}
                  onClick={() => {
                    if (isSeasonalOn) {
                      onUpdateSettings({
                        festiveTheme: false,
                        holidayThemeOverride: 'auto',
                      });
                    } else {
                      onUpdateSettings({
                        festiveTheme: true,
                        holidayThemeOverride: 'auto',
                      });
                    }
                  }}
                  style={
                    isSeasonalOn
                      ? {
                          backgroundImage: `linear-gradient(100deg, ${displayHoliday.colors.primary}, ${displayHoliday.colors.secondary}, ${displayHoliday.colors.accent})`,
                          borderColor: displayHoliday.colors.accent,
                          boxShadow: `0 0 12px ${displayHoliday.colors.primary}55`,
                        }
                      : undefined
                  }
                  className={`px-3 py-1.5 rounded text-[11px] font-bold flex items-center gap-1.5 border transition-all shrink-0 cursor-pointer ${
                    isSeasonalOn
                      ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]'
                      : 'bg-[#101522] border-white/15 text-slate-200 hover:text-white hover:border-white/35'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Festive?</span>
                </button>
              </div>
            );
          })()}

          {/* Overlay Screen Position — Right at the TOP above Themes */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-200">
                Overlay Position
              </span>
              <span className="text-[9.5px] text-slate-500">
                Flush edge dock
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { label: 'Left Dock', val: 'top-left' },
                  { label: 'Right Dock', val: 'top-right' },
                ] as Array<{ label: string; val: OverlayAnchor }>
              ).map((opt) => {
                const active = overlayAnchor === opt.val;
                return (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setOverlayAnchor(opt.val);
                      saveOverlayAnchor(opt.val);
                      void invoke('snap_overlay_to_anchor', {
                        anchor: opt.val,
                        widthOverride: dockWidth,
                      }).catch((err) => {
                        console.error('snap_overlay_to_anchor failed:', err);
                      });
                    }}
                    className={`px-2 py-1.5 rounded border text-[10.5px] font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--accent-color)] text-[#0D0F14] border-[var(--accent-color)]'
                        : 'bg-black/30 text-slate-300 border-white/10 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Division 2 Faction, Hunter & Rogue Agent Themes + Custom Theme */}
          {(() => {
            const activeHoliday = resolveEffectiveHolidayTheme({
              festiveTheme: settings.festiveTheme,
              override: settings.holidayThemeOverride ?? 'auto',
            });
            return (
          <div className="space-y-2 pt-2 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-300">Faction &amp; Agent Theme</span>
              <span className="font-mono text-[10px] text-[var(--accent-color)]">
                {activeHoliday
                  ? `${activeHoliday.shortName} ${activeHoliday.colors.primary}`
                  : settings.themeAccent === 'custom'
                    ? `Custom ${resolvedCustomHex}`
                    : FACTION_THEME_PRESETS.find((t) => t.id === settings.themeAccent)
                        ?.hex ?? '#FF6B00'}
              </span>
            </div>
            {/* Classic Default Theme (exact original look before theme upgrades) */}
            <button
              type="button"
              onClick={() => {
                setClassicDefaultTheme(true);
                setClassicMode(true);
                setCustomThemeOpen(false);
                window.dispatchEvent(new Event('lootwatch-ui-custom-changed'));
                onUpdateSettings({
                  themeAccent: 'shd-orange',
                  festiveTheme: false,
                  holidayThemeOverride: 'auto',
                });
              }}
              className={`w-full px-2.5 py-1.5 rounded text-[10.5px] font-semibold flex items-center justify-between gap-2 border transition-colors ${
                !activeHoliday && classicMode
                  ? 'bg-[#0D0F14] border-[#FF6B00] text-white'
                  : 'bg-black/25 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-xs shrink-0 border border-white/20 bg-[#0D0F14] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />
                </span>
                <span>Default (Classic Clean)</span>
              </span>
              <span className="font-mono text-[9.5px] text-slate-400">No effects</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              {FACTION_THEME_PRESETS.map((theme) => {
                const active = !activeHoliday && !classicMode && settings.themeAccent === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setClassicDefaultTheme(false);
                      setClassicMode(false);
                      setCustomThemeOpen(false);
                      window.dispatchEvent(new Event('lootwatch-ui-custom-changed'));
                      onUpdateSettings({
                        themeAccent: theme.id,
                        festiveTheme: false,
                        holidayThemeOverride: 'auto',
                      });
                    }}
                    className={`px-2 py-1.5 rounded text-[10.5px] font-medium flex items-center gap-2 border transition-colors text-left ${
                      active
                        ? 'bg-white/[0.08] border-[var(--accent-color)] text-white font-semibold'
                        : 'bg-black/25 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-xs shrink-0 border border-white/20"
                      style={{
                        background: `linear-gradient(135deg, ${theme.hex} 0%, ${theme.secondaryHex} 55%, ${theme.baseHex} 100%)`,
                      }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Theme Button + Moon/Sun Toggle on Bottom-Right */}
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setClassicDefaultTheme(false);
                    setClassicMode(false);
                    const nextOpen = !customThemeOpen || settings.themeAccent !== 'custom';
                    setCustomThemeOpen(nextOpen);
                    window.dispatchEvent(new Event('lootwatch-ui-custom-changed'));
                    onUpdateSettings({
                      themeAccent: 'custom',
                      customThemeColor: resolvedCustomHex,
                      festiveTheme: false,
                      holidayThemeOverride: 'auto',
                    });
                  }}
                  aria-expanded={customThemeOpen}
                  className={`flex-1 min-w-0 px-2.5 py-1.5 rounded text-[11px] font-semibold flex items-center justify-between gap-2 border transition-colors ${
                    !activeHoliday && settings.themeAccent === 'custom'
                      ? 'bg-[var(--accent-color)]/16 border-[var(--accent-color)] text-white'
                      : 'bg-black/30 border-white/12 text-slate-200 hover:text-white hover:border-white/25'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-xs shrink-0 border border-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${resolvedCustomHex} 0%, ${customBaseColor} 100%)`,
                      }}
                    />
                    <span>Custom Theme</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-300 shrink-0">
                    {settings.themeAccent === 'custom' ? resolvedCustomHex : 'Customize'}
                  </span>
                </button>

                {/* Sleek Moon / Sun Appearance Toggle (bottom-right of Theme selections) */}
                <button
                  type="button"
                  title={
                    settings.colorMode === 'light'
                      ? 'Switch to Dark Mode'
                      : 'Switch to Light Mode'
                  }
                  aria-label="Toggle Dark or Light Mode"
                  onClick={() =>
                    onUpdateSettings({
                      colorMode: settings.colorMode === 'light' ? 'dark' : 'light',
                    })
                  }
                  className="h-[34px] px-2 rounded border border-white/15 bg-black/30 hover:bg-white/[0.08] flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Moon
                    className={`w-3.5 h-3.5 transition-colors ${
                      (settings.colorMode ?? 'dark') === 'dark'
                        ? 'text-[var(--accent-color)]'
                        : 'text-slate-500'
                    }`}
                  />
                  <Sun
                    className={`w-3.5 h-3.5 transition-colors ${
                      settings.colorMode === 'light'
                        ? 'text-amber-300'
                        : 'text-slate-500'
                    }`}
                  />
                </button>
              </div>

              {customThemeOpen && (
                <div className="p-2.5 rounded bg-black/40 border border-white/12 space-y-2.5">
                  {/* Accent Color + Base Gradient Color Pickers */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">
                        Accent Color
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={resolvedCustomHex}
                          onChange={(e) => handleSelectCustomHex(e.target.value)}
                          aria-label="Pick Custom HUD Accent Color"
                          className="w-7 h-7 rounded border border-white/20 bg-transparent cursor-pointer p-0 shrink-0"
                        />
                        <input
                          type="text"
                          value={customHexInput}
                          maxLength={7}
                          spellCheck={false}
                          onChange={(e) => handleSelectCustomHex(e.target.value)}
                          onBlur={() => setCustomHexInput(resolvedCustomHex)}
                          placeholder="#FF6B00"
                          className="w-full min-w-0 px-2 py-1 rounded bg-[#0C0E14] border border-white/15 font-mono text-[10.5px] text-white uppercase focus:outline-none focus:border-[var(--accent-color)]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">
                        Base Gradient
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={customBaseColor}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setCustomBaseColor(val);
                            saveCustomBaseColor(val);
                          }}
                          aria-label="Pick Custom HUD Base Color"
                          className="w-7 h-7 rounded border border-white/20 bg-transparent cursor-pointer p-0 shrink-0"
                        />
                        <input
                          type="text"
                          value={customBaseColor}
                          maxLength={7}
                          spellCheck={false}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setCustomBaseColor(val);
                            if (/^#[0-9A-F]{6}$/.test(val)) {
                              saveCustomBaseColor(val);
                            }
                          }}
                          placeholder="#0D0F14"
                          className="w-full min-w-0 px-2 py-1 rounded bg-[#0C0E14] border border-white/15 font-mono text-[10.5px] text-white uppercase focus:outline-none focus:border-[var(--accent-color)]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Save Named Custom Theme */}
                  <div className="flex items-center gap-1.5 pt-1 border-t border-white/[0.08]">
                    <input
                      type="text"
                      value={themeNameDraft}
                      maxLength={28}
                      onChange={(e) => setThemeNameDraft(e.target.value)}
                      placeholder="Theme name (e.g. Midnight Blue)"
                      className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0C0E14] border border-white/15 text-[10.5px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = saveNamedCustomTheme(
                          themeNameDraft || `Theme ${savedThemes.length + 1}`,
                          resolvedCustomHex,
                          customBaseColor
                        );
                        setSavedThemes(next);
                        setThemeNameDraft('');
                      }}
                      className="px-2.5 py-1 rounded bg-[var(--accent-color)] text-[#0D0F14] text-[10px] font-bold hover:brightness-110 shrink-0"
                    >
                      Save
                    </button>
                  </div>

                  {/* Saved Custom Themes Pullout List (hover X + delete confirm) */}
                  {savedThemes.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-white/[0.08]">
                      <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">
                        Saved Custom Themes
                      </div>
                      <div className="space-y-1 max-h-36 overflow-y-auto hud-scroll">
                        {savedThemes.map((t) => {
                          const isConfirming = confirmDeleteThemeId === t.id;
                          return (
                            <div
                              key={t.id}
                              className="group flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#0C0E14]/90 border border-white/10 hover:border-white/25 transition-colors"
                            >
                              {isConfirming ? (
                                <div className="flex items-center justify-between w-full gap-1.5 text-[10px]">
                                  <span className="text-rose-300 truncate">
                                    Delete &ldquo;{t.name}&rdquo;?
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSavedThemes(deleteSavedCustomTheme(t.id));
                                        setConfirmDeleteThemeId(null);
                                      }}
                                      className="px-1.5 py-0.5 rounded bg-rose-500/80 hover:bg-rose-500 text-white font-bold text-[9.5px]"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteThemeId(null)}
                                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[9.5px]"
                                    >
                                      No
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCustomHexInput(t.accent);
                                      setCustomBaseColor(t.base);
                                      saveCustomBaseColor(t.base);
                                      onUpdateSettings({
                                        themeAccent: 'custom',
                                        customThemeColor: t.accent,
                                        festiveTheme: false,
                                        holidayThemeOverride: 'auto',
                                      });
                                    }}
                                    className="flex items-center gap-2 min-w-0 flex-1 text-left"
                                  >
                                    <span
                                      className="w-3.5 h-3.5 rounded-xs shrink-0 border border-white/25"
                                      style={{
                                        background: `linear-gradient(135deg, ${t.accent} 0%, ${t.base} 100%)`,
                                      }}
                                    />
                                    <span className="text-[10.5px] font-medium text-slate-200 group-hover:text-white truncate">
                                      {t.name}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    title={`Delete ${t.name}`}
                                    aria-label={`Delete ${t.name}`}
                                    onClick={() => setConfirmDeleteThemeId(t.id)}
                                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-all shrink-0"
                                  >
                                    <X className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
            );
          })()}

          {/* All 3 Sliders Side-by-Side (Opacity | UI Scale | Width) */}
          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-white/[0.07]">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-300 font-medium truncate">Opacity</span>
                <span className="font-mono tabular-nums text-[var(--accent-color)]">
                  {Math.round(settings.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={1}
                value={Math.round(settings.opacity * 100)}
                onChange={(e) =>
                  onUpdateSettings({ opacity: Number(e.target.value) / 100 })
                }
                aria-label="Overlay Opacity"
                className="shd-slider w-full"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-300 font-medium truncate">UI Scale</span>
                <span className="font-mono tabular-nums text-[var(--accent-color)]">
                  {uiScaleDraft}%
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={125}
                step={5}
                value={uiScaleDraft}
                onChange={(e) => setUiScaleDraft(Number(e.target.value))}
                onPointerUp={() =>
                  onUpdateSettings({ uiScale: uiScaleDraft / 100 })
                }
                onMouseUp={() =>
                  onUpdateSettings({ uiScale: uiScaleDraft / 100 })
                }
                onKeyUp={() =>
                  onUpdateSettings({ uiScale: uiScaleDraft / 100 })
                }
                onBlur={() =>
                  onUpdateSettings({ uiScale: uiScaleDraft / 100 })
                }
                aria-label="UI Zoom Scale"
                className="shd-slider w-full"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-300 font-medium truncate">Width</span>
                <span className="font-mono tabular-nums text-[var(--accent-color)]">
                  {dockWidthDraft}px
                </span>
              </div>
              <input
                type="range"
                min={580}
                max={820}
                step={10}
                value={dockWidthDraft}
                onChange={(e) => setDockWidthDraft(Number(e.target.value))}
                onPointerUp={() => {
                  setDockWidth(dockWidthDraft);
                  saveDockWidth(dockWidthDraft);
                  void invoke('snap_overlay_to_anchor', {
                    anchor: overlayAnchor,
                    widthOverride: dockWidthDraft,
                  }).catch(() => {});
                }}
                onMouseUp={() => {
                  setDockWidth(dockWidthDraft);
                  saveDockWidth(dockWidthDraft);
                  void invoke('snap_overlay_to_anchor', {
                    anchor: overlayAnchor,
                    widthOverride: dockWidthDraft,
                  }).catch(() => {});
                }}
                onKeyUp={() => {
                  setDockWidth(dockWidthDraft);
                  saveDockWidth(dockWidthDraft);
                  void invoke('snap_overlay_to_anchor', {
                    anchor: overlayAnchor,
                    widthOverride: dockWidthDraft,
                  }).catch(() => {});
                }}
                aria-label="Overlay Width"
                className="shd-slider w-full"
              />
            </div>
          </div>

          {/* Reduce Animations */}
          <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-medium text-slate-200">
                  Reduce Animations (Max FPS)
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Minimizes transitions, pauses particle pulses, and switches the bottom ticker to static.
                </p>
              </div>
              <TacticalSwitch
                checked={Boolean(settings.reduceAnimations || settings.staticTimerBar)}
                ariaLabel="Reduce Animations (Max FPS)"
                onChange={(next) =>
                  onUpdateSettings({ reduceAnimations: next, staticTimerBar: next })
                }
              />
            </div>

            {/* Notification Size */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-semibold text-slate-200">
                  Notification Size
                </div>
                <p className="text-[10px] text-slate-400">
                  Resize all in-game banners and toast alerts.
                </p>
              </div>
              <div className="inline-flex rounded border border-white/10 bg-black/30 p-0.5 shrink-0">
                {(
                  [
                    { label: '85%', val: 0.85 },
                    { label: '100%', val: 1 },
                    { label: '115%', val: 1.15 },
                  ] as Array<{ label: string; val: ToastScale }>
                ).map((opt) => {
                  const active = toastScaleState === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => {
                        setToastScaleState(opt.val);
                        saveToastScale(opt.val);
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent-color)] text-[#0D0F14]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>


            {/* Reset Ticker Mode */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-semibold text-slate-200">
                  Bottom Reset Ticker
                </div>
                <p className="text-[10px] text-slate-400">
                  Scrolling marquee, static bar, or hidden.
                </p>
              </div>
              <div className="inline-flex rounded border border-white/10 bg-black/30 p-0.5 shrink-0">
                {(
                  [
                    { label: 'Scroll', val: 'scroll' },
                    { label: 'Static', val: 'static' },
                    { label: 'Hide', val: 'hidden' },
                  ] as Array<{ label: string; val: TickerMode }>
                ).map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setTickerMode(opt.val);
                      saveTickerMode(opt.val);
                    }}
                    className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                      tickerMode === opt.val
                        ? 'bg-[var(--accent-color)] text-[#0D0F14]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Configurable AFK Timer */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-semibold text-slate-200">
                  Auto-AFK Timer
                </div>
                <p className="text-[10px] text-slate-400">
                  Idle keyboard/mouse time before Discord shows AFK.
                </p>
              </div>
              <div className="inline-flex rounded border border-white/10 bg-black/30 p-0.5 shrink-0">
                {([0, 3, 5, 10] as AfkMinutes[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setAfkMinutes(m);
                      saveAfkMinutes(m);
                    }}
                    className={`px-2 py-1 rounded text-[10px] font-semibold tabular-nums transition-colors ${
                      afkMinutes === m
                        ? 'bg-[var(--accent-color)] text-[#0D0F14]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {m === 0 ? 'Off' : `${m}m`}
                  </button>
                ))}
              </div>
            </div>

            {/* One-Click Reset Visuals */}
            <div className="pt-2 border-t border-white/[0.06] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  resetAllVisualDefaults();
                  setOverlayAnchor('top-left');
                  setDockWidth(670);
                  setDockWidthDraft(670);
                  setUiScaleDraft(100);
                  setToastScaleState(1);
                  setToastCorner('top-right');
                  setTickerMode('scroll');
                  setCustomBaseColor('#0D0F14');
                  saveCustomBaseColor('#0D0F14');
                  onUpdateSettings({ opacity: 1, uiScale: 1 });
                  void invoke('snap_overlay_to_anchor', {
                    anchor: 'top-left',
                    widthOverride: 670,
                  }).catch(() => {});
                }}
                className="px-2.5 py-1 rounded border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-200 flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset Visuals</span>
              </button>
            </div>

        </div>
      </section>

      {/* 3. Force Refresh */}
      <section>
        <button
          type="button"
          onClick={onForceRefresh}
          disabled={isRefreshing}
          className="w-full py-2.5 px-3 rounded text-xs font-semibold bg-[var(--accent-color)] text-[#0F1117] hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
          />
          <span>
            {isRefreshing
              ? 'Refreshing ProtoTrack, DivGaming & Supabase...'
              : 'Force Refresh All Live Feeds'}
          </span>
        </button>
      </section>

      {/* 4. Setup Wizard & Changelog */}
      <section className="space-y-1.5">
        <button
          type="button"
          onClick={onOpenSetupWizard}
          className="w-full py-2 px-3 rounded text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10 flex items-center justify-center gap-2 transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>Run First-Time Setup Wizard</span>
        </button>

        <button
          type="button"
          onClick={onOpenChangelog}
          className="w-full py-2 px-3 rounded text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10 flex items-center justify-center gap-2 transition-colors"
        >
          <ScrollText className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>View Changelog ({formatVersionTag(updateState.currentVersion)})</span>
        </button>
      </section>

      {/* Hidden by Default: Advanced & Developer Tools revealed only via discreet footer button */}
      {showDiagnosticsDev && (
        <div className="space-y-3.5 pt-2 border-t border-white/10">
          {/* Advanced */}
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sliders className="w-3.5 h-3.5 text-[var(--accent-color)]" />
              <span>Advanced</span>
            </div>

            <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-2.5 text-[11px]">
              {/* Watcher Health Dot + One-Click Restart */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      watcherActive
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]'
                        : watcherActive === false
                          ? 'bg-amber-400'
                          : 'bg-slate-500'
                    }`}
                  />
                  <span className="text-slate-200 font-medium truncate">
                    {watcherActive
                      ? 'Game Watcher Active'
                      : watcherActive === false
                        ? 'Game Watcher Stopped'
                        : 'Game Watcher Status'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={watcherBusy}
                  onClick={() => {
                    setWatcherBusy(true);
                    void invoke<boolean>('restart_watcher')
                      .then((ok) => setWatcherActive(ok))
                      .catch(() => {})
                      .finally(() => setWatcherBusy(false));
                  }}
                  className="px-2 py-0.5 rounded border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[10px] font-semibold text-slate-200 disabled:opacity-50 shrink-0"
                >
                  {watcherBusy ? 'Checking…' : watcherActive ? 'Recheck' : 'Start Watcher'}
                </button>
              </div>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-200">
                  Auto-refresh feeds at 00:00:00 UTC reset
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoRefreshOnReset}
                  onChange={(e) =>
                    onUpdateSettings({ autoRefreshOnReset: e.target.checked })
                  }
                  className="accent-[var(--accent-color)]"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-200">
                  Pin wishlist during Click-Through Lock
                </span>
                <input
                  type="checkbox"
                  checked={settings.showLockedGameplayStrip}
                  onChange={(e) =>
                    onUpdateSettings({ showLockedGameplayStrip: e.target.checked })
                  }
                  className="accent-[var(--accent-color)]"
                />
              </label>

              {/* Moved out of Customization: Live Sync Diagnostics */}
              <div className="pt-2.5 border-t border-white/[0.08] space-y-1.5">
                <div className="text-[10.5px] font-semibold text-slate-300">
                  Live Sync Diagnostics
                </div>
                {(
                  [
                    { title: 'ProtoTrack.gg', st: syncStatuses.prototrack },
                    { title: 'DivGaming', st: syncStatuses.divgaming },
                    { title: 'Supabase Realtime', st: syncStatuses.supabase },
                  ] as const
                ).map(({ title, st }) => (
                  <div
                    key={title}
                    className="p-2 rounded bg-black/35 border border-white/[0.07] space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-white">{title}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          st.live ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      {st.detail}
                    </p>
                    {st.sourceUrl && (
                      <div className="font-mono text-[9.5px] text-slate-500 truncate">
                        Source: {st.sourceUrl}
                      </div>
                    )}
                    {st.rawSnippet && (
                      <details className="pt-1">
                        <summary className="cursor-pointer text-[9.5px] font-mono text-indigo-300 hover:text-indigo-200 select-none">
                          Inspect Raw Live HTML / Payload Snippet
                        </summary>
                        <pre className="mt-1 p-2 rounded bg-[#080A0F] border border-white/10 text-[9px] font-mono text-slate-300 overflow-x-auto max-h-40 whitespace-pre-wrap break-all">
                          {st.rawSnippet}
                        </pre>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Developer (Strictly locked behind Discord app_admins authorization) */}
          {adminStatus.isAdmin && (
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Code2 className="w-3.5 h-3.5 text-[var(--accent-color)]" />
              <span>Developer</span>
            </div>

            <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3">
              {/* Single Unified Developer Mode Toggle (Live Editing + WIP Features) */}
              <div className="space-y-2.5 pb-3 border-b border-white/[0.08]">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div
                      className="relative inline-flex items-center gap-1.5"
                      onMouseEnter={() => setShowDevCapabilities(true)}
                      onMouseLeave={() => setShowDevCapabilities(false)}
                    >
                      <span
                        tabIndex={0}
                        onFocus={() => setShowDevCapabilities(true)}
                        onBlur={() => setShowDevCapabilities(false)}
                        className="text-[11px] font-bold text-white cursor-help border-b border-dotted border-white/40 hover:border-[var(--accent-color)] hover:text-[var(--accent-color)] transition-colors"
                      >
                        Developer Mode
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[8.5px] font-mono font-bold uppercase border ${
                          devModeEnabled
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : 'bg-white/[0.05] border-white/15 text-slate-400'
                        }`}
                      >
                        {devModeEnabled ? 'ON' : 'OFF'}
                      </span>

                      {showDevCapabilities && (
                        <div
                          role="tooltip"
                          className="absolute left-0 top-full mt-1.5 z-50 w-[290px] rounded-md border border-white/20 bg-[#0B0E16] p-2.5 shadow-2xl space-y-1.5 text-[10px] leading-snug"
                        >
                          <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#FF6B00]">
                            Unlocked while Developer Mode is ON
                          </div>
                          <ul className="space-y-1 text-slate-200 list-disc pl-3.5">
                            <li>
                              <strong className="text-white">Map Pin Drag &amp; Edit:</strong> Rearrange map markers live &amp; edit marker details.
                            </li>
                            <li>
                              <strong className="text-white">Items &amp; Walkthroughs Editor:</strong> Show Edit buttons on catalog items, builds &amp; guide steps.
                            </li>
                            <li>
                              <strong className="text-white">Targeted Loot Calibrator:</strong> Open the enlarged drag-and-drop window to set fixed zone icon spots.
                            </li>
                            <li>
                              <strong className="text-white">Unfinished / WIP Features:</strong> Preview new tools hidden from regular users until ready for release.
                            </li>
                            <li>
                              <strong className="text-white">Theme &amp; Feed Debuggers:</strong> Force seasonal themes, inspect raw payloads &amp; reset local caches.
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Master switch for live editing, manual rearranging, and unfinished work-in-progress features. Hover <strong className="text-slate-300">Developer Mode</strong> for the full list of abilities.
                    </p>
                  </div>
                  <TacticalSwitch
                    checked={devModeEnabled}
                    ariaLabel="Toggle Developer Mode"
                    onChange={(next) => {
                      setDevModeEnabled(next);
                      setTargetedLootDevMode(next);
                      onUpdateSettings({
                        mapPinDragEditorEnabled: next,
                        ...(!next ? { holidayThemeOverride: 'auto' } : {}),
                      });
                      setDevCalibrateMsg(null);
                    }}
                  />
                </div>

                {devModeEnabled && (
                  <div className="p-2.5 rounded bg-black/35 border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Developer Tools &amp; WIP Controls
                      </span>
                      <span className="text-[9px] font-mono text-emerald-300">
                        Admin Verified
                      </span>
                    </div>

                    {/* Targeted Loot Map Spot Calibrator */}
                    <div className="space-y-1.5 pb-2 border-b border-white/[0.07]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-white">
                          Drag-and-Drop Loot Map Spots
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          {Object.keys(loadCustomZoneSpots(devMapFocus)).length} saved
                        </span>
                      </div>
                      <p className="text-[9.5px] text-slate-400 leading-snug">
                        Captures your Mega Map (<span className="font-mono text-white">R</span>) and opens an enlarged window to drag zone pins onto their icons once.
                      </p>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={devMapFocus}
                          onChange={(e) => {
                            setDevMapFocus(e.target.value as UploadMapFocus);
                            setDevCalibrateMsg(null);
                          }}
                          aria-label="Map to calibrate"
                          className="flex-1 px-2 py-1 rounded bg-[#0A0D14] border border-white/15 text-[10.5px] text-white focus:outline-none focus:border-[#FF6B00]"
                        >
                          <option value="dc" className="bg-[#0A0D14]">Washington D.C. (+DZ)</option>
                          <option value="central_park" className="bg-[#0A0D14]">Central Park</option>
                          <option value="nyc" className="bg-[#0A0D14]">New York City</option>
                          <option value="brooklyn" className="bg-[#0A0D14]">Brooklyn</option>
                        </select>
                        <button
                          type="button"
                          disabled={devCalibrating}
                          onClick={() => {
                            void (async () => {
                              setDevCalibrating(true);
                              setDevCalibrateMsg(null);
                              try {
                                const rawBmp = await invoke<string>('capture_game_screenshot');
                                const jpeg = await bmpDataUrlToJpeg(rawBmp);
                                localStorage.setItem(
                                  CALIBRATOR_PAYLOAD_KEY,
                                  JSON.stringify({
                                    mapFocus: devMapFocus,
                                    screenshot: jpeg,
                                    spots: loadCustomZoneSpots(devMapFocus),
                                  })
                                );
                                await invoke('open_loot_calibrator_window');
                                setDevCalibrateMsg('Opened enlarged calibrator window.');
                              } catch (err) {
                                setDevCalibrateMsg(
                                  err instanceof Error
                                    ? err.message
                                    : String(err || 'Could not open calibrator window.')
                                );
                              } finally {
                                setDevCalibrating(false);
                              }
                            })();
                          }}
                          className="px-2.5 py-1 rounded bg-[#FF6B00] text-[#0A0D14] text-[10.5px] font-bold hover:brightness-110 disabled:opacity-50 shrink-0"
                        >
                          {devCalibrating ? 'Opening…' : 'Open Calibrator'}
                        </button>
                      </div>
                      {devCalibrateMsg && (
                        <p className="text-[9.5px] text-amber-300 leading-snug">{devCalibrateMsg}</p>
                      )}
                    </div>

                    {/* Profile Tags Manager (DEV / TESTER) */}
                    <AdminProfileTagsPanel />

                    {/* Live Toast & Notification Previews */}
                    <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[10px] font-semibold text-white">
                          Toast &amp; Notification Previews
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewDelay3s((v) => !v)}
                          className={`px-2 py-0.5 rounded border text-[9px] font-semibold transition-colors ${
                            previewDelay3s
                              ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-[var(--accent-color)]'
                              : 'bg-white/[0.04] border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          {previewDelay3s ? '3s Delay: ON' : '3s Delay: OFF'}
                        </button>
                      </div>
                      <p className="text-[9.5px] text-slate-400 leading-snug">
                        {previewDelay3s
                          ? 'Click any button, then close the overlay (F9) — the real native window fires in 3s.'
                          : 'Trigger the real native overlay toasts in real time to inspect layout & animations.'}
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const run = () => {
                              void invoke('show_reshade_banner').catch(() => {
                                setPreviewBootToast(true);
                                window.setTimeout(() => setPreviewBootToast(false), 6200);
                              });
                            };
                            if (previewDelay3s) {
                              setDevCalibrateMsg('Online Banner firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          Online Banner
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const run = () => setPreviewArcadeToast(true);
                            if (previewDelay3s) {
                              setDevCalibrateMsg('Arcade Invite firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          Arcade Invite Toast
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const run = () => {
                              try {
                                localStorage.setItem(
                                  'lootwatch_squad_toast_payload_v1',
                                  JSON.stringify({
                                    eventId: `preview-online-${Date.now()}`,
                                    friendName: 'Supokux',
                                    sessions: 0,
                                    minutes: 0,
                                    streakDays: 0,
                                    mode: 'online',
                                    statusText: 'In The Division 2',
                                  })
                                );
                              } catch {
                                // ignore
                              }
                              void invoke('show_squad_linkup_toast').catch((err) =>
                                setDevCalibrateMsg(String(err || 'Could not show online toast.'))
                              );
                            };
                            if (previewDelay3s) {
                              setDevCalibrateMsg('Friend Online Toast firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          Friend Online Toast
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextIdx =
                              previewSquadTierIdx === null ? 0 : (previewSquadTierIdx + 1) % 5;
                            setPreviewSquadTierIdx(nextIdx);
                            const run = () => {
                              try {
                                localStorage.setItem(
                                  'lootwatch_squad_toast_payload_v1',
                                  JSON.stringify({
                                    eventId: `preview-squad-${Date.now()}`,
                                    friendName: 'Supokux',
                                    sessions: [1, 4, 9, 18, 35][nextIdx],
                                    minutes: [25, 110, 340, 850, 1920][nextIdx],
                                    streakDays: [1, 4, 9, 18, 35][nextIdx],
                                    mode: 'squad',
                                  })
                                );
                              } catch {
                                // ignore
                              }
                              void invoke('show_squad_linkup_toast').catch((err) =>
                                setDevCalibrateMsg(String(err || 'Could not show squad toast.'))
                              );
                            };
                            if (previewDelay3s) {
                              setDevCalibrateMsg('Joined Squad Toast firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          Joined Squad (5 Sizes)
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const run = () => {
                              try {
                                localStorage.setItem(
                                  'lootwatch_squad_toast_payload_v1',
                                  JSON.stringify({
                                    eventId: `preview-reset-${Date.now()}`,
                                    friendName: 'Daily Reset in 10m',
                                    sessions: 0,
                                    minutes: 0,
                                    streakDays: 0,
                                    mode: 'reset',
                                    statusText: 'Projects, bounties & loot rotating',
                                  })
                                );
                              } catch {
                                // ignore
                              }
                              void invoke('show_squad_linkup_toast').catch((err) =>
                                setDevCalibrateMsg(String(err || 'Could not show reset toast.'))
                              );
                            };
                            if (previewDelay3s) {
                              setDevCalibrateMsg('10m Reset Warning firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          10m Reset Warning
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const run = () => {
                              try {
                                localStorage.setItem(
                                  'lootwatch_aar_payload_v1',
                                  JSON.stringify({
                                    totalMinutes: 102,
                                    closingLine: 'Logged for today.',
                                    entries: [
                                      { mode: 'Guardians Hunt', minutes: 48 },
                                      { mode: 'Control Point', minutes: 32 },
                                      { mode: 'Bounty', minutes: 22 },
                                    ],
                                  })
                                );
                              } catch {
                                // ignore
                              }
                              void invoke('show_after_action_report').catch((err) =>
                                setDevCalibrateMsg(String(err || 'Could not show After Action Report.'))
                              );
                            };
                            if (previewDelay3s) {
                              setDevCalibrateMsg('After Action Report firing in 3s…');
                              window.setTimeout(run, 3000);
                            } else {
                              run();
                            }
                          }}
                          className="px-2 py-1.5 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-semibold text-slate-100"
                        >
                          After Action Report
                        </button>
                      </div>
                      {false && (
                        <SquadLinkupToast friendName="Supokux" sessions={0} minutes={0} />
                      )}
                      {previewBootToast &&
                        createPortal(
                          <div className="fixed top-4 left-4 z-[99999] pointer-events-none">
                            <BootStatusToastWindow
                              version={updateState.currentVersion}
                              toggleHotkey={settings.toggleHotkey}
                            />
                          </div>,
                          document.body
                        )}
                      {previewArcadeToast &&
                        createPortal(
                          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[99999]">
                            <ArcadeInviteToastWindow
                              invite={{
                                inviteId: 'preview-invite',
                                roomId: 'preview-room',
                                gameType: 'battleship',
                                fromUserId: 'preview-user',
                                fromDisplayName: 'Supokux',
                                toUserId: 'preview-self',
                                toDisplayName: 'Agent',
                                createdAt: new Date().toISOString(),
                              }}
                              onAccept={() => setPreviewArcadeToast(false)}
                              onDecline={() => setPreviewArcadeToast(false)}
                            />
                          </div>,
                          document.body
                        )}
                    </div>
                  </div>
                )}
              </div>

              {devModeEnabled && (
                <>
              {/* Seasonal Theme Debugger (Force Preview) */}
              <div className="space-y-2 pb-3 border-b border-white/[0.08]">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[10.5px] font-semibold text-white">
                    Seasonal Theme Debugger (Force Preview)
                  </div>
                  <span className="font-mono text-[9.5px] text-[var(--accent-color)]">
                    {(settings.holidayThemeOverride ?? 'auto') === 'auto'
                      ? 'Auto Date'
                      : `Forced: ${settings.holidayThemeOverride}`}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Preview any holiday or Division 2 anniversary theme immediately—colors, particles, edge lights, and top-right greetings.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        holidayThemeOverride: 'auto',
                        festiveTheme: Boolean(detectCalendarHolidayTheme()),
                      })
                    }
                    className={`px-2 py-1.5 rounded text-[10px] font-semibold border transition-colors text-left ${
                      (settings.holidayThemeOverride ?? 'auto') === 'auto'
                        ? 'bg-[var(--accent-color)]/18 border-[var(--accent-color)] text-white'
                        : 'bg-black/30 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <div className="leading-tight">Auto (System Date)</div>
                    <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                      {detectCalendarHolidayTheme()?.shortName ?? 'Off-Season'}
                    </div>
                  </button>
                  {HOLIDAY_THEMES.map((holiday) => {
                    const isForced = settings.holidayThemeOverride === holiday.id;
                    return (
                      <button
                        key={holiday.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            holidayThemeOverride: holiday.id,
                            festiveTheme: true,
                          })
                        }
                        className={`px-2 py-1.5 rounded text-[10px] font-medium border transition-colors text-left flex items-start gap-1.5 ${
                          isForced
                            ? 'bg-white/[0.09] border-white/50 text-white font-semibold'
                            : 'bg-black/30 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                        }`}
                        style={
                          isForced
                            ? {
                                borderColor: holiday.colors.primary,
                                boxShadow: `0 0 10px ${holiday.colors.primary}40`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0 mt-0.5 border border-black/40"
                          style={{ backgroundColor: holiday.colors.primary }}
                        />
                        <span className="min-w-0">
                          <div className="leading-tight truncate">{holiday.shortName}</div>
                          <div className="text-[8.5px] font-mono text-slate-400 mt-0.5 truncate">
                            {holiday.dateRangeLabel}
                          </div>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>


              <button
                type="button"
                onClick={handleClear}
                className="w-full py-1.5 px-2.5 rounded text-[11px] font-semibold bg-red-500/12 hover:bg-red-500/20 text-red-300 border border-red-500/30 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {cacheClearedMsg ? 'Local Cache Reset!' : 'Reset Local Cache'}
                </span>
              </button>
                </>
              )}
            </div>
          </section>
          )}
        </div>
      )}

      {/* Discreet Footer Toggle for Advanced & Developer Diagnostics */}
      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
        <span className="text-[9.5px] font-mono text-slate-600">
          LootWatch {formatVersionTag(updateState.currentVersion)}
        </span>
        <button
          type="button"
          onClick={() => setShowDiagnosticsDev((v) => !v)}
          aria-expanded={showDiagnosticsDev}
          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition-colors"
        >
          <Code2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Diagnostics / Dev</span>
          {showDiagnosticsDev ? (
            <ChevronUp className="w-3 h-3 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

interface AdminProfileRow {
  id: string;
  username: string | null;
  app_tag: 'DEV' | 'TESTER' | null;
}

function AdminProfileTagsPanel() {
  const [rows, setRows] = useState<AdminProfileRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadProfiles = async () => {
    if (!supabase) return;
    setLoading(true);
    setStatusMsg(null);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, app_tag')
      .order('username', { ascending: true });
    if (error) {
      setStatusMsg(error.message);
    } else if (data) {
      setRows(data as AdminProfileRow[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadProfiles();
  }, []);

  const setTag = async (userId: string, nextTag: 'DEV' | 'TESTER' | null) => {
    if (!supabase) return;
    setStatusMsg(null);
    const { error } = await supabase.rpc('admin_set_profile_app_tag', {
      target_user_id: userId,
      new_tag: nextTag,
    });
    if (error) {
      setStatusMsg(error.message);
      return;
    }
    setRows((prev) =>
      prev.map((r) => (r.id === userId ? { ...r, app_tag: nextTag } : r))
    );
    setStatusMsg(`Updated tag to ${nextTag ?? 'None'}.`);
  };

  return (
    <div className="space-y-1.5 pt-0.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-white">
          Profile Tags (DEV / TESTER)
        </span>
        <button
          type="button"
          onClick={() => void loadProfiles()}
          disabled={loading}
          className="text-[9.5px] font-mono text-slate-400 hover:text-white disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      <p className="text-[9.5px] text-slate-400 leading-snug">
        Assign <span className="text-[#FF6B00] font-semibold">Co-Dev</span> (grants real live Edit permissions for weapons, items, walkthroughs &amp; map pins) or{' '}
        <span className="text-cyan-300 font-semibold">Tester</span> badges shown on player profiles.
      </p>
      <div className="space-y-1 max-h-40 overflow-y-auto hud-scroll">
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#0C1018] border border-white/10"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10.5px] font-medium text-white truncate">
                {row.username || 'Agent'}
              </span>
              {row.app_tag === 'DEV' && (
                <span className="px-1 py-0.2 rounded bg-[#FF6B00]/20 border border-[#FF6B00]/50 text-[#FF8C3B] text-[8.5px] font-mono font-bold">
                  DEV
                </span>
              )}
              {row.app_tag === 'TESTER' && (
                <span className="px-1 py-0.2 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[8.5px] font-mono font-bold">
                  TESTER
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void setTag(row.id, row.app_tag === 'TESTER' ? null : 'TESTER')}
                className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                  row.app_tag === 'TESTER'
                    ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-200'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                Tester
              </button>
              <button
                type="button"
                onClick={() => void setTag(row.id, row.app_tag === 'DEV' ? null : 'DEV')}
                title="Grant/revoke Co-Dev role (DEV badge + live Edit permissions for items, weapons, guides & maps)"
                className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                  row.app_tag === 'DEV'
                    ? 'bg-[#FF6B00]/25 border-[#FF6B00]/60 text-orange-200'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                Co-Dev
              </button>
            </div>
          </div>
        ))}
      </div>
      {statusMsg && (
        <p className="text-[9.5px] text-emerald-300 leading-snug">{statusMsg}</p>
      )}
    </div>
  );
}
