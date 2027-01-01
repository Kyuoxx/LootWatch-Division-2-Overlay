import type { CSSProperties } from 'react';
import type { ThemeAccentId } from '../types/lootwatch';

export interface FactionThemePreset {
  id: Exclude<ThemeAccentId, 'custom'>;
  label: string;
  hex: string;
  secondaryHex: string;
  baseHex: string;
}

export const FACTION_THEME_PRESETS: FactionThemePreset[] = [
  { id: 'shd-orange', label: 'SHD Agent', hex: '#FF6B00', secondaryHex: '#F59E0B', baseHex: '#110D0A' },
  { id: 'rogue-crimson', label: 'Rogue Agent', hex: '#EF4444', secondaryHex: '#7F1D1D', baseHex: '#14090B' },
  { id: 'hunter-cyan', label: 'Hunter', hex: '#06B6D4', secondaryHex: '#0EA5E9', baseHex: '#071116' },
  { id: 'black-tusk', label: 'Black Tusk', hex: '#E2E8F0', secondaryHex: '#64748B', baseHex: '#0E1117' },
  { id: 'hyenas', label: 'Hyenas', hex: '#EC4899', secondaryHex: '#8B5CF6', baseHex: '#140A16' },
  { id: 'outcasts', label: 'Outcasts', hex: '#84CC16', secondaryHex: '#EAB308', baseHex: '#0C1209' },
  { id: 'true-sons', label: 'True Sons', hex: '#D97706', secondaryHex: '#65A30D', baseHex: '#0F120C' },
  { id: 'cleaners', label: 'Cleaners', hex: '#F97316', secondaryHex: '#DC2626', baseHex: '#140B07' },
];

export const FACTION_PRESET_MAP: Record<Exclude<ThemeAccentId, 'custom'>, FactionThemePreset> =
  Object.fromEntries(FACTION_THEME_PRESETS.map((p) => [p.id, p])) as Record<
    Exclude<ThemeAccentId, 'custom'>,
    FactionThemePreset
  >;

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

const CLASSIC_STORAGE_KEY = 'lootwatch_classic_default_v1';

export function isClassicDefaultTheme(): boolean {
  try {
    return localStorage.getItem(CLASSIC_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setClassicDefaultTheme(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.setItem(CLASSIC_STORAGE_KEY, 'true');
    } else {
      localStorage.removeItem(CLASSIC_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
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

  const factionPreset = !useHoliday && id !== 'custom' ? FACTION_PRESET_MAP[id] : null;
  const secondaryHex = useHoliday
    ? secondary
    : factionPreset
      ? factionPreset.secondaryHex
      : hex;
  const baseHex = factionPreset ? factionPreset.baseHex : '#0D0F14';
  const secFaction = hexToRgb(secondaryHex);
  const baseRgb = hexToRgb(baseHex);

  // Rich dual-tone faction gradients & base surfaces (every faction has its own distinct identity)
  const themeBg = isLight
    ? `linear-gradient(165deg, rgba(${r}, ${g}, ${b}, 0.12) 0%, #F4F6FA 32%, rgba(${secFaction.r}, ${secFaction.g}, ${secFaction.b}, 0.08) 100%)`
    : `linear-gradient(160deg, rgba(${r}, ${g}, ${b}, 0.22) 0%, ${baseHex} 38%, rgba(${secFaction.r}, ${secFaction.g}, ${secFaction.b}, 0.12) 100%)`;
  const themeSurface = isLight
    ? `rgba(255, 255, 255, 0.94)`
    : `linear-gradient(180deg, rgba(${r}, ${g}, ${b}, 0.10) 0%, rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, 0.94) 100%)`;
  const themeHeaderBg = isLight
    ? `linear-gradient(90deg, rgba(${r}, ${g}, ${b}, 0.16) 0%, rgba(${secFaction.r}, ${secFaction.g}, ${secFaction.b}, 0.08) 55%, #FFFFFF 100%)`
    : `linear-gradient(90deg, rgba(${r}, ${g}, ${b}, 0.28) 0%, rgba(${secFaction.r}, ${secFaction.g}, ${secFaction.b}, 0.12) 55%, rgba(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}, 0.96) 100%)`;
  const themeText = isLight ? '#0F172A' : '#F1F5F9';

  const cssVars = {
    '--accent-color': hex,
    '--accent-secondary': secondaryHex,
    '--theme-base-hex': baseHex,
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
