import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Flame,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  getPolarLightEventCountdown,
  POLAR_LIGHT_END_UTC_MS,
} from '../lib/resetTimers';

type TimelineFilter = 'all' | 'ongoing' | 'upcoming' | 'updates';

interface SeasonTimelineEntry {
  id: string;
  kind: 'ongoing' | 'upcoming' | 'updates';
  title: string;
  windowLabel: string;
  summary: string;
  tag?: string;
}

/**
 * Year 8 Season 4 end timestamp — anchored to the live in-game timer
 * ("Ends in 11w 3d 16h" observed on 2026-12-25 07:17 AM PST -> Tue 2027-03-16 08:00 UTC reset).
 */
export const CURRENT_SEASON_NAME = 'Year 8 Season 4';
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

function formatLocalDateTime(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const SEASON_TIMELINE_ENTRIES: SeasonTimelineEntry[] = [
  {
    id: 'polar-light-event',
    kind: 'ongoing',
    title: 'Polar Light Event',
    windowLabel: `Ends ${formatLocalDateTime(POLAR_LIGHT_END_UTC_MS)}`,
    summary:
      'Active seasonal event in Lower Manhattan — locate all 20 Polarizers (tracked on the NYC Map) for event caches & rewards.',
    tag: 'LIVE EVENT',
  },
  {
    id: 'y8s4-season-track',
    kind: 'ongoing',
    title: 'Year 8 Season 4 Reward Track & Escalation',
    windowLabel: `Ends ${formatLocalDateTime(CURRENT_SEASON_END_UTC_MS)}`,
    summary:
      'Weekly Escalation targeted loot rotations, Priority Objectives, and Season Pass tiers active all season.',
    tag: 'SEASON',
  },
  {
    id: 'tuy8s4-1-update',
    kind: 'updates',
    title: 'Title Update TUY8S4.1',
    windowLabel: 'Live · Dec 2026',
    summary:
      'Current live client build with seasonal balance adjustments, event support, and stability fixes.',
    tag: 'PATCH',
  },
  {
    id: 'mid-season-global-event',
    kind: 'upcoming',
    title: 'Mid-Season Global Event Rotation',
    windowLabel: 'Jan 2027 (Expected)',
    summary:
      'Rotating weekly modifier events and league speedrun challenges ahead of the mid-season Manhunt milestone.',
    tag: 'EVENT',
  },
  {
    id: 'mid-season-update',
    kind: 'updates',
    title: 'Year 8 Season 4 Mid-Season Patch',
    windowLabel: 'Late Jan – Early Feb 2027',
    summary:
      'Mid-season tuning pass, bug fixes, and next wave of Manhunt targets leading into the finale.',
    tag: 'UPDATE',
  },
  {
    id: 'y8s4-finale',
    kind: 'upcoming',
    title: 'Manhunt Finale & Season Wrap-Up',
    windowLabel: `Before ${formatLocalDateTime(CURRENT_SEASON_END_UTC_MS)}`,
    summary:
      'Complete final Manhunt clues and claim any remaining Year 8 Season 4 reward track tiers before the Tuesday reset.',
    tag: 'FINALE',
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

  const seasonRemaining = formatDurationCompact(CURRENT_SEASON_END_UTC_MS - nowMs);
  const seasonEndDateStr = useMemo(
    () => formatLocalDateTime(CURRENT_SEASON_END_UTC_MS),
    []
  );
  const polarCountdown = useMemo(
    () => getPolarLightEventCountdown(new Date(nowMs)),
    [nowMs]
  );

  const visibleEntries = useMemo(() => {
    if (filter === 'all') return SEASON_TIMELINE_ENTRIES;
    return SEASON_TIMELINE_ENTRIES.filter((e) => e.kind === filter);
  }, [filter]);

  const counts = useMemo(
    () => ({
      ongoing: SEASON_TIMELINE_ENTRIES.filter((e) => e.kind === 'ongoing').length,
      upcoming: SEASON_TIMELINE_ENTRIES.filter((e) => e.kind === 'upcoming').length,
      updates: SEASON_TIMELINE_ENTRIES.filter((e) => e.kind === 'updates').length,
    }),
    []
  );

  return (
    <section
      aria-label="Season Track & Event Timeline"
      className="rounded-md border border-[var(--accent-color)]/35 bg-[#121622] overflow-hidden"
    >
      {/* Top Clickable Season Banner */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`w-full text-left flex items-center justify-between gap-2.5 transition-colors hover:bg-white/[0.03] ${
          compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-white tracking-tight truncate">
              {CURRENT_SEASON_NAME}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[var(--accent-color)]/20 border border-[var(--accent-color)]/50 text-[8.5px] font-bold uppercase tracking-wider text-[var(--accent-color)] shrink-0">
              Ongoing
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-300 flex-wrap">
            <span className="inline-flex items-center gap-1 text-cyan-300 font-medium">
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>
                {polarCountdown.ended
                  ? 'No Active Event'
                  : `Polar Light · ${polarCountdown.formatted}`}
              </span>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              •
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-amber-200">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Ends in {seasonRemaining}</span>
            </span>
          </div>

          <div className="text-[9.5px] text-slate-400">
            Season End: <span className="text-slate-300">{seasonEndDateStr}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[9.5px] font-semibold text-slate-300 shrink-0">
          <span className="hidden sm:inline">{expanded ? 'Hide' : 'Timeline'}</span>
          <ChevronDown
            className={`w-4 h-4 text-[var(--accent-color)] transition-transform duration-150 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Expandable Update & Event Timeline Pullout */}
      {expanded && (
        <div className="border-t border-white/10 bg-[#0C1018] p-2.5 space-y-2.5">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { id: 'all', label: `All (${SEASON_TIMELINE_ENTRIES.length})` },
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

          {/* Vertical Timeline */}
          <ol className="relative space-y-2 pl-4 border-l border-white/15 ml-1.5">
            {visibleEntries.map((entry) => {
              const dotClass =
                entry.kind === 'ongoing'
                  ? 'bg-emerald-400 border-emerald-200/80'
                  : entry.kind === 'upcoming'
                    ? 'bg-amber-400 border-amber-200/80'
                    : 'bg-sky-400 border-sky-200/80';
              const badgeClass =
                entry.kind === 'ongoing'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                  : entry.kind === 'upcoming'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                    : 'bg-sky-500/15 text-sky-300 border-sky-400/35';
              const Icon =
                entry.kind === 'ongoing'
                  ? Flame
                  : entry.kind === 'upcoming'
                    ? Calendar
                    : Wrench;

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
                      {entry.tag && (
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[8px] font-bold uppercase tracking-wider shrink-0 ${badgeClass}`}
                        >
                          {entry.tag}
                        </span>
                      )}
                    </div>
                    <div className="text-[9.5px] font-mono text-slate-400">
                      {entry.windowLabel}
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
