export type ToastScale = 0.85 | 1 | 1.15;
export type NavSide = 'left' | 'right';
export type NavSize = 'compact' | 'standard' | 'large';
export type OverlayAnchor =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export const TOAST_SCALE_KEY = 'lootwatch_toast_scale_v1';
export const NAV_SIDE_KEY = 'lootwatch_nav_side_v1';
export const NAV_SIZE_KEY = 'lootwatch_nav_size_v1';
export const OVERLAY_ANCHOR_KEY = 'lootwatch_overlay_anchor_v1';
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
    if (
      raw === 'top-left' ||
      raw === 'top-center' ||
      raw === 'top-right' ||
      raw === 'bottom-left' ||
      raw === 'bottom-center' ||
      raw === 'bottom-right'
    ) {
      return raw;
    }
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
