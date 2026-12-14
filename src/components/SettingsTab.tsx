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
} from 'lucide-react';
import {
  DEFAULT_OVERLAY_TOGGLE_HOTKEY,
  formatKeyboardEventToShortcut,
} from '../lib/tauriOverlay';
import {
  formatBytesCompact,
  formatVersionTag,
  type AppUpdateState,
} from '../lib/appUpdater';
import {
  WINDOW_SIZE_PRESETS,
  type FeedSyncStatus,
  type GameExitAction,
  type OverlaySettings,
  type ThemeAccentId,
  type WindowSizePreset,
} from '../types/lootwatch';

interface SettingsTabProps {
  settings: OverlaySettings;
  onUpdateSettings: (patch: Partial<OverlaySettings>) => void;
  onSelectWindowPreset: (preset: WindowSizePreset) => void;
  onRebindToggleHotkey: (
    nextHotkey: string
  ) => Promise<{ ok: boolean; hotkey: string; error?: string }>;
  onToggleStartWithWindows: (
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
  updateState: AppUpdateState;
  onCheckForUpdates: () => void;
  onInstallUpdate: () => void;
}

const ACCENT_THEMES: Array<{ id: ThemeAccentId; label: string; hex: string }> = [
  { id: 'shd-orange', label: 'SHD Orange', hex: '#FF6B00' },
  { id: 'rogue-crimson', label: 'Rogue Crimson', hex: '#EF4444' },
  { id: 'hunter-cyan', label: 'Hunter Cyan', hex: '#06B6D4' },
  { id: 'eclipse-emerald', label: 'Eclipse Emerald', hex: '#10B981' },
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
  onToggleStartWithWindows,
  onForceRefresh,
  isRefreshing,
  onResetDiscordPrompt,
  onClearCache,
  onOpenChangelog,
  onOpenSetupWizard,
  syncStatuses,
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: SettingsTabProps) {
  const [showDiagnosticsDev, setShowDiagnosticsDev] = useState(false);
  const [cacheClearedMsg, setCacheClearedMsg] = useState(false);

  // Interactive Overlay Toggle Hotkey recorder state
  const [isRecordingHotkey, setIsRecordingHotkey] = useState(false);
  const [hotkeyBusy, setHotkeyBusy] = useState(false);
  const [hotkeyFeedback, setHotkeyFeedback] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Windows Autostart toggle busy/error feedback
  const [autostartBusy, setAutostartBusy] = useState(false);
  const [autostartError, setAutostartError] = useState<string | null>(null);

  const zoomPercent = Math.round(settings.uiScale * 100);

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

  const handleStartWithWindowsChange = async (next: boolean) => {
    setAutostartBusy(true);
    setAutostartError(null);
    const res = await onToggleStartWithWindows(next);
    setAutostartBusy(false);
    if (!res.ok && res.error) {
      setAutostartError(res.error);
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

          {/* Start with Windows (Default: OFF) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Start with Windows
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Launch LootWatch automatically when signing in to Windows.
              </p>
              {autostartError && (
                <p className="text-[10px] text-amber-300 leading-snug pt-0.5">
                  {autostartError}
                </p>
              )}
            </div>
            <TacticalSwitch
              checked={settings.startWithWindows}
              disabled={autostartBusy}
              ariaLabel="Start with Windows"
              onChange={(next) => void handleStartWithWindowsChange(next)}
            />
          </div>

          {/* Auto-Open When The Division 2 Starts (Default: ON) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Auto-Open When The Division 2 Starts
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Checks for <span className="font-mono text-slate-300">TheDivision2.exe</span>{' '}
                every 2.5s, surfaces the HUD, and shows the top-left online toast.
              </p>
            </div>
            <TacticalSwitch
              checked={settings.autoOpenOnGameStart}
              ariaLabel="Auto-Open When The Division 2 Starts"
              onChange={(next) =>
                onUpdateSettings({ autoOpenOnGameStart: next })
              }
            />
          </div>

          {/* Discord Rich Presence Activity (Default: ON) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Discord Rich Presence Activity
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

          {/* When The Division 2 Closes: Hide to System Tray vs Close App Completely */}
          <div className="space-y-1.5 pt-2.5 border-t border-white/[0.07]">
            <div className="text-[11px] font-medium text-slate-200">
              When The Division 2 Closes
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'hide', label: 'Hide to System Tray' },
                  { id: 'exit', label: 'Close App Completely' },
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

          {/* Minimize to System Tray on Close (Default: ON) */}
          <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-white/[0.07]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-200">
                Minimize to System Tray on Close
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Clicking <span className="font-mono text-slate-300">X</span> hides to the
                System Tray so the Division 2 watcher stays active.
              </p>
            </div>
            <TacticalSwitch
              checked={settings.minimizeToTrayOnClose}
              ariaLabel="Minimize to System Tray on Close"
              onChange={(next) =>
                onUpdateSettings({ minimizeToTrayOnClose: next })
              }
            />
          </div>
        </div>
      </section>

      {/* 2. Themes & Display (Accent, Opacity, UI Zoom, Window Size Presets, Density) */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <Palette className="w-3.5 h-3.5 text-[var(--accent-color)]" />
          <span>Themes &amp; Display</span>
        </div>

        <div className="p-3 rounded bg-[#141720] border border-white/10 space-y-3.5">
          {/* HUD Accent */}
          <div className="space-y-1.5">
            <div className="text-[11px] text-slate-300">HUD Accent</div>
            <div className="grid grid-cols-2 gap-1.5">
              {ACCENT_THEMES.map((theme) => {
                const active = settings.themeAccent === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onUpdateSettings({ themeAccent: theme.id })}
                    className={`px-2 py-1.5 rounded text-[11px] font-medium flex items-center gap-2 border transition-colors ${
                      active
                        ? 'bg-white/[0.08] border-white/40 text-white'
                        : 'bg-black/25 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{ backgroundColor: theme.hex }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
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

          {/* Layout Density */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
            <span className="text-[11px] text-slate-300">Layout Density</span>
            <div className="flex items-center gap-1 p-0.5 rounded bg-black/40 border border-white/10">
              {(['standard', 'compact'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ density: mode })}
                  className={`px-2.5 py-0.5 text-[10.5px] font-medium rounded capitalize transition-colors ${
                    settings.density === mode
                      ? 'bg-[var(--accent-color)] text-[#0F1117] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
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
