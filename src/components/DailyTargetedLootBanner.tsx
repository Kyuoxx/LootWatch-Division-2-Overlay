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

  const showPromptNotification = loaded && !record && !dismissed;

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
              <div className="text-[11px] font-bold text-white leading-tight">
                Daily Targeted Loot Needs an Update!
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
        className="rounded-md border border-white/10 bg-[#121622] overflow-hidden"
      >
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
            {record ? (
              <FlameStreakBadge
                streak={record.streakCount}
                uploadedByName={record.uploadedByName}
              />
            ) : (
              <span className="text-[9.5px] text-amber-300 font-medium inline-flex items-center gap-1">
                <Flame className="w-3 h-3" aria-hidden="true" />
                <span>Waiting for today&apos;s upload</span>
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[9.5px] font-semibold text-slate-200 hover:text-white shrink-0"
          >
            <Upload className="w-2.5 h-2.5" aria-hidden="true" />
            <span>{record ? 'Update' : 'Upload'}</span>
          </button>
        </div>

        {expanded && (
          <div className="border-t border-white/10 bg-[#0B0F17] p-2 space-y-1.5">
            {(
              [
                { key: 'dc', label: 'Washington D.C. (+ Dark Zones)' },
                { key: 'central_park', label: 'Central Park' },
                { key: 'nyc', label: 'NYC / Lower Manhattan' },
                { key: 'brooklyn', label: 'Brooklyn' },
              ] as const
            ).map((grp) => {
              const items = (record?.entries ?? []).filter((e) =>
                grp.key === 'dc'
                  ? e.areaGroup === 'dc' || e.areaGroup === 'dz'
                  : e.areaGroup === grp.key
              );
              return (
                <div
                  key={grp.key}
                  className="rounded border border-white/[0.08] bg-[#121622] px-2 py-1.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-slate-200 truncate">
                      {grp.label}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[9px] font-mono text-slate-400">
                        {items.length} set
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setModalInitialMap(grp.key);
                          setModalOpen(true);
                        }}
                        className="text-[9px] font-semibold text-[var(--accent-color)] hover:underline"
                      >
                        {items.length > 0 ? 'Update' : 'Upload'}
                      </button>
                    </div>
                  </div>
                  {items.length > 0 && (
                    <div className="grid grid-cols-1 gap-0.5">
                      {items.map((entry) => (
                        <div
                          key={entry.locationId}
                          className="flex items-center justify-between gap-2 px-1.5 py-0.5 rounded bg-black/25 text-[9.5px]"
                        >
                          <span className="text-slate-300 truncate">
                            {entry.locationName}
                          </span>
                          <span className="text-[var(--accent-color)] font-semibold shrink-0 truncate max-w-[155px]">
                            {entry.targetLoot}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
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
