import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { invoke } from '@tauri-apps/api/core';
import { Camera, Flame, Upload, X, CheckCircle2, Loader2 } from 'lucide-react';
import {
  publishTodayTargetedLoot,
  scanTargetedLootScreenshot,
  TARGETED_LOOT_LOCATIONS,
  TARGETED_LOOT_OPTIONS,
  type DailyTargetedLootEntry,
  type DailyTargetedLootRecord,
} from '../services/dailyTargetedLoot';
import {
  loadCustomZoneSpots,
  matchTargetedLootLocally,
  TARGETED_LOOT_ICON_MAP,
} from '../lib/targetedLootMatcher';

export type UploadMapFocus = 'dc' | 'central_park' | 'nyc' | 'brooklyn';

const UPLOAD_MAP_TABS: Array<{ id: UploadMapFocus; label: string }> = [
  { id: 'dc', label: 'Washington D.C.' },
  { id: 'central_park', label: 'Central Park' },
  { id: 'nyc', label: 'New York City' },
  { id: 'brooklyn', label: 'Brooklyn' },
];

export function FlameStreakBadge({
  streak,
  uploadedByName,
}: {
  streak: number;
  uploadedByName: string;
}) {
  const tier =
    streak >= 30
      ? {
          iconClass: 'w-5 h-5 text-yellow-300 drop-shadow-[0_0_6px_rgba(253,224,71,0.8)] animate-pulse',
          pillClass: 'bg-yellow-500/15 border-yellow-400/50 text-yellow-200',
        }
      : streak >= 14
        ? {
            iconClass: 'w-4 h-4 text-rose-400 drop-shadow-[0_0_5px_rgba(251,113,133,0.75)]',
            pillClass: 'bg-rose-500/15 border-rose-400/45 text-rose-200',
          }
        : streak >= 7
          ? {
              iconClass: 'w-4 h-4 text-[#FF6B00] drop-shadow-[0_0_4px_rgba(255,107,0,0.7)]',
              pillClass: 'bg-[#FF6B00]/15 border-[#FF6B00]/50 text-orange-200',
            }
          : streak >= 3
            ? {
                iconClass: 'w-3.5 h-3.5 text-orange-400',
                pillClass: 'bg-orange-500/15 border-orange-400/40 text-orange-200',
              }
            : {
                iconClass: 'w-3 h-3 text-amber-400',
                pillClass: 'bg-amber-500/10 border-amber-400/35 text-amber-200',
              };

  return (
    <span
      title={`${uploadedByName} claimed today's upload (${streak}-day first-uploader streak)`}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-semibold shrink-0 ${tier.pillClass}`}
    >
      <Flame className={tier.iconClass} aria-hidden="true" />
      <span className="truncate max-w-[110px]">Uploaded by {uploadedByName}</span>
      <span className="font-mono tabular-nums font-bold">· {streak}d</span>
    </span>
  );
}

interface DailyTargetedLootModalProps {
  existingRecord: DailyTargetedLootRecord | null;
  initialMapFocus?: UploadMapFocus;
  userId?: string;
  username: string;
  onPublished: (record: DailyTargetedLootRecord) => void;
  onClose: () => void;
}

/** Downscales the raw BMP data URL from Rust into a compact JPEG for fast upload/scanning. */
export async function bmpDataUrlToJpeg(bmpDataUrl: string): Promise<string> {
  const img = new Image();
  img.src = bmpDataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to decode screenshot'));
  });
  const maxW = 1920;
  const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.92);
}

export function DailyTargetedLootModal({
  existingRecord,
  initialMapFocus = 'dc',
  userId,
  username,
  onPublished,
  onClose,
}: DailyTargetedLootModalProps) {
  const [activeMap, setActiveMap] = useState<UploadMapFocus>(initialMapFocus);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const loc of TARGETED_LOOT_LOCATIONS) {
      init[loc.id] =
        existingRecord?.entries.find((e) => e.locationId === loc.id)?.targetLoot ?? '';
    }
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [screenshotByMap, setScreenshotByMap] = useState<Record<string, string>>({});
  const [zoneThumbs, setZoneThumbs] = useState<Record<string, string>>({});
  const [zoneColors, setZoneColors] = useState<Record<string, 'green' | 'grey'>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeLocations = useMemo(() => {
    if (activeMap === 'dc') {
      return TARGETED_LOOT_LOCATIONS.filter(
        (l) => l.group === 'dc' || l.group === 'dz'
      );
    }
    return TARGETED_LOOT_LOCATIONS.filter((l) => l.group === activeMap);
  }, [activeMap]);

  const activeFilledCount = useMemo(
    () => activeLocations.filter((l) => (values[l.id] || '').trim().length > 0).length,
    [activeLocations, values]
  );

  const totalFilledCount = useMemo(
    () => Object.values(values).filter((v) => v.trim().length > 0).length,
    [values]
  );

  const activeScreenshot = screenshotByMap[activeMap] ?? null;
  const isListExpanded = Boolean(activeScreenshot) || activeFilledCount > 0;

  const handleCaptureGame = async () => {
    setScanning(true);
    setFeedback(null);
    try {
      const rawBmp = await invoke<string>('capture_game_screenshot');
      const jpegDataUrl = await bmpDataUrlToJpeg(rawBmp);
      setScreenshotByMap((prev) => ({ ...prev, [activeMap]: jpegDataUrl }));

      // Run instant offline icon matching using any calibrated fixed spots saved in Developer Mode
      const savedSpots = loadCustomZoneSpots(activeMap);
      const localRes = await matchTargetedLootLocally(jpegDataUrl, activeMap, savedSpots);
      if (Object.keys(localRes.thumbnails).length > 0) {
        setZoneThumbs((prev) => ({ ...prev, ...localRes.thumbnails }));
      }
      if (Object.keys(localRes.colors).length > 0) {
        setZoneColors((prev) => ({ ...prev, ...localRes.colors }));
      }

      const mergedMatches: Record<string, string> = { ...localRes.matches };
      const neededAiFallback = activeLocations.some((loc) => !mergedMatches[loc.id]);

      if (neededAiFallback) {
        const aiRes = await scanTargetedLootScreenshot(jpegDataUrl);
        if (aiRes.ok && aiRes.count > 0) {
          for (const [locId, lootName] of Object.entries(aiRes.matches)) {
            if (!mergedMatches[locId]) {
              mergedMatches[locId] = lootName;
            }
          }
        }
      }

      const totalMatched = Object.keys(mergedMatches).length;
      if (totalMatched > 0) {
        setValues((prev) => ({ ...prev, ...mergedMatches }));
        setFeedback(
          localRes.matchedCount > 0
            ? `Matched ${localRes.matchedCount} zone icon${localRes.matchedCount === 1 ? '' : 's'} locally (+${totalMatched - localRes.matchedCount} fallback) — adjust any slot below and hit Publish.`
            : `Logged ${totalMatched} zone${totalMatched === 1 ? '' : 's'} — adjust any slot below and hit Publish.`
        );
      } else {
        setFeedback(
          'Captured! Could not auto-read icons clearly — pick any zone loot below.'
        );
      }
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Could not capture The Division 2 window right now.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handlePublish = async () => {
    if (totalFilledCount === 0) {
      setFeedback('Capture the map and fill at least one zone before publishing.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    const entries: DailyTargetedLootEntry[] = TARGETED_LOOT_LOCATIONS.filter((l) =>
      (values[l.id] || '').trim()
    ).map((l) => ({
      locationId: l.id,
      locationName: l.name,
      areaGroup: l.group,
      targetLoot: values[l.id].trim(),
    }));
    const res = await publishTodayTargetedLoot({
      entries,
      userId,
      username: username || 'Agent',
    });
    setSaving(false);
    if (res.ok) {
      onPublished(res.record);
      onClose();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const activeMapLabel =
    UPLOAD_MAP_TABS.find((t) => t.id === activeMap)?.label ?? 'Washington D.C.';

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload Daily Targeted Loot"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-3"
    >
      <div className="w-full max-w-[420px] max-h-[85vh] rounded-md border border-white/15 bg-[#0E121B] shadow-2xl flex flex-col overflow-hidden">
        {/* Crisp Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0A0C12] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Flame className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-white truncate">
              Upload Daily Targeted Loot
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close targeted loot uploader"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Experimental Warning Strip */}
        <div className="px-3.5 py-1.5 bg-rose-950/55 border-b border-rose-400/35 text-[9.5px] font-mono text-rose-200 leading-snug shrink-0">
          <strong className="uppercase tracking-wider">Experimental:</strong>{' '}
          Auto-scanning map icons is still a work in progress and may misread or break. Double-check any slot before publishing.
        </div>

        {/* Simple Map Choice + One Seamless Capture Button */}
        <div className="px-3.5 py-3 bg-[#131826] border-b border-white/10 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="daily-loot-map-select"
              className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 shrink-0"
            >
              Map to Upload
            </label>
            <select
              id="daily-loot-map-select"
              value={activeMap}
              onChange={(e) => {
                setActiveMap(e.target.value as UploadMapFocus);
                setFeedback(null);
              }}
              className="flex-1 max-w-[230px] px-2.5 py-1.5 rounded bg-[#0A0D14] border border-white/15 text-xs font-semibold text-white focus:outline-none focus:border-[var(--accent-color)]"
            >
              {UPLOAD_MAP_TABS.map((tab) => (
                <option key={tab.id} value={tab.id} className="bg-[#0A0D14]">
                  {tab.label}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[10.5px] text-slate-300 leading-snug">
            Open <strong className="text-white">{activeMapLabel}</strong> in-game and press{' '}
            <span className="font-mono text-white px-1 py-0.5 rounded bg-black/40 border border-white/15">
              R
            </span>{' '}
            to show Targeted Loot, then click capture below.
          </p>

          <button
            type="button"
            disabled={scanning}
            onClick={() => void handleCaptureGame()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-[#FF6B00] text-[#0A0D14] text-xs font-bold hover:brightness-110 disabled:opacity-50 transition-all"
          >
            {scanning ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{scanning ? 'Capturing & Scanning…' : 'Capture & Auto-Log Map'}</span>
          </button>

          {activeScreenshot && (
            <img
              src={activeScreenshot}
              alt="Captured targeted loot map"
              className="w-full max-h-36 object-contain rounded border border-white/15 bg-black/50"
            />
          )}
        </div>

        {/* Auto-Expanded Zone Review List */}
        {isListExpanded && (
          <div className="flex-1 overflow-y-auto hud-scroll p-2.5 space-y-1.5">
            {activeLocations.map((loc) => {
              const selectedLoot = values[loc.id] ?? '';
              const matchedIcon = selectedLoot ? TARGETED_LOOT_ICON_MAP[selectedLoot] : undefined;
              const thumb = zoneThumbs[loc.id];
              const detectedColor = zoneColors[loc.id];
              return (
                <div
                  key={loc.id}
                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#141926] border border-white/10"
                >
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    {thumb && (
                      <img
                        src={thumb}
                        alt={`${loc.name} map icon`}
                        className={`w-7 h-7 rounded object-cover shrink-0 border ${
                          detectedColor === 'green'
                            ? 'border-emerald-400/50'
                            : 'border-white/20'
                        }`}
                      />
                    )}
                    <span className="text-[10.5px] font-medium text-slate-200 truncate">
                      {loc.name}
                      {loc.group === 'dz' && (
                        <span className="ml-1 text-[8.5px] font-bold text-rose-300 uppercase">
                          DZ
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {matchedIcon && (
                      <img
                        src={matchedIcon.src}
                        alt={matchedIcon.name}
                        title={`Matched: ${matchedIcon.name}`}
                        className={`w-5 h-5 object-contain shrink-0 rounded-sm bg-black/40 p-0.5 ${
                          matchedIcon.category === 'gear_set'
                            ? 'ring-1 ring-emerald-400/40'
                            : 'ring-1 ring-white/15'
                        }`}
                      />
                    )}
                    <select
                      value={selectedLoot}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [loc.id]: e.target.value }))
                      }
                      aria-label={`Targeted loot for ${loc.name}`}
                      className="w-[155px] shrink-0 px-1.5 py-1 rounded bg-[#0A0D14] border border-white/15 text-[10px] text-white focus:outline-none focus:border-[var(--accent-color)]"
                    >
                      <option value="" className="bg-[#0A0D14]">
                        — Not set —
                      </option>
                      {TARGETED_LOOT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0A0D14]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="px-3.5 py-2.5 bg-[#0A0C12] border-t border-white/10 space-y-1.5 shrink-0">
          {feedback && (
            <p className="text-[10px] text-amber-300 leading-snug">{feedback}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 font-mono">
              {activeFilledCount}/{activeLocations.length} zones set
            </span>
            <button
              type="button"
              disabled={saving || totalFilledCount === 0}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--accent-color)] text-[#0A0D14] text-[11px] font-bold hover:brightness-110 disabled:opacity-40"
            >
              {saving ? (
                <CheckCircle2 className="w-3.5 h-3.5 animate-pulse" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{saving ? 'Publishing…' : "Publish Today's Loot"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
