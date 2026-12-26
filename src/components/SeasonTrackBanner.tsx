import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Flame,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { POLAR_LIGHT_END_UTC_MS } from '../lib/resetTimers';

type TimelineFilter = 'all' | 'ongoing' | 'upcoming' | 'updates';

interface SeasonTimelineEvent {
  id: string;
  title: string;
  startUtcMs: number;
  endUtcMs: number;
  summary: string;
  tag: string;
  isUpdate?: boolean;
  shortLabel?: string;
}

/**
 * Year 8 Season 4 (Spearfall) end timestamp — anchored to the live in-game timer
 * ("Ends in 11w 3d 16h" observed on 2026-12-25 07:17 AM PST -> Tue 2027-03-16 08:00 UTC reset).
 */
export const CURRENT_SEASON_NAME = 'Year 8 Season 4 · Spearfall';
export const CURRENT_SEASON_END_UTC_MS = Date.UTC(2027, 2, 16, 8, 0, 0);

function formatDurationCompact(ms: number): string {
  if (ms <= 0) return 'Ended';
  const totalMinutes = Math.floor(ms / 60_000);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  const hours = totalHours % 24;
  if (weeks > 0) return `${weeks}w ${days}d ${hours}h`;
  const mins = totalMinutes % 60;
  return `${days}d ${hours}h ${mins}m`;
}

function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatLocalDateTime(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const SEASON_EVENTS: SeasonTimelineEvent[] = [
  {
    id: '3x-shd-xp',
    title: '3× SHD XP Boost Event',
    shortLabel: '3× SHD XP',
    startUtcMs: Date.UTC(2026, 11, 22, 8, 0, 0),
    endUtcMs: Date.UTC(2026, 11, 29, 8, 0, 0),
    summary:
      'Earn triple SHD XP across open-world activities, missions, Classified Assignments, and Dark Zone landmarks to level your SHD Watch fast.',
    tag: '3× XP',
  },
  {
    id: 'polar-light-event',
    title: 'Polar Light Event',
    shortLabel: 'Polar Light',
    startUtcMs: Date.UTC(2026, 11, 17, 8, 0, 0),
    endUtcMs: POLAR_LIGHT_END_UTC_MS,
    summary:
      'Winter Global Event in Lower Manhattan — hunt down all 20 Polarizers (tracked on the NYC Map) for seasonal caches and rewards.',
    tag: 'LIVE EVENT',
  },
  {
    id: 'holiday-projects',
    title: 'Holiday Projects',
    shortLabel: 'Holiday Projects',
    startUtcMs: Date.UTC(2026, 11, 24, 8, 0, 0),
    endUtcMs: Date.UTC(2027, 0, 7, 8, 0, 0),
    summary:
      'Limited-time holiday project chains awarding seasonal gear, apparel caches, and festive rewards.',
    tag: 'PROJECTS',
  },
  {
    id: 'tech-overdrive',
    title: 'Tech Overdrive',
    startUtcMs: Date.UTC(2026, 11, 29, 8, 0, 0),
    endUtcMs: Date.UTC(2027, 0, 5, 8, 0, 0),
    summary:
      '+3 Skill Tiers, +50% Skill Damage, +50% Skill Duration, +25% Skill Health, and +25% Skill Haste active globally.',
    tag: 'MODIFIER',
  },
  {
    id: 'prototype-surge',
    title: 'Prototype Surge',
    startUtcMs: Date.UTC(2027, 0, 5, 8, 0, 0),
    endUtcMs: Date.UTC(2027, 0, 12, 8, 0, 0),
    summary: 'Double Prototype Credits and Prototype Core drops all week.',
    tag: '2× PROTO',
  },
  {
    id: 'expertise-surge',
    title: 'Expertise Surge',
    startUtcMs: Date.UTC(2027, 0, 12, 8, 0, 0),
    endUtcMs: Date.UTC(2027, 0, 19, 8, 0, 0),
    summary: 'Double materials earned for Expertise and Proficiency upgrades.',
    tag: '2× MATS',
  },
  {
    id: 'season-pass-xp-boost',
    title: '3× Season Pass XP Boost',
    startUtcMs: Date.UTC(2027, 0, 19, 8, 0, 0),
    endUtcMs: Date.UTC(2027, 0, 26, 8, 0, 0),
    summary: 'Triple Season Pass XP to fast-track your remaining Year 8 Season 4 track tiers.',
    tag: '3× PASS XP',
  },
  {
    id: 'tuy8s4-1-update',
    title: 'Title Update TUY8S4.1',
    startUtcMs: Date.UTC(2026, 11, 17, 8, 0, 0),
    endUtcMs: CURRENT_SEASON_END_UTC_MS,
    summary:
      'Current live client build with Year 8 Season 4 Spearfall content, seasonal event support, and stability updates.',
    tag: 'PATCH',
    isUpdate: true,
  },
  {
    id: 'mid-season-update',
    title: 'Year 8 Season 4 Mid-Season Patch',
    startUtcMs: Date.UTC(2027, 0, 26, 8, 0, 0),
    endUtcMs: CURRENT_SEASON_END_UTC_MS,
    summary:
      'Expected mid-season balance pass, bug fixes, and final wave of Manhunt targets leading into the finale.',
    tag: 'UPDATE',
    isUpdate: true,
  },
];

interface SeasonTrackBannerProps {
  compact?: boolean;
  isOverlayVisible?: boolean;
}

export function SeasonTrackBanner({
  compact = false,
  isOverlayVisible = true,
}: SeasonTrackBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isOverlayVisible) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, [isOverlayVisible]);

  const classified = useMemo(() => {
    return SEASON_EVENTS.map((ev) => {
      const status: 'ongoing' | 'upcoming' | 'updates' = ev.isUpdate
        ? 'updates'
        : nowMs >= ev.startUtcMs && nowMs < ev.endUtcMs
          ? 'ongoing'
          : 'upcoming';
      const isLive = nowMs >= ev.startUtcMs && nowMs < ev.endUtcMs;
      const isEnded = nowMs >= ev.endUtcMs;
      return { ...ev, status, isLive, isEnded };
    }).filter((ev) => !ev.isEnded);
  }, [nowMs]);

  const ongoingEvents = useMemo(
    () => classified.filter((ev) => ev.status === 'ongoing'),
    [classified]
  );

  const seasonRemaining = formatDurationCompact(CURRENT_SEASON_END_UTC_MS - nowMs);
  const seasonEndDateStr = useMemo(
    () => formatLocalDateTime(CURRENT_SEASON_END_UTC_MS),
    []
  );

  const counts = useMemo(
    () => ({
      ongoing: classified.filter((e) => e.status === 'ongoing').length,
      upcoming: classified.filter((e) => e.status === 'upcoming').length,
      updates: classified.filter((e) => e.status === 'updates').length,
    }),
    [classified]
  );

  const visibleEntries = useMemo(() => {
    if (filter === 'all') return classified;
    return classified.filter((e) => e.status === filter);
  }, [classified, filter]);

  return (
    <section
      aria-label="Season Track & Event Timeline"
      className="relative rounded-md border border-sky-200/35 bg-gradient-to-br from-[#162233] via-[#101824] to-[#0C121C] shadow-[inset_0_1px_0_rgba(224,242,254,0.22)] overflow-hidden"
    >
      {/* Subtle Spearfall Winter Frost / White Tusk accent bar */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-sky-200/80 via-white/90 to-cyan-300/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-6 w-32 h-32 rounded-full bg-sky-300/12 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-6 w-28 h-28 rounded-full bg-cyan-200/8 blur-2xl"
      />
      {/* Top Clickable Season Banner */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`relative z-10 w-full text-left flex items-center justify-between gap-2.5 transition-colors hover:bg-white/[0.04] ${
          compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-bold text-white tracking-tight truncate">
                {CURRENT_SEASON_NAME}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--accent-color)]/20 border border-[var(--accent-color)]/50 text-[8.5px] font-bold uppercase tracking-wider text-[var(--accent-color)] shrink-0">
                Ongoing
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[9.5px] font-mono tabular-nums text-amber-200 shrink-0">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{seasonRemaining}</span>
            </span>
          </div>

          {/* Live Ongoing Event Badges (e.g. 3× SHD XP, Polar Light, Holiday Projects) */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {ongoingEvents.map((ev) => (
              <span
                key={ev.id}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-semibold ${
                  ev.id === '3x-shd-xp'
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                }`}
              >
                {ev.id === '3x-shd-xp' ? (
                  <Zap className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                )}
                <span>{ev.shortLabel || ev.title}</span>
              </span>
            ))}
          </div>

          <div className="text-[9.5px] text-slate-400">
            Season Ends: <span className="text-slate-300">{seasonEndDateStr}</span>
            <span className="text-slate-500 ml-1.5">· Click for full timeline</span>
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[var(--accent-color)] shrink-0 transition-transform duration-150 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Expandable Update & Event Timeline Pullout */}
      {expanded && (
        <div className="border-t border-white/10 bg-[#0C1018] p-2.5 space-y-2.5">
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { id: 'all', label: `All (${classified.length})` },
                { id: 'ongoing', label: `Ongoing (${counts.ongoing})` },
                { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
                { id: 'updates', label: `Updates (${counts.updates})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                  filter === tab.id
                    ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/60 text-white'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <ol className="relative space-y-2 pl-4 border-l border-white/15 ml-1.5 max-h-80 overflow-y-auto hud-scroll pr-1">
            {visibleEntries.map((entry) => {
              const dotClass =
                entry.status === 'ongoing'
                  ? 'bg-emerald-400 border-emerald-200/80'
                  : entry.status === 'upcoming'
                    ? 'bg-amber-400 border-amber-200/80'
                    : 'bg-sky-400 border-sky-200/80';
              const badgeClass =
                entry.status === 'ongoing'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                  : entry.status === 'upcoming'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                    : 'bg-sky-500/15 text-sky-300 border-sky-400/35';
              const Icon =
                entry.status === 'ongoing'
                  ? Flame
                  : entry.status === 'upcoming'
                    ? Calendar
                    : Wrench;

              const dateLine = entry.isUpdate
                ? `${entry.isLive ? 'Live since' : 'Expected'} ${formatShortDate(entry.startUtcMs)}`
                : entry.isLive
                  ? `Live now · Ends in ${formatDurationCompact(entry.endUtcMs - nowMs)} (${formatShortDate(entry.endUtcMs)})`
                  : `${formatShortDate(entry.startUtcMs)} – ${formatShortDate(entry.endUtcMs)} · Starts in ${formatDurationCompact(entry.startUtcMs - nowMs)}`;

              return (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[21px] top-2 w-2.5 h-2.5 rounded-full border ${dotClass}`}
                  />
                  <div className="p-2 rounded bg-[#141926] border border-white/10 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Icon className="w-3 h-3 text-slate-300 shrink-0" aria-hidden="true" />
                        <span className="text-[11px] font-semibold text-white truncate">
                          {entry.title}
                        </span>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[8px] font-bold uppercase tracking-wider shrink-0 ${badgeClass}`}
                      >
                        {entry.tag}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-mono text-slate-400">
                      {dateLine}
                    </div>
                    <p className="text-[10px] text-slate-300 leading-snug">
                      {entry.summary}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
