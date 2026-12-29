import { useEffect, useState } from 'react';
import { Bell, ChevronDown, Flame, Upload, X } from 'lucide-react';
import { supabase } from '../services/supabase';
import {
  dismissDailyPromptForToday,
  fetchTodayTargetedLoot,
  isDailyPromptDismissed,
  subscribeDailyTargetedLoot,
  type DailyTargetedLootRecord,
} from '../services/dailyTargetedLoot';
import {
  DailyTargetedLootModal,
  FlameStreakBadge,
  type UploadMapFocus,
} from './DailyTargetedLootModal';

interface DailyTargetedLootBannerProps {
  compact?: boolean;
}

export function DailyTargetedLootBanner({
  compact = false,
}: DailyTargetedLootBannerProps) {
  const [record, setRecord] = useState<DailyTargetedLootRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeViewMap, setActiveViewMap] = useState<UploadMapFocus>('dc');
  const [modalInitialMap, setModalInitialMap] = useState<UploadMapFocus>('dc');
  const [dismissed, setDismissed] = useState<boolean>(() => isDailyPromptDismissed());
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [username, setUsername] = useState<string>('Agent');

  useEffect(() => {
    let active = true;
    void fetchTodayTargetedLoot().then((rec) => {
      if (active) {
        setRecord(rec);
        setLoaded(true);
      }
    });
    if (supabase) {
      void supabase.auth.getUser().then(({ data }) => {
        if (!active || !data?.user) return;
        setUserId(data.user.id);
        const meta = data.user.user_metadata as Record<string, unknown> | undefined;
        const name =
          (typeof meta?.full_name === 'string' && meta.full_name) ||
          (typeof meta?.name === 'string' && meta.name) ||
          (typeof meta?.user_name === 'string' && meta.user_name) ||
          'Agent';
        setUsername(name);
      });
    }
    const unsub = subscribeDailyTargetedLoot((rec) => {
      if (active) setRecord(rec);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const dcEntries = (record?.entries ?? []).filter(
    (e) => e.areaGroup === 'dc' || e.areaGroup === 'dz'
  );
  const showPromptNotification = loaded && dcEntries.length === 0 && !dismissed;

  const VIEW_MAP_PILLS: Array<{ id: UploadMapFocus; label: string }> = [
    { id: 'dc', label: 'Washington D.C.' },
    { id: 'central_park', label: 'Central Park' },
    { id: 'nyc', label: 'New York City' },
    { id: 'brooklyn', label: 'Brooklyn' },
  ];

  const activeEntries = (record?.entries ?? []).filter((e) =>
    activeViewMap === 'dc'
      ? e.areaGroup === 'dc' || e.areaGroup === 'dz'
      : e.areaGroup === activeViewMap
  );

  return (
    <>
      {/* In-App Tactical Notification Prompt when today's Targeted Loot hasn't been uploaded yet */}
      {showPromptNotification && (
        <section
          role="status"
          aria-label="Daily Targeted Loot Upload Request"
          className="rounded-md border border-[#FF6B00]/55 bg-[#19120D] px-3 py-2.5 flex items-start justify-between gap-2.5"
        >
          <div className="flex items-start gap-2 min-w-0">
            <Bell className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-white leading-tight">
                  Daily Targeted Loot Needs an Update!
                </span>
                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/55 text-rose-200 font-mono text-[8px] font-bold uppercase tracking-wider shrink-0">
                  Experimental · Bound to Break
                </span>
              </div>
              <p className="text-[10px] text-orange-100/80 leading-snug">
                Open your in-game map (<span className="font-mono text-white">R</span>) and upload today&apos;s rotation to get the{' '}
                <strong className="text-orange-200">Uploaded by</strong> tagline and grow your{' '}
                <strong className="text-amber-300">flame streak</strong>.
              </p>
              <div className="flex items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF6B00] text-[#0B0D13] text-[10px] font-bold hover:brightness-110"
                >
                  <Upload className="w-3 h-3" aria-hidden="true" />
                  <span>Upload Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissDailyPromptForToday();
                    setDismissed(true);
                  }}
                  className="px-2 py-1 rounded text-[10px] font-medium text-slate-400 hover:text-white hover:bg-white/10"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              dismissDailyPromptForToday();
              setDismissed(true);
            }}
            aria-label="Dismiss daily targeted loot prompt"
            className="p-0.5 rounded text-slate-400 hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* Community Daily Targeted Loot Dropdown Card with Growing Flame Streak Badge */}
      <section
        aria-label="Community Daily Targeted Loot"
        className="rounded-md border border-[#FF6B00]/35 bg-gradient-to-br from-[#1C1410] via-[#13141E] to-[#0E111A] shadow-[inset_0_1px_0_rgba(255,107,0,0.18)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#FF6B00] via-amber-400/80 to-transparent"
        />
        <div
          className={`flex items-center justify-between gap-2 ${
            compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
          }`}
        >
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex-1 min-w-0 flex items-center gap-2 text-left flex-wrap"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                expanded ? 'rotate-180' : '-rotate-90'
              }`}
              aria-hidden="true"
            />
            <span className="text-[11px] font-bold text-white truncate">
              Daily Targeted Loot
            </span>
            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/55 text-rose-200 font-mono text-[8.5px] font-bold uppercase tracking-wider shrink-0">
              Experimental · May Break
            </span>
            {record && dcEntries.length > 0 ? (
              <FlameStreakBadge
                streak={record.streakCount}
                uploadedByName={record.uploadedByName}
              />
            ) : (
              <span className="text-[9.5px] text-amber-300 font-medium inline-flex items-center gap-1">
                <Flame className="w-3 h-3" aria-hidden="true" />
                <span>Waiting for D.C. upload</span>
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setModalInitialMap(activeViewMap);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[9.5px] font-semibold text-slate-200 hover:text-white shrink-0"
          >
            <Upload className="w-2.5 h-2.5" aria-hidden="true" />
            <span>{activeEntries.length > 0 ? 'Update' : 'Upload'}</span>
          </button>
        </div>

        {expanded && (
          <div className="border-t border-white/10 bg-[#0B0F17] p-2 space-y-2">
            {/* Washington D.C. is primary; pills let you swap to side maps */}
            <div className="flex items-center gap-1 flex-wrap">
              {VIEW_MAP_PILLS.map((pill) => {
                const isSelected = activeViewMap === pill.id;
                const count = (record?.entries ?? []).filter((e) =>
                  pill.id === 'dc'
                    ? e.areaGroup === 'dc' || e.areaGroup === 'dz'
                    : e.areaGroup === pill.id
                ).length;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setActiveViewMap(pill.id)}
                    className={`px-2 py-0.5 rounded border text-[9.5px] font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/60 text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pill.label}
                    {count > 0 && (
                      <span className="ml-1 font-mono text-[8.5px] text-slate-300">
                        ({count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeEntries.length === 0 ? (
              <div className="flex items-center justify-between gap-2 px-2 py-2 rounded bg-[#121622] border border-white/[0.07] text-[10px] text-slate-400">
                <span>
                  No {VIEW_MAP_PILLS.find((p) => p.id === activeViewMap)?.label} targeted loot uploaded yet.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setModalInitialMap(activeViewMap);
                    setModalOpen(true);
                  }}
                  className="text-[var(--accent-color)] font-semibold hover:underline shrink-0"
                >
                  Upload
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-0.5 max-h-60 overflow-y-auto hud-scroll pr-1">
                {activeEntries.map((entry) => (
                  <div
                    key={entry.locationId}
                    className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#141926] border border-white/[0.07] text-[10px]"
                  >
                    <span className="text-slate-300 truncate">
                      {entry.locationName}
                      {entry.areaGroup === 'dz' && (
                        <span className="ml-1 text-[8px] font-bold text-rose-300 uppercase">
                          DZ
                        </span>
                      )}
                    </span>
                    <span className="text-[var(--accent-color)] font-semibold shrink-0 truncate max-w-[155px]">
                      {entry.targetLoot}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {modalOpen && (
        <DailyTargetedLootModal
          existingRecord={record}
          initialMapFocus={modalInitialMap}
          userId={userId}
          username={username}
          onPublished={(next) => setRecord(next)}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
