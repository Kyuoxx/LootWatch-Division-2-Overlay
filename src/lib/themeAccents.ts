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
  festiveTheme = false
): ResolvedThemeAccent {
  const id = normalizeThemeAccentId(themeAccent);
  const hex = festiveTheme
    ? FESTIVE_THEME_PALETTE.crimson
    : id === 'custom'
      ? normalizeHexColor(customThemeColor, '#FF6B00')
      : FACTION_HEX_MAP[id];

  const { r, g, b } = hexToRgb(hex);
  const softBg = `rgba(${r}, ${g}, ${b}, 0.14)`;
  const borderColor = festiveTheme
    ? 'rgba(220, 38, 38, 0.72)'
    : `rgba(${r}, ${g}, ${b}, 0.68)`;
  const ringColor = festiveTheme
    ? 'rgba(245, 158, 11, 0.34)'
    : `rgba(${r}, ${g}, ${b}, 0.30)`;
  const glowShadow = festiveTheme
    ? '0 0 24px rgba(220, 38, 38, 0.28), 0 0 12px rgba(21, 128, 61, 0.22)'
    : `0 0 24px rgba(${r}, ${g}, ${b}, 0.22)`;
  const scrollThumb = `rgba(${r}, ${g}, ${b}, 0.32)`;
  const scrollThumbHover = `rgba(${r}, ${g}, ${b}, 0.56)`;

  const cssVars = {
    '--accent-color': hex,
    '--accent-soft': softBg,
    '--accent-border': borderColor,
    '--accent-ring': ringColor,
    '--accent-glow': glowShadow,
    '--accent-scroll-thumb': scrollThumb,
    '--accent-scroll-hover': scrollThumbHover,
    '--festive-crimson': FESTIVE_THEME_PALETTE.crimson,
    '--festive-pine': FESTIVE_THEME_PALETTE.pine,
    '--festive-gold': FESTIVE_THEME_PALETTE.gold,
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
