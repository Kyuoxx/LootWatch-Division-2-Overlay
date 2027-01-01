export type ToastScale = 0.85 | 1 | 1.15;
export type NavSide = 'left' | 'right';
export type NavSize = 'compact' | 'standard' | 'large';
export type OverlayAnchor = 'top-left' | 'top-right';

export const TOAST_SCALE_KEY = 'lootwatch_toast_scale_v1';
export const NAV_SIDE_KEY = 'lootwatch_nav_side_v1';
export const NAV_SIZE_KEY = 'lootwatch_nav_size_v1';
export const OVERLAY_ANCHOR_KEY = 'lootwatch_overlay_anchor_v1';
export const OVERLAY_DOCK_WIDTH_KEY = 'lootwatch_dock_width_v1';
export const OVERLAY_TASKBAR_WIDTH_KEY = 'lootwatch_taskbar_width_v1';
export const UI_CUSTOM_EVENT = 'lootwatch-ui-custom-changed';

export function readToastScale(): ToastScale {
  try {
    const raw = Number(localStorage.getItem(TOAST_SCALE_KEY));
    if (raw === 0.85 || raw === 1 || raw === 1.15) return raw;
  } catch {
    // ignore
  }
  return 1;
}

export function saveToastScale(scale: ToastScale): void {
  try {
    localStorage.setItem(TOAST_SCALE_KEY, String(scale));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readNavSide(): NavSide {
  try {
    return localStorage.getItem(NAV_SIDE_KEY) === 'right' ? 'right' : 'left';
  } catch {
    return 'left';
  }
}

export function saveNavSide(side: NavSide): void {
  try {
    localStorage.setItem(NAV_SIDE_KEY, side);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readNavSize(): NavSize {
  try {
    const raw = localStorage.getItem(NAV_SIZE_KEY);
    if (raw === 'compact' || raw === 'standard' || raw === 'large') return raw;
  } catch {
    // ignore
  }
  return 'standard';
}

export function saveNavSize(size: NavSize): void {
  try {
    localStorage.setItem(NAV_SIZE_KEY, size);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readOverlayAnchor(): OverlayAnchor {
  try {
    const raw = localStorage.getItem(OVERLAY_ANCHOR_KEY);
    if (raw === 'top-left' || raw === 'top-right') {
      return raw;
    }
    if (raw === 'bottom-right') return 'top-right';
  } catch {
    // ignore
  }
  return 'top-left';
}

export function saveOverlayAnchor(anchor: OverlayAnchor): void {
  try {
    localStorage.setItem(OVERLAY_ANCHOR_KEY, anchor);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readDockWidth(): number {
  try {
    const raw = Number(localStorage.getItem(OVERLAY_DOCK_WIDTH_KEY));
    if (Number.isFinite(raw) && raw >= 580 && raw <= 820) return Math.round(raw);
  } catch {
    // ignore
  }
  return 670;
}

export function saveDockWidth(width: number): void {
  try {
    const clamped = Math.round(Math.min(820, Math.max(580, width)));
    localStorage.setItem(OVERLAY_DOCK_WIDTH_KEY, String(clamped));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readTaskbarWidth(): number {
  try {
    const raw = Number(localStorage.getItem(OVERLAY_TASKBAR_WIDTH_KEY));
    if (Number.isFinite(raw) && raw >= 760 && raw <= 2200) return Math.round(raw);
  } catch {
    // ignore
  }
  return 1280;
}

export type ToastCorner = 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
export type TickerMode = 'scroll' | 'static' | 'hidden';
export type AfkMinutes = 0 | 3 | 5 | 10;

export const TOAST_CORNER_KEY = 'lootwatch_toast_corner_v1';
export const TICKER_MODE_KEY = 'lootwatch_ticker_mode_v1';
export const AFK_MINUTES_KEY = 'lootwatch_afk_minutes_v1';
export const CUSTOM_HEX_PRESETS_KEY = 'lootwatch_custom_hex_presets_v1';

export function readToastCorner(): ToastCorner {
  try {
    const raw = localStorage.getItem(TOAST_CORNER_KEY);
    if (raw === 'top-right' || raw === 'bottom-right' || raw === 'top-left' || raw === 'bottom-left') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'top-right';
}

export function saveToastCorner(corner: ToastCorner): void {
  try {
    localStorage.setItem(TOAST_CORNER_KEY, corner);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readTickerMode(): TickerMode {
  try {
    const raw = localStorage.getItem(TICKER_MODE_KEY);
    if (raw === 'scroll' || raw === 'static' || raw === 'hidden') return raw;
  } catch {
    // ignore
  }
  return 'scroll';
}

export function saveTickerMode(mode: TickerMode): void {
  try {
    localStorage.setItem(TICKER_MODE_KEY, mode);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readAfkMinutes(): AfkMinutes {
  try {
    const raw = Number(localStorage.getItem(AFK_MINUTES_KEY));
    if (raw === 0 || raw === 3 || raw === 5 || raw === 10) return raw;
  } catch {
    // ignore
  }
  return 5;
}

export function saveAfkMinutes(mins: AfkMinutes): void {
  try {
    localStorage.setItem(AFK_MINUTES_KEY, String(mins));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export interface SavedCustomTheme {
  id: string;
  name: string;
  accent: string;
  base: string;
}

export const CUSTOM_BASE_COLOR_KEY = 'lootwatch_custom_base_color_v1';
export const SAVED_CUSTOM_THEMES_KEY = 'lootwatch_saved_custom_themes_v1';

export function readCustomBaseColor(): string {
  try {
    const raw = localStorage.getItem(CUSTOM_BASE_COLOR_KEY);
    if (raw && /^#[0-9a-f]{6}$/i.test(raw)) return raw.toUpperCase();
  } catch {
    // ignore
  }
  return '#0D0F14';
}

export function saveCustomBaseColor(hex: string): void {
  const clean = hex.trim().toUpperCase();
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  try {
    localStorage.setItem(CUSTOM_BASE_COLOR_KEY, clean);
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
}

export function readSavedCustomThemes(): SavedCustomTheme[] {
  try {
    const raw = localStorage.getItem(SAVED_CUSTOM_THEMES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      return arr
        .filter(
          (v): v is SavedCustomTheme =>
            v &&
            typeof v.id === 'string' &&
            typeof v.name === 'string' &&
            typeof v.accent === 'string' &&
            typeof v.base === 'string'
        )
        .slice(0, 12);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveNamedCustomTheme(
  name: string,
  accent: string,
  base: string
): SavedCustomTheme[] {
  const cleanName = name.trim().slice(0, 28) || 'Custom Theme';
  const cleanAccent = /^#[0-9a-f]{6}$/i.test(accent.trim()) ? accent.trim().toUpperCase() : '#FF6B00';
  const cleanBase = /^#[0-9a-f]{6}$/i.test(base.trim()) ? base.trim().toUpperCase() : '#0D0F14';
  const existing = readSavedCustomThemes();
  const next: SavedCustomTheme[] = [
    { id: `${Date.now()}`, name: cleanName, accent: cleanAccent, base: cleanBase },
    ...existing.filter((t) => t.name.toLowerCase() !== cleanName.toLowerCase()),
  ].slice(0, 12);
  try {
    localStorage.setItem(SAVED_CUSTOM_THEMES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
  return next;
}

export function deleteSavedCustomTheme(id: string): SavedCustomTheme[] {
  const next = readSavedCustomThemes().filter((t) => t.id !== id);
  try {
    localStorage.setItem(SAVED_CUSTOM_THEMES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
  return next;
}

export function readCustomHexPresets(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_HEX_PRESETS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      return arr.filter((v): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)).slice(0, 3);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveCustomHexPreset(hex: string): string[] {
  const normalized = hex.trim().toUpperCase();
  if (!/^#[0-9A-F]{6}$/.test(normalized)) return readCustomHexPresets();
  const next = [normalized, ...readCustomHexPresets().filter((h) => h.toUpperCase() !== normalized)].slice(0, 3);
  try {
    localStorage.setItem(CUSTOM_HEX_PRESETS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(UI_CUSTOM_EVENT));
  } catch {
    // ignore
  }
  return next;
}

export function resetAllVisualDefaults(): void {
  try {
    saveOverlayAnchor('top-left');
    saveDockWidth(670);
    saveToastScale(1);
    saveToastCorner('top-right');
    saveTickerMode('scroll');
  } catch {
    // ignore
  }
}
