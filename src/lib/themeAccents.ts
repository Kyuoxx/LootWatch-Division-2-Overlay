import type { CSSProperties } from 'react';
import type { ThemeAccentId } from '../types/lootwatch';

export interface FactionThemePreset {
  id: Exclude<ThemeAccentId, 'custom'>;
  label: string;
  hex: string;
}

export const FACTION_THEME_PRESETS: FactionThemePreset[] = [
  { id: 'shd-orange', label: 'SHD Agent (Orange)', hex: '#FF6B00' },
  { id: 'rogue-crimson', label: 'Rogue Agent (Crimson)', hex: '#EF4444' },
  { id: 'hunter-cyan', label: 'Hunter (Shadow Cyan)', hex: '#06B6D4' },
  { id: 'black-tusk', label: 'Black Tusk (Tactical White/Silver)', hex: '#E2E8F0' },
  { id: 'hyenas', label: 'Hyenas (Neon Magenta/Pink)', hex: '#EC4899' },
  { id: 'outcasts', label: 'Outcasts (Biohazard Lime/Yellow)', hex: '#84CC16' },
  { id: 'true-sons', label: 'True Sons (Military Olive/Amber)', hex: '#D97706' },
  { id: 'cleaners', label: 'Cleaners (Napalm Blaze)', hex: '#F97316' },
];

const FACTION_HEX_MAP: Record<Exclude<ThemeAccentId, 'custom'>, string> = {
  'shd-orange': '#FF6B00',
  'rogue-crimson': '#EF4444',
  'hunter-cyan': '#06B6D4',
  'black-tusk': '#E2E8F0',
  hyenas: '#EC4899',
  outcasts: '#84CC16',
  'true-sons': '#D97706',
  cleaners: '#F97316',
};

export function normalizeThemeAccentId(raw?: string): ThemeAccentId {
  if (!raw) return 'shd-orange';
  if (raw === 'custom') return 'custom';
  if (raw === 'eclipse-emerald') return 'outcasts';
  if (raw in FACTION_HEX_MAP) return raw as Exclude<ThemeAccentId, 'custom'>;
  return 'shd-orange';
}

export function normalizeHexColor(raw?: string, fallback = '#FF6B00'): string {
  if (!raw) return fallback;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  return fallback;
}

export function isValidHexColor(raw: string): boolean {
  const cleaned = raw.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{3}$/.test(cleaned);
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHexColor(hex);
  const intVal = parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

export const FESTIVE_THEME_PALETTE = {
  crimson: '#DC2626',
  pine: '#15803D',
  gold: '#F59E0B',
} as const;

export interface ActiveHolidayPalette {
  primary: string;
  secondary: string;
  accent: string;
}

export interface ResolvedThemeAccent {
  id: ThemeAccentId;
  hex: string;
  softBg: string;
  borderColor: string;
  ringColor: string;
  glowShadow: string;
  scrollThumb: string;
  scrollThumbHover: string;
  cssVars: CSSProperties;
}

export function resolveThemeAccent(
  themeAccent?: ThemeAccentId | string,
  customThemeColor?: string,
  festiveTheme = false,
  holidayPalette?: ActiveHolidayPalette | null,
  colorMode: 'dark' | 'light' = 'dark'
): ResolvedThemeAccent {
  const id = normalizeThemeAccentId(themeAccent);
  const useHoliday = Boolean(festiveTheme || holidayPalette);
  const primary = holidayPalette?.primary ?? FESTIVE_THEME_PALETTE.crimson;
  const secondary = holidayPalette?.secondary ?? FESTIVE_THEME_PALETTE.pine;
  const accent = holidayPalette?.accent ?? FESTIVE_THEME_PALETTE.gold;

  const hex = useHoliday
    ? primary
    : id === 'custom'
      ? normalizeHexColor(customThemeColor, '#FF6B00')
      : FACTION_HEX_MAP[id];

  const { r, g, b } = hexToRgb(hex);
  const sec = hexToRgb(secondary);
  const acc = hexToRgb(accent);
  const isLight = colorMode === 'light';
  const softBg = `rgba(${r}, ${g}, ${b}, ${isLight ? 0.16 : 0.14})`;
  const borderColor = useHoliday
    ? `rgba(${r}, ${g}, ${b}, 0.72)`
    : `rgba(${r}, ${g}, ${b}, 0.68)`;
  const ringColor = useHoliday
    ? `rgba(${acc.r}, ${acc.g}, ${acc.b}, 0.34)`
    : `rgba(${r}, ${g}, ${b}, 0.30)`;
  const glowShadow = useHoliday
    ? `0 0 24px rgba(${r}, ${g}, ${b}, 0.28), 0 0 12px rgba(${sec.r}, ${sec.g}, ${sec.b}, 0.24)`
    : `0 0 24px rgba(${r}, ${g}, ${b}, 0.22)`;
  const scrollThumb = `rgba(${r}, ${g}, ${b}, 0.32)`;
  const scrollThumbHover = `rgba(${r}, ${g}, ${b}, 0.56)`;

  // Rich faction-tinted surfaces & backgrounds (transforms the entire HUD, not just borders)
  const themeBg = isLight
    ? `linear-gradient(165deg, rgba(${r}, ${g}, ${b}, 0.14) 0%, #F1F4F9 36%, #E8EEF5 100%)`
    : `linear-gradient(165deg, rgba(${r}, ${g}, ${b}, 0.18) 0%, #0D1017 34%, #090B10 100%)`;
  const themeSurface = isLight
    ? `rgba(255, 255, 255, 0.88)`
    : `linear-gradient(180deg, rgba(${r}, ${g}, ${b}, 0.08) 0%, rgba(18, 22, 31, 0.94) 100%)`;
  const themeHeaderBg = isLight
    ? `linear-gradient(90deg, rgba(${r}, ${g}, ${b}, 0.22) 0%, rgba(248, 250, 252, 0.96) 65%)`
    : `linear-gradient(90deg, rgba(${r}, ${g}, ${b}, 0.24) 0%, rgba(13, 16, 23, 0.96) 65%)`;
  const themeText = isLight ? '#0F172A' : '#F1F5F9';

  const cssVars = {
    '--accent-color': hex,
    '--accent-soft': softBg,
    '--accent-border': borderColor,
    '--accent-ring': ringColor,
    '--accent-glow': glowShadow,
    '--accent-scroll-thumb': scrollThumb,
    '--accent-scroll-hover': scrollThumbHover,
    '--theme-bg': themeBg,
    '--theme-surface': themeSurface,
    '--theme-header-bg': themeHeaderBg,
    '--theme-text': themeText,
    '--festive-crimson': primary,
    '--festive-pine': secondary,
    '--festive-gold': accent,
    '--holiday-primary': primary,
    '--holiday-secondary': secondary,
    '--holiday-accent': accent,
  } as CSSProperties;

  return {
    id,
    hex,
    softBg,
    borderColor,
    ringColor,
    glowShadow,
    scrollThumb,
    scrollThumbHover,
    cssVars,
  };
}
