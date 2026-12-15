import { useEffect, useState } from 'react';
import {
  Palette,
  RefreshCw,
  Sliders,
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
} from 'lucide-react';
import {
  DEFAULT_DISCORD_CLIENT_ID,
  DEFAULT_OVERLAY_TOGGLE_HOTKEY,
  formatKeyboardEventToShortcut,
  type DiscordRpcStatus,
} from '../lib/tauriOverlay';
import {
  formatBytesCompact,
  formatVersionTag,
  type AppUpdateState,
} from '../lib/appUpdater';
import {
  FACTION_THEME_PRESETS,
  isValidHexColor,
  normalizeHexColor,
} from '../lib/themeAccents';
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
  onClearCache: () => void;
  onOpenChangelog: () => void;
  onOpenSetupWizard: () => void;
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

const DISCORD_ACTIVITY_OPTIONS: Array<{ label: string; value: string }> = [
  { label: 'In Free Roam', value: 'In Free Roam' },
  { label: 'In A Escalation', value: 'In A Escalation' },
  { label: 'Summitting', value: 'Summitting' },
  { label: 'In Incursion', value: 'In Incursion' },
  { label: 'Countdown', value: 'Countdown' },
  { label: 'Dark Zone Sweat', value: 'Dark Zone Sweat' },
  { label: 'Low Manning a Raid', value: 'Low Manning a Raid' },
];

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
  onClearCache,
  onOpenChangelog,
  onOpenSetupWizard,
  syncStatuses,
  discordRpcStatus,
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: SettingsTabProps) {
  const [showDiagnosticsDev, setShowDiagnosticsDev] = useState(false);
  const [cacheClearedMsg, setCacheClearedMsg] = useState(false);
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

  return (
    <div className="space-y-3.5 pb-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-white">Overlay Settings</h2>
        <span className="font-mono text-[10px] text-slate-400">
          {WINDOW_SIZE_PRESETS[settings.windowPreset].width}×
          {WINDOW_SIZE_PRESETS[settings.windowPreset].height} · {zoomPercent}%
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

          {/* Auto-Launch When The Division 2 Starts (Default: ON) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Auto-Launch When The Division 2 Starts
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Default: ON. Uses zero RAM/CPU on Windows startup, automatically launches via{' '}
                <span className="font-mono text-slate-300">LootWatchWatcher.vbs</span>{' '}
                when Steam or Ubisoft Connect starts{' '}
                <span className="font-mono text-slate-300">TheDivision2.exe</span>, surfaces the top-left{' '}
                <span className="text-slate-200 font-medium">LootWatch is Online</span>{' '}
                banner, and keeps <span className="font-mono text-slate-200">{settings.toggleHotkey}</span> ready.
              </p>
              {gameTriggerError ? (
                <p className="text-[10px] text-amber-300 leading-snug">
                  {gameTriggerError}
                </p>
              ) : (
                settings.autoLaunchWithGame &&
                settings.autoOpenOnGameStart && (
                  <p className="text-[10px] text-emerald-400 leading-snug flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>LootWatchWatcher active (zero-Admin WMI watcher ready)</span>
                  </p>
                )
              )}
            </div>
            <TacticalSwitch
              checked={settings.autoLaunchWithGame && settings.autoOpenOnGameStart}
              disabled={gameTriggerBusy}
              ariaLabel="Auto-Launch When The Division 2 Starts"
              onChange={(next) => void handleUnifiedAutoLaunchChange(next)}
            />
          </div>

          {/* Discord Rich Presence Activity (Default: ON) + Application ID & Live Status */}
          <div className="space-y-2.5 pt-2.5 border-t border-white/[0.07]">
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
              <div className="space-y-2 pl-2.5 border-l border-white/10">
                {/* Configurable Discord Application Client ID */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="discord-app-id-input"
                      className="text-[10px] font-medium text-slate-300"
                    >
                      Discord Application ID
                    </label>
                    {settings.discordClientId.trim() !== DEFAULT_DISCORD_CLIENT_ID && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            discordClientId: DEFAULT_DISCORD_CLIENT_ID,
                          })
                        }
                        className="text-[9.5px] font-mono text-[var(--accent-color)] hover:underline"
                      >
                        Reset Default
                      </button>
                    )}
                  </div>
                  <input
                    id="discord-app-id-input"
                    type="text"
                    inputMode="numeric"
                    spellCheck={false}
                    value={settings.discordClientId}
                    onChange={(e) =>
                      onUpdateSettings({
                        discordClientId: e.target.value.replace(/[^\d]/g, ''),
                      })
                    }
                    placeholder={DEFAULT_DISCORD_CLIENT_ID}
                    className="w-full px-2 py-1.5 rounded bg-[#0C0E14] border border-white/15 font-mono text-[10.5px] text-white placeholder:text-slate-600 focus:outline-none focus:border-[var(--accent-color)]"
                  />
                </div>

                {/* 1-Click Objective Quick-Selector */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-slate-300">
                      1-Click Objective Quick-Selector
                    </span>
                    <span className="text-[9.5px] font-mono text-slate-400 truncate max-w-[190px]">
                      {settings.discordActivityDetail?.trim()
                        ? `${settings.discordActivityStatus} — ${settings.discordActivityDetail.trim()}`
                        : settings.discordActivityStatus}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {DISCORD_ACTIVITY_OPTIONS.map((opt) => {
                      const active = settings.discordActivityStatus === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              discordActivityStatus: opt.value,
                              discordActivityDetail: '',
                            })
                          }
                          className={`px-2 py-1 rounded border text-[10px] font-medium transition-colors ${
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
              </div>
            )}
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
        </div>
      </section>

      {/* 2. Themes & Display (Faction/Hunter/Rogue Themes, Custom Theme, Opacity, UI Zoom, Window Size Presets) */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <Palette className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>Themes &amp; Display</span>
        </div>

        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3.5">
          {/* Limited Christmas Theme Toggle Button ("Festive?") */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white flex items-center gap-1.5">
                <Snowflake
                  className={`w-3.5 h-3.5 shrink-0 ${
                    settings.festiveTheme ? 'text-[#F59E0B]' : 'text-sky-300'
                  }`}
                  aria-hidden="true"
                />
                <span>Limited Seasonal Overlay</span>
              </div>
              <div className="text-[10px] text-slate-400 leading-snug">
                Holiday crimson/pine/gold palette, snow &amp; edge lights
              </div>
            </div>

            <button
              type="button"
              aria-pressed={Boolean(settings.festiveTheme)}
              onClick={() =>
                onUpdateSettings({ festiveTheme: !settings.festiveTheme })
              }
              className={`px-3 py-1.5 rounded text-[11px] font-bold flex items-center gap-1.5 border transition-all shrink-0 cursor-pointer ${
                settings.festiveTheme
                  ? 'bg-gradient-to-r from-[#DC2626] via-[#15803D] to-[#F59E0B] text-white border-[#F59E0B]/80 shadow-[0_0_12px_rgba(220,38,38,0.35)]'
                  : 'bg-[#101522] border-white/15 text-slate-200 hover:text-white hover:border-[#DC2626]/60'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Festive?</span>
            </button>
          </div>

          {/* Division 2 Faction, Hunter & Rogue Agent Themes + Custom Theme */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-300">Faction &amp; Agent Theme</span>
              <span className="font-mono text-[10px] text-[var(--accent-color)]">
                {settings.festiveTheme
                  ? 'Festive #DC2626'
                  : settings.themeAccent === 'custom'
                    ? `Custom ${resolvedCustomHex}`
                    : FACTION_THEME_PRESETS.find((t) => t.id === settings.themeAccent)
                        ?.hex ?? '#FF6B00'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FACTION_THEME_PRESETS.map((theme) => {
                const active = !settings.festiveTheme && settings.themeAccent === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setCustomThemeOpen(false);
                      onUpdateSettings({
                        themeAccent: theme.id,
                        festiveTheme: false,
                      });
                    }}
                    className={`px-2 py-1.5 rounded text-[10.5px] font-medium flex items-center gap-2 border transition-colors text-left ${
                      active
                        ? 'bg-white/[0.08] border-[var(--accent-color)] text-white font-semibold'
                        : 'bg-black/25 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-xs shrink-0 border border-black/40"
                      style={{ backgroundColor: theme.hex }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Theme Button & Expandable Color Picker */}
            <div className="space-y-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  const nextOpen = !customThemeOpen || settings.themeAccent !== 'custom';
                  setCustomThemeOpen(nextOpen);
                  onUpdateSettings({
                    themeAccent: 'custom',
                    customThemeColor: resolvedCustomHex,
                    festiveTheme: false,
                  });
                }}
                aria-expanded={customThemeOpen}
                className={`w-full px-2.5 py-1.5 rounded text-[11px] font-semibold flex items-center justify-between gap-2 border transition-colors ${
                  settings.themeAccent === 'custom'
                    ? 'bg-[var(--accent-color)]/16 border-[var(--accent-color)] text-white'
                    : 'bg-black/30 border-white/12 text-slate-200 hover:text-white hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-xs shrink-0 border border-white/25"
                    style={{ backgroundColor: resolvedCustomHex }}
                  />
                  <span>Custom Theme</span>
                </span>
                <span className="font-mono text-[10px] text-slate-300 shrink-0">
                  {settings.themeAccent === 'custom' ? resolvedCustomHex : 'Pick Color'}
                </span>
              </button>

              {customThemeOpen && (
                <div className="p-2.5 rounded bg-black/35 border border-white/12 flex items-center justify-between gap-2.5">
                  <label className="flex items-center gap-2 cursor-pointer text-[10.5px] text-slate-200 shrink-0">
                    <input
                      type="color"
                      value={resolvedCustomHex}
                      onChange={(e) => handleSelectCustomHex(e.target.value)}
                      aria-label="Pick Custom HUD Accent Color"
                      className="w-7 h-7 rounded border border-white/20 bg-transparent cursor-pointer p-0"
                    />
                    <span>Accent Color</span>
                  </label>

                  <div className="flex items-center gap-1.5 min-w-0">
                    <input
                      type="text"
                      value={customHexInput}
                      maxLength={7}
                      spellCheck={false}
                      onChange={(e) => handleSelectCustomHex(e.target.value)}
                      onBlur={() => setCustomHexInput(resolvedCustomHex)}
                      placeholder="#FF6B00"
                      aria-label="Custom Hex Color Code"
                      className="w-24 px-2 py-1 rounded bg-[#0C0E14] border border-white/15 font-mono text-[11px] text-white uppercase focus:outline-none focus:border-[var(--accent-color)]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Overlay Opacity */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300">Overlay Opacity</span>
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

          {/* UI Zoom / Scale Slider (80% to 125%) */}
          <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                <ZoomIn className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                <span>UI Zoom / Scale</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono tabular-nums text-[var(--accent-color)]">
                  {zoomPercent}%
                </span>
                {zoomPercent !== 100 && (
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ uiScale: 1 })}
                    title="Reset UI Zoom to 100%"
                    className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
            <input
              type="range"
              min={80}
              max={125}
              step={5}
              value={zoomPercent}
              onChange={(e) =>
                onUpdateSettings({ uiScale: Number(e.target.value) / 100 })
              }
              aria-label="UI Zoom Scale"
              className="shd-slider w-full"
            />
            <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-500">
              <span>80%</span>
              <span>100%</span>
              <span>125%</span>
            </div>
          </div>

          {/* Window Size Presets & Resize */}
          <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                <span>Window Size Presets</span>
              </div>
              <span className="text-[9.5px] text-slate-500">Drag edges anytime</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {SIZE_PRESET_ORDER.map((presetId) => {
                const preset = WINDOW_SIZE_PRESETS[presetId];
                const active = settings.windowPreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => onSelectWindowPreset(presetId)}
                    className={`px-2 py-1.5 rounded border text-center transition-colors ${
                      active
                        ? 'bg-[var(--accent-color)]/18 border-[var(--accent-color)] text-white'
                        : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div className="text-[11px] font-semibold leading-tight">
                      {preset.label}
                    </div>
                    <div className="font-mono text-[9.5px] tabular-nums text-slate-400 mt-0.5">
                      {preset.width}×{preset.height}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Static Timer Bar (Zero Animation) for maximum FPS */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Use Static Timer Bar (Zero Animation)
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Replaces the scrolling bottom reset ticker with a stationary bar for maximum FPS.
              </p>
            </div>
            <TacticalSwitch
              checked={settings.staticTimerBar}
              ariaLabel="Use Static Timer Bar (Zero Animation)"
              onChange={(next) => onUpdateSettings({ staticTimerBar: next })}
            />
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

              <button
                type="button"
                onClick={onResetDiscordPrompt}
                className="w-full py-1.5 px-2.5 rounded text-[11px] font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 text-left"
              >
                Show &quot;Link Discord&quot; Startup Recommendation Again
              </button>
            </div>
          </section>

          {/* Developer */}
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Code2 className="w-3.5 h-3.5 text-[var(--accent-color)]" />
              <span>Developer</span>
            </div>

            <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3">
              <div className="space-y-1.5">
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
            </div>
          </section>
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
