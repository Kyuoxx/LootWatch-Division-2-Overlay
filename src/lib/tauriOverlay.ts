import { invoke } from '@tauri-apps/api/core';
import { LogicalSize } from '@tauri-apps/api/dpi';
import { emit, listen, type UnlistenFn } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  disable as disableAutostart,
  enable as enableAutostart,
  isEnabled as isAutostartEnabled,
} from '@tauri-apps/plugin-autostart';
import { openUrl } from '@tauri-apps/plugin-opener';
import { getCurrent, onOpenUrl } from '@tauri-apps/plugin-deep-link';
import type {
  AgentProfile,
  ArcadeChallengeInvite,
  ArcadeGameType,
  ArcadeRecord,
  FriendRecord,
  GameExitAction,
} from '../types/lootwatch';

export const DEFAULT_OVERLAY_TOGGLE_HOTKEY = 'F9';

/**
 * Safely detects whether the app is running inside the native Tauri v2 desktop runtime
 * vs. a standard browser preview.
 */
export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/**
 * Routes external HTTP requests (ProtoTrack.gg & DivGaming) natively through Rust's reqwest
 * client so WebView2 CORS policies never block live updates.
 */
export async function fetchExternalUrl(
  url: string,
  apiKey?: string
): Promise<string> {
  if (!isTauriRuntime()) {
    throw new Error('TAURI_RUNTIME_UNAVAILABLE');
  }
  return invoke<string>('fetch_external_url', {
    url,
    apiKey: apiKey?.trim() ? apiKey.trim() : null,
  });
}

/**
 * Queries the active Windows install folder path from Rust for the First-Run Setup Wizard.
 */
export async function getInstallPath(): Promise<string> {
  if (!isTauriRuntime()) {
    return 'C:\\Program Files\\LootWatch';
  }
  try {
    return await invoke<string>('get_install_path');
  } catch {
    return 'C:\\Program Files\\LootWatch';
  }
}

/**
 * Opens an external URL (e.g. Discord OAuth consent URL or SHD Wire article)
 * using Tauri's native opener plugin on Windows.
 */
export async function openExternalUrl(url: string): Promise<void> {
  if (isTauriRuntime()) {
    await openUrl(url);
    return;
  }
  window.location.assign(url);
}

/**
 * Subscribes to Tauri deep-link callbacks (lootwatch://auth-callback?...)
 * for seamless Discord OAuth completion on Windows.
 */
export async function subscribeDeepLinkAuth(
  onAuthCallback: (url: string) => void
): Promise<() => void> {
  if (!isTauriRuntime()) {
    return () => {};
  }
  const seenUrls = new Set<string>();
  const dispatchMatchingUrls = (urls: string[] | null | undefined) => {
    if (!urls?.length) return;
    for (const incoming of urls) {
      if (
        incoming.toLowerCase().startsWith('lootwatch://') &&
        !seenUrls.has(incoming)
      ) {
        seenUrls.add(incoming);
        onAuthCallback(incoming);
      }
    }
  };

  try {
    // Capture cold-start deep links passed via CLI arguments when launching the app
    const initialUrls = await getCurrent().catch(() => null);
    dispatchMatchingUrls(initialUrls);

    const unlisten = await onOpenUrl((urls) => {
      dispatchMatchingUrls(urls);
    });
    return unlisten;
  } catch {
    return () => {};
  }
}

/**
 * Toggles OS-level click-through mode so mouse clicks pass directly through to The Division 2.
 */
export async function setOverlayClickThrough(enabled: boolean): Promise<boolean> {
  if (!isTauriRuntime()) {
    return enabled;
  }
  try {
    return await invoke<boolean>('set_click_through', { enabled });
  } catch {
    const win = getCurrentWindow();
    await win.setIgnoreCursorEvents(enabled);
    return enabled;
  }
}

/**
 * Expands the native Tauri overlay window outward to the right by `extensionWidth` logical px
 * while locking the main overlay's current width `W` and exact `(x, y)` screen anchor.
 * When `extensionWidth === 0`, restores exact original width `W`.
 * Returns the locked base width `W` (or null outside Tauri).
 */
export async function setOverlayExtension(
  extensionWidth: number,
  fallbackBaseWidth = 540,
  fallbackHeight = 1040
): Promise<number | null> {
  if (!isTauriRuntime()) return null;
  try {
    return await invoke<number>('set_overlay_extension', { extensionWidth });
  } catch {
    try {
      const appWindow = getCurrentWindow();
      const targetWidth = Math.min(1600, Math.max(360, fallbackBaseWidth + extensionWidth));
      await appWindow.setSize(new LogicalSize(targetWidth, fallbackHeight));
    } catch {
      // Ignore outside Tauri runtime
    }
    return null;
  }
}

export interface SavedWindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const WINDOW_BOUNDS_STORAGE_KEY = 'lootwatch_window_bounds';

export function loadLocalWindowBounds(): SavedWindowBounds | null {
  try {
    const raw = localStorage.getItem(WINDOW_BOUNDS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedWindowBounds>;
    if (
      typeof parsed.width !== 'number' ||
      typeof parsed.height !== 'number' ||
      !Number.isFinite(parsed.width) ||
      !Number.isFinite(parsed.height) ||
      parsed.width < 320 ||
      parsed.height < 400
    ) {
      return null;
    }
    return {
      x: typeof parsed.x === 'number' && Number.isFinite(parsed.x) ? Math.round(parsed.x) : 0,
      y: typeof parsed.y === 'number' && Number.isFinite(parsed.y) ? Math.round(parsed.y) : 0,
      width: Math.round(Math.min(1200, Math.max(360, parsed.width))),
      height: Math.round(Math.min(4000, Math.max(560, parsed.height))),
    };
  } catch {
    return null;
  }
}

export function saveLocalWindowBounds(bounds: SavedWindowBounds): void {
  if (
    !Number.isFinite(bounds.width) ||
    !Number.isFinite(bounds.height) ||
    bounds.width < 320 ||
    bounds.height < 400
  ) {
    return;
  }
  try {
    const normalized: SavedWindowBounds = {
      x: Number.isFinite(bounds.x) ? Math.round(bounds.x) : 0,
      y: Number.isFinite(bounds.y) ? Math.round(bounds.y) : 0,
      width: Math.round(Math.min(1200, Math.max(360, bounds.width))),
      height: Math.round(Math.min(4000, Math.max(560, bounds.height))),
    };
    localStorage.setItem(WINDOW_BOUNDS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage limits
  }
}

/**
 * Retrieves the persisted main overlay logical bounds (width, height, x, y) saved by Rust
 * across F9 toggles and full app restarts.
 */
export async function getSavedWindowBounds(): Promise<SavedWindowBounds | null> {
  if (!isTauriRuntime()) return loadLocalWindowBounds();
  try {
    const saved = await invoke<SavedWindowBounds | null>('get_saved_window_bounds');
    if (saved) {
      saveLocalWindowBounds(saved);
      return saved;
    }
    return loadLocalWindowBounds();
  } catch {
    return loadLocalWindowBounds();
  }
}

/**
 * Persists custom logical window bounds to both localStorage and Rust (%LOCALAPPDATA%\LootWatch\window_bounds.json).
 */
export async function saveWindowBoundsToRust(bounds: SavedWindowBounds): Promise<void> {
  if (bounds.width < 320 || bounds.height < 400) return;
  saveLocalWindowBounds(bounds);
  if (!isTauriRuntime()) return;
  try {
    await invoke<SavedWindowBounds>('save_window_bounds', { bounds });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Reads the primary monitor's logical work area (excluding taskbar) for full-height drawer sizing.
 */
export async function getPrimaryWorkArea(): Promise<SavedWindowBounds | null> {
  if (!isTauriRuntime()) {
    if (typeof window === 'undefined') return null;
    return {
      x: 0,
      y: 0,
      width: window.screen.availWidth || 1920,
      height: window.screen.availHeight || 1040,
    };
  }
  try {
    return await invoke<SavedWindowBounds>('get_primary_work_area');
  } catch {
    return null;
  }
}

/**
 * Snaps the main overlay cleanly to the full-height left-docked Standard drawer
 * (x = 0, y = 0, 540px wide × full monitor work-area height) and persists it.
 */
export async function snapOverlayToStandardDrawer(): Promise<SavedWindowBounds | null> {
  if (!isTauriRuntime()) {
    const fallback: SavedWindowBounds = {
      x: 0,
      y: 0,
      width: 540,
      height: typeof window !== 'undefined' ? window.screen.availHeight || 1040 : 1040,
    };
    saveLocalWindowBounds(fallback);
    return fallback;
  }
  try {
    const snapped = await invoke<SavedWindowBounds>('snap_overlay_to_standard_drawer');
    saveLocalWindowBounds(snapped);
    return snapped;
  } catch {
    return null;
  }
}

/**
 * Subscribes to Rust `window-bounds-saved` events so manual drag-resizes and moves stay
 * synchronized in localStorage (`lootwatch_window_bounds`) and React `baseOverlayWidth`.
 */
export function subscribeWindowBoundsSaved(
  onSaved: (bounds: SavedWindowBounds) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<SavedWindowBounds>('window-bounds-saved', (event) => {
    const next = event.payload;
    if (next && next.width >= 320 && next.height >= 400) {
      saveLocalWindowBounds(next);
      onSaved(next);
    }
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

/**
 * Toggles main overlay Pin mode in Rust (prevents auto-hide-on-game-focus when pinned).
 */
export async function setOverlayPinned(pinned: boolean): Promise<boolean> {
  if (!isTauriRuntime()) return pinned;
  try {
    return await invoke<boolean>('set_overlay_pinned', { pinned });
  } catch {
    return pinned;
  }
}

/**
 * Resizes base width and height for Compact/Standard/Wide presets via Rust's anchor-preserving
 * set_overlay_size command (which keeps any open right-side extension intact and persists bounds).
 */
export async function setOverlaySize(width: number, height: number): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('set_overlay_size', { width, height });
  } catch {
    try {
      const appWindow = getCurrentWindow();
      await appWindow.setSize(new LogicalSize(width, height));
    } catch {
      // Ignore outside Tauri runtime
    }
  }
}

/**
 * Sets OS-level layered window opacity via Win32 SetLayeredWindowAttributes (0.40–1.00)
 * instead of per-pixel Chromium alpha compositing so The Division 2 stays stutter-free.
 */
export async function setWindowOpacity(opacity: number): Promise<void> {
  if (!isTauriRuntime()) return;
  const clamped = Math.min(1, Math.max(0.4, opacity));
  try {
    await invoke('set_window_opacity', { opacity: clamped });
  } catch {
    // Ignore outside Tauri runtime
  }
}

export async function getOverlayClickThrough(): Promise<boolean> {
  if (!isTauriRuntime()) {
    return false;
  }
  try {
    return await invoke<boolean>('get_click_through');
  } catch {
    return false;
  }
}

export async function toggleOverlayVisibility(): Promise<boolean> {
  if (!isTauriRuntime()) {
    return true;
  }
  return invoke<boolean>('toggle_overlay_visibility');
}

export async function minimizeOverlayWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('minimize_overlay');
  } catch {
    await getCurrentWindow().minimize();
  }
}

export async function closeOverlayWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('close_overlay');
  } catch {
    await getCurrentWindow().close();
  }
}

export async function startWindowDragging(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await getCurrentWindow().startDragging();
  } catch {
    // Handled natively via data-tauri-drag-region attribute
  }
}

export async function subscribeTauriOverlayEvents(handlers: {
  onHudLockChanged: (locked: boolean) => void;
  onVisibilityChanged?: (visible: boolean) => void;
}): Promise<() => void> {
  if (!isTauriRuntime()) {
    return () => {};
  }

  const unlisteners: UnlistenFn[] = [];

  try {
    const unlistenLock = await listen<boolean>('hud-lock-changed', (event) => {
      handlers.onHudLockChanged(Boolean(event.payload));
    });
    unlisteners.push(unlistenLock);

    if (handlers.onVisibilityChanged) {
      const unlistenVis = await listen<boolean>(
        'overlay-visibility-changed',
        (event) => {
          handlers.onVisibilityChanged?.(Boolean(event.payload));
        }
      );
      unlisteners.push(unlistenVis);

      // Immediate zero-delay focus response (matches Rust instant focus-loss hide)
      const unlistenFocus = await getCurrentWindow().onFocusChanged(
        ({ payload: focused }) => {
          if (focused) {
            handlers.onVisibilityChanged?.(true);
          }
        }
      );
      unlisteners.push(unlistenFocus);
    }
  } catch {
    // Ignore outside Tauri runtime
  }

  return () => {
    for (const unlisten of unlisteners) {
      unlisten();
    }
  };
}

export function subscribeDivision2ProcessStatus(
  onStatus: (running: boolean) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<boolean>('division2-process-status', (event) => {
    onStatus(Boolean(event.payload));
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}
// =========================================================================
// IN-APP WALKTHROUGH GUIDE STATE & SYNC HELPERS
// =========================================================================

export const POPOUT_WALKTHROUGH_STORAGE_KEY = 'lootwatch_active_walkthrough_id';
export const POPOUT_WALKTHROUGH_LEGACY_STORAGE_KEY = 'lootwatch_active_walkthrough_id_v1';
export const POPOUT_WALKTHROUGH_PROGRESS_EVENT = 'lootwatch-walkthrough-progress';

export function saveWalkthroughGuideId(guideId: string): void {
  try {
    localStorage.setItem(POPOUT_WALKTHROUGH_STORAGE_KEY, guideId);
    localStorage.setItem(POPOUT_WALKTHROUGH_LEGACY_STORAGE_KEY, guideId);
  } catch {
    // ignore
  }
}

export function loadWalkthroughGuideId(): string | null {
  try {
    return (
      localStorage.getItem(POPOUT_WALKTHROUGH_STORAGE_KEY) ||
      localStorage.getItem(POPOUT_WALKTHROUGH_LEGACY_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

/**
 * Toggles Always-on-Top pinning for the current Tauri window.
 */
export async function setCurrentWindowAlwaysOnTop(pinned: boolean): Promise<boolean> {
  if (!isTauriRuntime()) return pinned;
  try {
    await getCurrentWindow().setAlwaysOnTop(pinned);
    return pinned;
  } catch {
    return pinned;
  }
}

export async function emitWalkthroughProgressSync(ids: string[]): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await emit(POPOUT_WALKTHROUGH_PROGRESS_EVENT, ids);
  } catch {
    // ignore
  }
}

export function subscribeWalkthroughProgressSync(
  onSync: (ids: string[]) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<string[]>(POPOUT_WALKTHROUGH_PROGRESS_EVENT, (event) => {
    if (Array.isArray(event.payload)) onSync(event.payload);
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

// =========================================================================
// REBINDABLE OVERLAY HOTKEY (DEFAULT: F9), AUTOSTART & GAME PROCESS WATCHER
// =========================================================================

const STANDALONE_SAFE_KEYS = new Set<string>([
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
  'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24',
  'Insert', 'Home', 'End', 'PageUp', 'PageDown', 'Pause', 'ScrollLock',
  'Backquote',
  'Numpad0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4',
  'Numpad5', 'Numpad6', 'Numpad7', 'Numpad8', 'Numpad9',
  'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide', 'NumpadDecimal',
]);

const MODIFIER_CODES = new Set<string>([
  'ControlLeft', 'ControlRight',
  'AltLeft', 'AltRight',
  'ShiftLeft', 'ShiftRight',
  'MetaLeft', 'MetaRight',
]);

function normalizeKeyCodeToTauriToken(code: string): string | null {
  if (/^F([1-9]|1\d|2[0-4])$/.test(code)) return code;
  if (/^Key([A-Z])$/.test(code)) return code.slice(3);
  if (/^Digit([0-9])$/.test(code)) return code.slice(5);
  if (
    STANDALONE_SAFE_KEYS.has(code) ||
    code === 'Delete' ||
    code === 'Space' ||
    code === 'Tab' ||
    code === 'Minus' ||
    code === 'Equal' ||
    code === 'BracketLeft' ||
    code === 'BracketRight' ||
    code === 'Backslash' ||
    code === 'Semicolon' ||
    code === 'Quote' ||
    code === 'Comma' ||
    code === 'Period' ||
    code === 'Slash'
  ) {
    return code;
  }
  return null;
}

/**
 * Converts a browser/WebView2 KeyboardEvent into a canonical Tauri global-shortcut string
 * (e.g. "F9", "F8", "Insert", "Home", "Alt+L", "Ctrl+Shift+L").
 */
export function formatKeyboardEventToShortcut(e: KeyboardEvent): {
  shortcut: string | null;
  cancelled?: boolean;
  ignoredModifierOnly?: boolean;
  error?: string;
} {
  if (e.code === 'Escape' || e.key === 'Escape') {
    return { shortcut: null, cancelled: true };
  }
  if (MODIFIER_CODES.has(e.code)) {
    return { shortcut: null, ignoredModifierOnly: true };
  }

  const keyToken = normalizeKeyCodeToTauriToken(e.code);
  if (!keyToken) {
    return {
      shortcut: null,
      error: 'Unsupported key. Try F1–F12, Insert, Home, or a combo like Alt+L / Ctrl+Shift+L.',
    };
  }

  const modifiers: string[] = [];
  if (e.ctrlKey) modifiers.push('Ctrl');
  if (e.altKey) modifiers.push('Alt');
  if (e.shiftKey) modifiers.push('Shift');
  if (e.metaKey) modifiers.push('Super');

  if (modifiers.length === 0 && !STANDALONE_SAFE_KEYS.has(keyToken)) {
    return {
      shortcut: null,
      error: 'Use a modifier (Alt/Ctrl/Shift) with letter or number keys, or pick F1–F12 / Insert / Home.',
    };
  }

  const formatted = [...modifiers, keyToken].join('+');
  const lower = formatted.toLowerCase();
  if (lower === 'alt+k') {
    return { shortcut: null, error: 'Alt+K is reserved for Click-Through HUD Lock.' };
  }

  return { shortcut: formatted };
}

/**
 * Checks whether a browser KeyboardEvent matches a configured Tauri shortcut string
 * (used in the web preview simulator so F9 and custom keybinds work identically to Windows).
 */
export function matchesShortcutEvent(e: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return false;

  let expectCtrl = false;
  let expectAlt = false;
  let expectShift = false;
  let expectMeta = false;
  let expectedKey = '';

  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'ctrl' || lower === 'control') expectCtrl = true;
    else if (lower === 'alt') expectAlt = true;
    else if (lower === 'shift') expectShift = true;
    else if (lower === 'super' || lower === 'meta' || lower === 'cmd') expectMeta = true;
    else expectedKey = part;
  }

  if (
    e.ctrlKey !== expectCtrl ||
    e.altKey !== expectAlt ||
    e.shiftKey !== expectShift ||
    e.metaKey !== expectMeta
  ) {
    return false;
  }

  const actualToken = normalizeKeyCodeToTauriToken(e.code);
  return (
    actualToken !== null &&
    actualToken.toLowerCase() === expectedKey.toLowerCase()
  );
}

/**
 * Dynamically unregisters the previous overlay toggle hotkey and registers `newShortcut`
 * in Tauri's global-shortcut backend while updating the Windows System Tray menu label.
 */
export async function rebindOverlayHotkey(newShortcut: string): Promise<{
  ok: boolean;
  hotkey: string;
  error?: string;
}> {
  const cleaned = newShortcut.trim() || DEFAULT_OVERLAY_TOGGLE_HOTKEY;
  if (!isTauriRuntime()) {
    return { ok: true, hotkey: cleaned };
  }

  try {
    const bound = await invoke<string>('rebind_overlay_hotkey', {
      newShortcut: cleaned,
    });
    return { ok: true, hotkey: bound };
  } catch (err) {
    return {
      ok: false,
      hotkey: cleaned,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export const DEFAULT_DISCORD_CLIENT_ID = '1579443610179477639';

export type DiscordRpcConnectionState =
  | 'connected'
  | 'waiting'
  | 'disabled'
  | 'missing_app_id';

export interface DiscordRpcStatus {
  state: DiscordRpcConnectionState;
  message: string;
  clientId: string;
  gameRunning: boolean;
  activity: string;
}

/**
 * Syncs game-process watcher and System Tray close preferences to Rust runtime state.
 */
export async function syncWatcherSettingsToRust(config: {
  autoOpenOnGameStart: boolean;
  autoHideOnGameFocus: boolean;
  onGameExitAction: GameExitAction;
  minimizeToTrayOnClose: boolean;
}): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('update_watcher_settings', {
      autoOpenOnGameStart: config.autoOpenOnGameStart,
      autoHideOnGameFocus: config.autoHideOnGameFocus,
      gameExitAction: config.onGameExitAction,
      minimizeToTrayOnClose: config.minimizeToTrayOnClose,
    });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Syncs the "When The Division 2 Closes" preference ("close" vs "tray") directly to Rust.
 */
export async function setGameExitBehavior(mode: 'close' | 'tray'): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke<string>('set_game_exit_behavior', { mode });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Enables or disables native Rust Discord Rich Presence IPC sync for The Division 2.
 */
export async function setDiscordRpcEnabled(enabled: boolean): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('set_discord_rpc_enabled', { enabled });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Updates the live Discord Rich Presence activity state line & optional secondary detail.
 */
export async function setDiscordRpcActivity(
  activity: string,
  detail?: string
): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('set_discord_rpc_activity', { activity, detail: detail ?? '' });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Syncs full Discord Rich Presence configuration (toggle, configurable Application ID,
 * activity status & optional secondary detail) without blocking the UI thread.
 */
export async function setDiscordRpcConfig(config: {
  enabled: boolean;
  clientId: string;
  activity: string;
  detail?: string;
}): Promise<DiscordRpcStatus | null> {
  if (!isTauriRuntime()) return null;
  try {
    return await invoke<DiscordRpcStatus>('set_discord_rpc_config', {
      enabled: config.enabled,
      clientId: config.clientId,
      activity: config.activity,
      detail: config.detail ?? '',
    });
  } catch {
    return null;
  }
}

export async function getDiscordRpcStatus(): Promise<DiscordRpcStatus | null> {
  if (!isTauriRuntime()) return null;
  try {
    return await invoke<DiscordRpcStatus>('get_discord_rpc_status');
  } catch {
    return null;
  }
}

export function subscribeDiscordRpcStatus(
  onStatus: (status: DiscordRpcStatus) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<DiscordRpcStatus>('discord-rpc-status', (event) => {
    if (event.payload) onStatus(event.payload);
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

export interface AutoActivityPayload {
  activity: string;
  map: string;
  label: string;
}

/**
 * Subscribes to automatic Division 2 Map/Activity changes detected every 10s from the tail
 * of local session/log files (0 screenshots, 0 FPS impact).
 */
export function subscribeAutoActivityChanged(
  onChanged: (payload: AutoActivityPayload) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<AutoActivityPayload>('auto-activity-changed', (event) => {
    if (event.payload && typeof event.payload.label === 'string') {
      onChanged(event.payload);
    }
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

/**
 * Signal B: Immediately syncs the active Division 2 map/DLC name to Rust so Discord Rich Presence
 * never stays stuck on Washington D.C. when fast-traveling without state.cfg updates.
 */
export async function setActiveGameMap(mapName: string): Promise<void> {
  const cleaned = mapName.trim();
  if (!cleaned || !isTauriRuntime()) return;
  try {
    await invoke<string>('set_active_game_map', { mapName: cleaned });
  } catch {
    // Ignore outside Tauri runtime
  }
}

/**
 * Maps any walkthrough, hunter guide, raid, incursion, mode, or Escalation mission label
 * to its canonical Division 2 base game / expansion / DLC map name.
 */
export function resolveGameMapFromText(text: string): string | null {
  const lower = text.toLowerCase();
  // 1. 8-Player Raids
  if (lower.includes('dark hours') || lower.includes('darkhours') || lower.includes('national airport')) {
    return 'Washington National Airport (Dark Hours)';
  }
  if (lower.includes('iron horse') || lower.includes('ironhorse') || lower.includes('ironworks') || lower.includes('foundry')) {
    return 'Ironworks Foundry (Iron Horse)';
  }
  // 2. Year 5 / Year 6 Endgame & Modes
  if (lower.includes('paradise lost') || lower.includes('meret')) {
    return 'Meret Estate (Paradise Lost Incursion)';
  }
  if (lower.includes('countdown') || lower.includes('pentco') || lower.includes('fairview')) {
    return 'Pentco Fairview Power Plant (Countdown)';
  }
  if (lower.includes('descent')) {
    return 'Descent Simulation';
  }
  // 3. Battle for Brooklyn DLC (before generic NYC tokens)
  if (
    lower.includes('brooklyn') ||
    lower.includes('dumbo') ||
    lower.includes('red hook') ||
    lower.includes('redhook')
  ) {
    return 'Brooklyn';
  }
  // 4. Year 1 Outskirts Expeditions & Episodes
  if (lower.includes('kenly')) return 'Kenly College';
  if (lower.includes('white oak') || lower.includes('whiteoak')) return 'Camp White Oak';
  if (lower.includes('manning') || lower.includes('national zoo')) return 'Manning National Zoo';
  if (lower.includes('pentagon') || lower.includes('darpa')) return 'The Pentagon & DARPA';
  if (lower.includes('coney island') || lower.includes('coneyisland')) return 'Coney Island';
  // 5. Warlords of New York (WoNY)
  if (lower.includes('the summit') || /\bsummit\b/.test(lower)) return 'The Summit';
  if (
    lower.includes('manhattan') ||
    lower.includes('warlords') ||
    /\bwony\b/.test(lower) ||
    /\bnyc\b/.test(lower) ||
    lower.includes('new york') ||
    lower.includes('polar light') ||
    lower.includes('polarizer') ||
    lower.includes('civic center') ||
    lower.includes('two bridges') ||
    lower.includes('financial district') ||
    lower.includes('battery park') ||
    lower.includes('haven') ||
    lower.includes('wall street') ||
    lower.includes('the tombs') ||
    lower.includes('pathway park') ||
    lower.includes('stranded tanker') ||
    lower.includes('liberty island')
  ) {
    return 'Lower Manhattan (NYC)';
  }
  // 6. Dark Zones
  if (lower.includes('dark zone east') || lower.includes('dz east')) return 'Dark Zone East';
  if (lower.includes('dark zone south') || lower.includes('dz south')) return 'Dark Zone South';
  if (lower.includes('dark zone west') || lower.includes('dz west')) return 'Dark Zone West';
  // 7. Base Game Washington D.C.
  if (
    lower.includes('washington') ||
    /\bd\.?c\.?\b/.test(lower) ||
    lower.includes('capitol') ||
    lower.includes('tidal basin') ||
    lower.includes('roosevelt') ||
    lower.includes('lincoln') ||
    lower.includes('jefferson') ||
    lower.includes('potomac') ||
    lower.includes('white house') ||
    lower.includes('district union') ||
    lower.includes('federal emergency') ||
    lower.includes('space administration') ||
    lower.includes('american history') ||
    lower.includes('air & space') ||
    lower.includes('grand washington') ||
    lower.includes('bank headquarters') ||
    lower.includes('dcd headquarters') ||
    lower.includes('viewpoint museum')
  ) {
    return 'Washington D.C.';
  }
  return null;
}

export async function getOverlayVisible(): Promise<boolean> {
  if (!isTauriRuntime()) return true;
  try {
    return await invoke<boolean>('get_overlay_visible');
  } catch {
    return true;
  }
}

/**
 * Reads whether the LootWatchGameTrigger Windows Task Scheduler WMI watcher is registered.
 */
export async function getGameLaunchTriggerEnabled(): Promise<boolean | null> {
  if (!isTauriRuntime()) return null;
  try {
    return await invoke<boolean>('get_game_launch_trigger_enabled');
  } catch {
    return null;
  }
}

/**
 * Registers or removes the LootWatchGameTrigger Windows Task Scheduler WMI watcher
 * (`Win32_ProcessStartTrace` on TheDivision2.exe / TheDivision2_DX12.exe -> --wait-for-game).
 */
export async function setGameLaunchTriggerEnabled(enabled: boolean): Promise<{
  ok: boolean;
  enabled: boolean;
  error?: string;
}> {
  if (!isTauriRuntime()) {
    return { ok: true, enabled };
  }
  try {
    const active = await invoke<boolean>('set_game_launch_trigger_enabled', {
      enabled,
    });
    return { ok: true, enabled: active };
  } catch (err) {
    return {
      ok: false,
      enabled: !enabled,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Reads current OS autostart status via @tauri-apps/plugin-autostart without enabling it.
 */
export async function getStartWithWindowsEnabled(): Promise<boolean | null> {
  if (!isTauriRuntime()) return null;
  try {
    return await isAutostartEnabled();
  } catch {
    return null;
  }
}

/**
 * Enables or disables Windows Startup registration via @tauri-apps/plugin-autostart.
 * Only called when the user explicitly toggles the "Start with Windows" switch.
 */
export async function setStartWithWindows(enabled: boolean): Promise<{
  ok: boolean;
  enabled: boolean;
  error?: string;
}> {
  if (!isTauriRuntime()) {
    return { ok: true, enabled };
  }
  try {
    if (enabled) {
      await enableAutostart();
    } else {
      await disableAutostart();
    }
    const verified = await isAutostartEnabled().catch(() => enabled);
    return { ok: true, enabled: verified };
  } catch (err) {
    return {
      ok: false,
      enabled: !enabled,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

// =========================================================================
// FLOATING ALWAYS-ON-TOP ARCADE CHALLENGE TOAST (`arcade-invite-toast`)
// =========================================================================

export const ARCADE_INVITE_STORAGE_KEY = 'lootwatch_pending_arcade_invite_v1';
export const ARCADE_INVITE_PAYLOAD_EVENT = 'lootwatch-arcade-invite-payload';
export const ARCADE_INVITE_ACCEPTED_EVENT = 'lootwatch-arcade-invite-accepted';
export const ARCADE_INVITE_DECLINED_EVENT = 'lootwatch-arcade-invite-declined';

export function savePendingArcadeInvite(invite: ArcadeChallengeInvite | null): void {
  try {
    if (invite) {
      localStorage.setItem(ARCADE_INVITE_STORAGE_KEY, JSON.stringify(invite));
    } else {
      localStorage.removeItem(ARCADE_INVITE_STORAGE_KEY);
    }
  } catch {
    // ignore storage limits
  }
}

export function loadPendingArcadeInvite(): ArcadeChallengeInvite | null {
  try {
    const raw = localStorage.getItem(ARCADE_INVITE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ArcadeChallengeInvite;
  } catch {
    return null;
  }
}

/**
 * Displays the frameless always-on-top 340×115 `arcade-invite-toast` Tauri window
 * positioned neatly at the bottom-right above the taskbar, even if the main HUD is hidden.
 * Returns true if displayed natively via Tauri, false in web browser preview.
 */
export async function openArcadeInviteToast(
  invite: ArcadeChallengeInvite
): Promise<boolean> {
  savePendingArcadeInvite(invite);
  if (!isTauriRuntime()) return false;

  try {
    await invoke('show_arcade_invite_toast');
    await emit(ARCADE_INVITE_PAYLOAD_EVENT, invite);
    return true;
  } catch {
    return false;
  }
}

export async function dismissArcadeInviteToast(
  invite: ArcadeChallengeInvite
): Promise<void> {
  savePendingArcadeInvite(null);
  if (!isTauriRuntime()) return;
  try {
    await emit(ARCADE_INVITE_DECLINED_EVENT, invite);
    await invoke('hide_arcade_invite_toast');
  } catch {
    // ignore
  }
}

export async function acceptArcadeInviteFromToast(
  invite: ArcadeChallengeInvite
): Promise<void> {
  savePendingArcadeInvite(null);
  if (!isTauriRuntime()) return;
  try {
    await emit(ARCADE_INVITE_ACCEPTED_EVENT, invite);
    await invoke('accept_arcade_invite_and_show_main');
  } catch {
    // ignore
  }
}

export function subscribeArcadeToastPayload(
  onInvite: (invite: ArcadeChallengeInvite) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<ArcadeChallengeInvite>(ARCADE_INVITE_PAYLOAD_EVENT, (event) => {
    if (event.payload) onInvite(event.payload);
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

export function subscribeArcadeInviteDecisions(handlers: {
  onAccepted: (invite: ArcadeChallengeInvite) => void;
  onDeclined?: (invite: ArcadeChallengeInvite) => void;
}): () => void {
  if (!isTauriRuntime()) return () => {};
  const unlisteners: UnlistenFn[] = [];
  let disposed = false;

  void listen<ArcadeChallengeInvite>(ARCADE_INVITE_ACCEPTED_EVENT, (event) => {
    if (event.payload) handlers.onAccepted(event.payload);
  }).then((fn) => {
    if (disposed) fn();
    else unlisteners.push(fn);
  });

  if (handlers.onDeclined) {
    void listen<ArcadeChallengeInvite>(ARCADE_INVITE_DECLINED_EVENT, (event) => {
      if (event.payload) handlers.onDeclined?.(event.payload);
    }).then((fn) => {
      if (disposed) fn();
      else unlisteners.push(fn);
    });
  }

  return () => {
    disposed = true;
    for (const fn of unlisteners) fn();
  };
}

// =========================================================================
// IN-APP EXPANDED ARCADE MATCH PAYLOAD HELPERS
// =========================================================================

export interface ArcadeMatchConfigPayload {
  gameType: ArcadeGameType;
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  invitedFriends?: FriendRecord[];
  aiCount?: number;
  roomId: string | null;
  isHost: boolean;
}

export interface ArcadePopoutSessionPayload {
  match: ArcadeMatchConfigPayload;
  profile: AgentProfile;
  isLoggedIn: boolean;
  arcadeRecords: ArcadeRecord[];
  friends?: FriendRecord[];
}

export const POPOUT_ARCADE_MATCH_STORAGE_KEY = 'lootwatch_active_arcade_match_v1';
export const ARCADE_RECORDS_SYNC_EVENT = 'lootwatch-arcade-records-sync';

export function saveArcadeMatchPayload(payload: ArcadePopoutSessionPayload): void {
  try {
    localStorage.setItem(POPOUT_ARCADE_MATCH_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage limits
  }
}

export function loadArcadeMatchPayload(): ArcadePopoutSessionPayload | null {
  try {
    const raw = localStorage.getItem(POPOUT_ARCADE_MATCH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ArcadePopoutSessionPayload;
  } catch {
    return null;
  }
}

export const ARCADE_MATCH_LOAD_EVENT = 'arcade-match-load';

export function isArcadeGameWindowRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('window') === 'arcade-game') return true;
    if (isTauriRuntime()) {
      return getCurrentWindow().label === 'arcade-game';
    }
  } catch {
    // ignore outside Tauri
  }
  return false;
}

export async function openArcadeGameWindow(
  payload: ArcadePopoutSessionPayload
): Promise<boolean> {
  saveArcadeMatchPayload(payload);
  if (!isTauriRuntime()) return false;
  try {
    await emit(ARCADE_MATCH_LOAD_EVENT, payload);
  } catch {
    // ignore if window is not yet created
  }
  try {
    await invoke('open_arcade_game_window', { width: 760, height: 620 });
    window.setTimeout(() => {
      void emit(ARCADE_MATCH_LOAD_EVENT, payload).catch(() => {});
    }, 80);
    return true;
  } catch {
    return false;
  }
}

export async function closeArcadeGameWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('close_arcade_game_window');
  } catch {
    // ignore if already hidden
  }
}

export function subscribeArcadeMatchLoad(
  onLoad: (payload: ArcadePopoutSessionPayload) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<ArcadePopoutSessionPayload>(ARCADE_MATCH_LOAD_EVENT, (event) => {
    const p = event.payload;
    if (p && p.match) {
      saveArcadeMatchPayload(p);
      onLoad(p);
    }
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

// =========================================================================
// STANDALONE COMPARE WINDOW POP-OUT
// =========================================================================

const COMPARE_PAYLOAD_STORAGE_KEY = 'lootwatch_compare_payload_v1';
export const COMPARE_LOAD_EVENT = 'compare-window-load';

export interface CompareWindowPayload {
  baseItem: unknown;
  compareItem: unknown | null;
  overlapStats: boolean;
}

export function isCompareWindowRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('window') === 'compare-window') return true;
    if (isTauriRuntime()) {
      return getCurrentWindow().label === 'compare-window';
    }
  } catch {
    // ignore outside Tauri
  }
  return false;
}

export function saveComparePayload(payload: CompareWindowPayload): void {
  try {
    localStorage.setItem(COMPARE_PAYLOAD_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function loadComparePayload(): CompareWindowPayload | null {
  try {
    const raw = localStorage.getItem(COMPARE_PAYLOAD_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CompareWindowPayload;
  } catch {
    return null;
  }
}

export async function openCompareWindow(payload: CompareWindowPayload): Promise<boolean> {
  saveComparePayload(payload);
  if (!isTauriRuntime()) return false;
  try {
    await emit(COMPARE_LOAD_EVENT, payload);
  } catch {
    // ignore if window not yet ready
  }
  try {
    await invoke('open_compare_window', { width: 380, height: 580 });
    window.setTimeout(() => {
      void emit(COMPARE_LOAD_EVENT, payload).catch(() => {});
    }, 80);
    return true;
  } catch {
    return false;
  }
}

export async function closeCompareWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('close_compare_window');
  } catch {
    // ignore
  }
}

export function subscribeCompareLoad(
  onLoad: (payload: CompareWindowPayload) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<CompareWindowPayload>(COMPARE_LOAD_EVENT, (event) => {
    const p = event.payload;
    if (p && p.baseItem) {
      saveComparePayload(p);
      onLoad(p);
    }
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

export async function emitArcadeRecordsSync(record: ArcadeRecord): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await emit(ARCADE_RECORDS_SYNC_EVENT, record);
  } catch {
    // ignore
  }
}

export function subscribeArcadeRecordsSync(
  onRecord: (record: ArcadeRecord) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<ArcadeRecord>(ARCADE_RECORDS_SYNC_EVENT, (event) => {
    if (event.payload) onRecord(event.payload);
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

// =========================================================================
// PULL-OUT MINI PINNABLE WINDOW (`mini-pin-window`) FOR MAPS & WALKTHROUGHS
// =========================================================================

export const MINI_WINDOW_PAYLOAD_KEY = 'lootwatch_mini_window_payload';
export const MINI_WINDOW_LOAD_EVENT = 'mini-window-load';

export interface MiniWindowPayload {
  type: 'map' | 'walkthrough';
  guideId?: string;
  sectionId?: string;
  stepId?: string;
  mapId?: 'interactive-nyc' | 'interactive-dc';
}

export function isMiniPinWindowRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('window') === 'mini-pin-window') return true;
    if (isTauriRuntime()) {
      return getCurrentWindow().label === 'mini-pin-window';
    }
  } catch {
    // ignore outside Tauri
  }
  return false;
}

export function saveMiniWindowPayload(payload: MiniWindowPayload): void {
  try {
    localStorage.setItem(MINI_WINDOW_PAYLOAD_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage limits
  }
}

export function loadMiniWindowPayload(): MiniWindowPayload | null {
  try {
    const raw = localStorage.getItem(MINI_WINDOW_PAYLOAD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MiniWindowPayload>;
    if (parsed.type === 'map' || parsed.type === 'walkthrough') {
      return {
        type: parsed.type,
        guideId: typeof parsed.guideId === 'string' ? parsed.guideId : undefined,
        sectionId:
          typeof parsed.sectionId === 'string' ? parsed.sectionId : undefined,
        stepId: typeof parsed.stepId === 'string' ? parsed.stepId : undefined,
        mapId:
          parsed.mapId === 'interactive-dc'
            ? 'interactive-dc'
            : parsed.mapId === 'interactive-nyc' || parsed.mapId === 'polar-light'
              ? 'interactive-nyc'
              : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function openMiniPinWindow(
  payload: MiniWindowPayload
): Promise<boolean> {
  saveMiniWindowPayload(payload);
  if (!isTauriRuntime()) return false;
  try {
    await emit(MINI_WINDOW_LOAD_EVENT, payload);
  } catch {
    // ignore if window is not yet created
  }
  try {
    const size =
      payload.type === 'map'
        ? payload.mapId === 'interactive-dc'
          ? { width: 620, height: 332 }
          : { width: 540, height: 402 }
        : { width: 460, height: 480 };
    await invoke('open_mini_pin_window', size);
    // Emit once more after ensuring window exists so an already-mounted viewer switches instantly
    window.setTimeout(() => {
      void emit(MINI_WINDOW_LOAD_EVENT, payload).catch(() => {});
    }, 60);
    return true;
  } catch {
    return false;
  }
}

export async function closeMiniPinWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('close_mini_pin_window');
  } catch {
    try {
      await getCurrentWindow().close();
    } catch {
      // ignore
    }
  }
}

export function subscribeMiniWindowLoad(
  onLoad: (payload: MiniWindowPayload) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<MiniWindowPayload>(MINI_WINDOW_LOAD_EVENT, (event) => {
    const p = event.payload;
    if (p && (p.type === 'map' || p.type === 'walkthrough')) {
      saveMiniWindowPayload(p);
      onLoad(p);
    }
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

/**
 * Subscribes to the main overlay's visibility events (`overlay-visibility-changed`)
 * so `mini-pin-window` hides its top grip bar, opacity slider, and buttons whenever
 * the main LootWatch overlay is hidden (F9 off / game focused).
 */
export function subscribeOverlayVisibilityChanged(
  onChange: (visible: boolean) => void
): () => void {
  if (!isTauriRuntime()) return () => {};
  let unlisten: UnlistenFn | undefined;
  let disposed = false;
  void listen<boolean>('overlay-visibility-changed', (event) => {
    onChange(Boolean(event.payload));
  }).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}
