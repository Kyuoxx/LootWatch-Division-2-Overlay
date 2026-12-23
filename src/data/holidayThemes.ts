export type HolidayThemeId =
  | 'christmas'
  | 'new-year'
  | 'valentines'
  | 'anniversary'
  | 'independence'
  | 'halloween'
  | 'thanksgiving';

export type HolidayThemeOverride = 'auto' | HolidayThemeId;

export type HolidayParticleEffect =
  | 'snow'
  | 'sparkles'
  | 'hearts'
  | 'shd-embers'
  | 'fireworks'
  | 'spooky'
  | 'leaves';

export type HolidayEdgeStyle = 'string-lights' | 'glow-bar' | 'beacon';

export interface HolidayThemeDefinition {
  id: HolidayThemeId;
  shortName: string;
  label: string;
  dateRangeLabel: string;
  /** Inclusive calendar start (month 1-12, day 1-31) */
  startMonth: number;
  startDay: number;
  /** Inclusive calendar end (month 1-12, day 1-31; may wrap across year end) */
  endMonth: number;
  endDay: number;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  effect: HolidayParticleEffect;
  effectSummary: string;
  edgeStyle: HolidayEdgeStyle;
  wireColor: string;
  greetings: string[];
}

export const HOLIDAY_THEMES: HolidayThemeDefinition[] = [
  {
    id: 'christmas',
    shortName: 'Christmas',
    label: 'Christmas / Winter Holidays',
    dateRangeLabel: 'Dec 1 – Dec 28',
    startMonth: 12,
    startDay: 1,
    endMonth: 12,
    endDay: 28,
    colors: {
      primary: '#DC2626',
      secondary: '#15803D',
      accent: '#F59E0B',
    },
    effect: 'snow',
    effectSummary: 'Falling snow & twinkling holiday lights',
    edgeStyle: 'string-lights',
    wireColor: 'rgba(21, 128, 61, 0.72)',
    greetings: [
      'Merry Christmas & Happy Hunting, {name}',
      'Cozy Night to Grind, {name}',
      'Silent Night, Deadly Agent — {name}',
    ],
  },
  {
    id: 'new-year',
    shortName: "New Year's",
    label: "New Year's Celebration",
    dateRangeLabel: 'Dec 29 – Jan 5',
    startMonth: 12,
    startDay: 29,
    endMonth: 1,
    endDay: 5,
    colors: {
      primary: '#FACC15',
      secondary: '#3B82F6',
      accent: '#F8FAFC',
    },
    effect: 'sparkles',
    effectSummary: 'Rising champagne sparkles & gold lights',
    edgeStyle: 'string-lights',
    wireColor: 'rgba(250, 204, 21, 0.48)',
    greetings: [
      'Happy New Year, {name} — New Gear Awaits',
      'Ringing In the Grind, {name}',
    ],
  },
  {
    id: 'valentines',
    shortName: "Valentine's",
    label: "Valentine's / Rogue Love",
    dateRangeLabel: 'Feb 10 – Feb 16',
    startMonth: 2,
    startDay: 10,
    endMonth: 2,
    endDay: 16,
    colors: {
      primary: '#F43F5E',
      secondary: '#EC4899',
      accent: '#FDA4AF',
    },
    effect: 'hearts',
    effectSummary: 'Drifting pixel hearts, petals & crimson glow',
    edgeStyle: 'glow-bar',
    wireColor: 'rgba(244, 63, 94, 0.65)',
    greetings: [
      'No Love in the Dark Zone, {name}',
      'Locked On Target, {name}',
    ],
  },
  {
    id: 'anniversary',
    shortName: 'Div 2 Anniversary',
    label: 'The Division 2 Launch Anniversary',
    dateRangeLabel: 'Mar 8 – Mar 18',
    startMonth: 3,
    startDay: 8,
    endMonth: 3,
    endDay: 18,
    colors: {
      primary: '#FF6B00',
      secondary: '#F59E0B',
      accent: '#F8FAFC',
    },
    effect: 'shd-embers',
    effectSummary: 'Rising SHD embers & beacon edge glow',
    edgeStyle: 'beacon',
    wireColor: 'rgba(255, 107, 0, 0.72)',
    greetings: [
      'Happy Division 2 Anniversary, {name}',
      'Celebrating Years of the SHD, {name}',
    ],
  },
  {
    id: 'independence',
    shortName: '4th of July',
    label: 'Independence / Summer Ops',
    dateRangeLabel: 'Jul 1 – Jul 6',
    startMonth: 7,
    startDay: 1,
    endMonth: 7,
    endDay: 6,
    colors: {
      primary: '#EF4444',
      secondary: '#2563EB',
      accent: '#F8FAFC',
    },
    effect: 'fireworks',
    effectSummary: 'Subtle skyburst sparkles & patriotic lights',
    edgeStyle: 'string-lights',
    wireColor: 'rgba(37, 99, 235, 0.62)',
    greetings: [
      'Fireworks in D.C., {name}',
      'Summer Patrol Ready, {name}',
    ],
  },
  {
    id: 'halloween',
    shortName: 'Halloween',
    label: 'Halloween / Outbreak',
    dateRangeLabel: 'Oct 20 – Nov 2',
    startMonth: 10,
    startDay: 20,
    endMonth: 11,
    endDay: 2,
    colors: {
      primary: '#F97316',
      secondary: '#84CC16',
      accent: '#9333EA',
    },
    effect: 'spooky',
    effectSummary: 'Floating ember wisps, mist & haunted lights',
    edgeStyle: 'string-lights',
    wireColor: 'rgba(147, 51, 234, 0.65)',
    greetings: [
      'Happy Halloween, {name} — Watch the Shadows',
      'Hunters Are Out Tonight, {name}',
    ],
  },
  {
    id: 'thanksgiving',
    shortName: 'Thanksgiving',
    label: 'Thanksgiving / Autumn Harvest',
    dateRangeLabel: 'Nov 21 – Nov 30',
    startMonth: 11,
    startDay: 21,
    endMonth: 11,
    endDay: 30,
    colors: {
      primary: '#D97706',
      secondary: '#EA580C',
      accent: '#EAB308',
    },
    effect: 'leaves',
    effectSummary: 'Falling autumn leaves & warm amber glow',
    edgeStyle: 'glow-bar',
    wireColor: 'rgba(217, 119, 6, 0.68)',
    greetings: [
      'Grateful for the Squad, {name}',
      'Harvesting God-Rolls, {name}',
    ],
  },
];

export const HOLIDAY_THEME_MAP: Record<HolidayThemeId, HolidayThemeDefinition> =
  HOLIDAY_THEMES.reduce(
    (acc, theme) => {
      acc[theme.id] = theme;
      return acc;
    },
    {} as Record<HolidayThemeId, HolidayThemeDefinition>
  );

export function getHolidayThemeById(id?: HolidayThemeId | null): HolidayThemeDefinition | null {
  if (!id) return null;
  return HOLIDAY_THEME_MAP[id] ?? null;
}

function monthDayKey(month: number, day: number): number {
  return month * 100 + day;
}

function isDateWithinRange(date: Date, theme: HolidayThemeDefinition): boolean {
  const current = monthDayKey(date.getMonth() + 1, date.getDate());
  const start = monthDayKey(theme.startMonth, theme.startDay);
  const end = monthDayKey(theme.endMonth, theme.endDay);

  if (start <= end) {
    return current >= start && current <= end;
  }
  // Cross-year range (e.g., Dec 29 – Jan 5)
  return current >= start || current <= end;
}

/**
 * Detects whether the user's current local date falls inside one of the 7 holiday/anniversary windows.
 */
export function detectCalendarHolidayTheme(
  date: Date = new Date()
): HolidayThemeDefinition | null {
  for (const theme of HOLIDAY_THEMES) {
    if (isDateWithinRange(date, theme)) {
      return theme;
    }
  }
  return null;
}

/**
 * Returns the nearest upcoming holiday theme (used when manually toggling "Festive?" off-season).
 */
export function getNearestUpcomingHolidayTheme(
  date: Date = new Date()
): HolidayThemeDefinition {
  const active = detectCalendarHolidayTheme(date);
  if (active) return active;

  const todayMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  let bestTheme = HOLIDAY_THEMES[0];
  let bestDiff = Number.POSITIVE_INFINITY;

  for (const theme of HOLIDAY_THEMES) {
    let candidate = new Date(date.getFullYear(), theme.startMonth - 1, theme.startDay).getTime();
    if (candidate < todayMidnight) {
      candidate = new Date(date.getFullYear() + 1, theme.startMonth - 1, theme.startDay).getTime();
    }
    const diff = candidate - todayMidnight;
    if (diff < bestDiff) {
      bestDiff = diff;
      bestTheme = theme;
    }
  }

  return bestTheme;
}

/**
 * Resolves the active holiday theme taking Developer Settings preview override into account.
 */
export function resolveEffectiveHolidayTheme(params: {
  festiveTheme?: boolean;
  override?: HolidayThemeOverride;
  date?: Date;
}): HolidayThemeDefinition | null {
  const now = params.date ?? new Date();
  if (params.override && params.override !== 'auto') {
    return HOLIDAY_THEME_MAP[params.override] ?? null;
  }
  if (!params.festiveTheme) {
    return null;
  }
  return detectCalendarHolidayTheme(now) ?? getNearestUpcomingHolidayTheme(now);
}

/**
 * Picks a contextual greeting for the active holiday theme, personalizing `{name}`.
 */
export function getHolidayGreeting(
  theme: HolidayThemeDefinition,
  date: Date = new Date(),
  recipient = 'Agent'
): string {
  const name = recipient.trim() || 'Agent';
  const templates = theme.greetings;
  if (templates.length === 0) {
    return `Happy Holidays, ${name}`;
  }
  const hour = date.getHours();
  let idx = 0;
  if (templates.length >= 3) {
    idx = hour >= 5 && hour < 14 ? 0 : hour >= 14 && hour < 22 ? 1 : 2;
  } else if (templates.length === 2) {
    idx = hour >= 5 && hour < 18 ? 0 : 1;
  }
  return templates[idx].replace(/\{name\}/g, name);
}

/**
 * Milliseconds until the next local midnight (+2s safety buffer) so calendar holidays
 * automatically transition right when a holiday window starts or ends.
 */
export function msUntilNextLocalMidnight(date: Date = new Date()): number {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 2, 0);
  return Math.max(5_000, next.getTime() - date.getTime());
}
