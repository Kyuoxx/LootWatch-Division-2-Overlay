import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Flame,
  Upload,
  X,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
} from 'lucide-react';
import {
  publishTodayTargetedLoot,
  scanTargetedLootScreenshot,
  TARGETED_LOOT_LOCATIONS,
  TARGETED_LOOT_OPTIONS,
  type DailyTargetedLootEntry,
  type DailyTargetedLootRecord,
} from '../services/dailyTargetedLoot';

export type UploadMapFocus = 'dc' | 'central_park' | 'nyc' | 'brooklyn';

const UPLOAD_MAP_TABS: Array<{ id: UploadMapFocus; label: string; badge?: string }> = [
  { id: 'dc', label: 'D.C. (+DZ)', badge: '1st' },
  { id: 'central_park', label: 'Central Park', badge: '2nd' },
  { id: 'nyc', label: 'NYC', badge: '3rd' },
  { id: 'brooklyn', label: 'Brooklyn', badge: '4th' },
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
  const [manualEditByMap, setManualEditByMap] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeLocations = useMemo(() => {
    if (activeMap === 'dc') {
      // Washington D.C. map includes its 3 Dark Zones (DZ East, DZ South, DZ West)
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
  const isListExpanded =
    Boolean(activeScreenshot) ||
    Boolean(manualEditByMap[activeMap]) ||
    activeFilledCount > 0;

  const runScanOnDataUrl = async (dataUrl: string) => {
    setScreenshotByMap((prev) => ({ ...prev, [activeMap]: dataUrl }));
    setManualEditByMap((prev) => ({ ...prev, [activeMap]: true }));
    setScanning(true);
    setFeedback(null);
    const res = await scanTargetedLootScreenshot(dataUrl);
    setScanning(false);
    if (res.ok && res.count > 0) {
      setValues((prev) => ({ ...prev, ...res.matches }));
      setFeedback(
        `Auto-filled ${res.count} zone${res.count === 1 ? '' : 's'}! Adjust anything below and hit Publish.`
      );
    } else if (res.ok) {
      setFeedback(
        'Screenshot saved! Could not read icons automatically — you can adjust zones below.'
      );
    } else {
      setFeedback(res.error ?? 'Auto-scan failed — you can edit zones below.');
    }
  };

  const handleCaptureScreen = async () => {
    setFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor' } as MediaTrackConstraints,
        audio: false,
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      await new Promise((r) => setTimeout(r, 150));
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      stream.getTracks().forEach((t) => t.stop());
      const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
      await runScanOnDataUrl(dataUrl);
    } catch {
      setFeedback('Screen capture cancelled — you can also paste (Ctrl+V) or pick a file.');
    }
  };

  const handleFilePicked = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void runScanOnDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) {
            handleFilePicked(f);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [activeMap]);

  const handlePublish = async () => {
    if (totalFilledCount === 0) {
      setFeedback('Capture a map or fill at least one zone before publishing.');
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload Today's Targeted Loot"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5"
    >
      <div className="w-full max-w-[430px] max-h-[82vh] rounded-md border border-white/15 bg-[#0E121B] shadow-2xl flex flex-col overflow-hidden">
        {/* Crisp Header (never clipped) */}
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

        {/* 1-at-a-Time Priority Map Switcher (D.C. +DZ first, Central Park second, NYC, Brooklyn) */}
        <div className="grid grid-cols-4 gap-1 p-1.5 bg-[#0A0D14] border-b border-white/10 shrink-0">
          {UPLOAD_MAP_TABS.map((tab) => {
            const active = activeMap === tab.id;
            const locsForTab =
              tab.id === 'dc'
                ? TARGETED_LOOT_LOCATIONS.filter((l) => l.group === 'dc' || l.group === 'dz')
                : TARGETED_LOOT_LOCATIONS.filter((l) => l.group === tab.id);
            const count = locsForTab.filter((l) => (values[l.id] || '').trim().length > 0).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveMap(tab.id);
                  setFeedback(null);
                }}
                className={`px-1.5 py-1.5 rounded text-center border transition-colors ${
                  active
                    ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/70 text-white font-bold'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-[9.5px] leading-tight truncate">{tab.label}</div>
                <div className="text-[8px] font-mono text-slate-400 mt-0.5">
                  {count > 0 ? `${count}/${locsForTab.length}` : tab.badge}
                </div>
              </button>
            );
          })}
        </div>

        {/* Capture Step (compact before upload) */}
        <div className="px-3.5 py-2.5 bg-[#131826] border-b border-white/10 space-y-2 shrink-0">
          <div className="text-[10px] text-slate-300 leading-snug">
            Open{' '}
            <strong className="text-white">
              {UPLOAD_MAP_TABS.find((t) => t.id === activeMap)?.label}
            </strong>{' '}
            in-game (<span className="font-mono text-white px-1 py-0.5 rounded bg-black/40 border border-white/15">R</span>) and capture or paste — edit any slot after.
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={scanning}
              onClick={() => void handleCaptureScreen()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded bg-[#FF6B00] text-[#0A0D14] text-[10.5px] font-bold hover:brightness-110 disabled:opacity-50"
            >
              {scanning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{scanning ? 'Scanning Map…' : 'Capture & Auto-Log'}</span>
            </button>
            <button
              type="button"
              disabled={scanning}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[10px] font-semibold text-slate-200 disabled:opacity-50"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>File / Paste</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setManualEditByMap((prev) => ({
                  ...prev,
                  [activeMap]: !isListExpanded,
                }))
              }
              title="Toggle manual zone editing"
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded border text-[10px] font-semibold ${
                isListExpanded
                  ? 'bg-white/15 border-white/30 text-white'
                  : 'bg-white/[0.04] border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFilePicked(e.target.files?.[0])}
            />
          </div>
          {activeScreenshot && (
            <img
              src={activeScreenshot}
              alt="Captured targeted loot map"
              className="w-full max-h-28 object-cover rounded border border-white/15 bg-black/40"
            />
          )}
        </div>

        {/* Auto-Expanded Editable Zone List (ONLY expanded after screenshot, existing data, or clicking Edit) */}
        {isListExpanded && (
          <div className="flex-1 overflow-y-auto hud-scroll p-2.5 space-y-1">
            {activeLocations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#141926] border border-white/10"
              >
                <span className="text-[10.5px] font-medium text-slate-200 truncate">
                  {loc.name}
                  {loc.group === 'dz' && (
                    <span className="ml-1 text-[8.5px] font-bold text-rose-300 uppercase">
                      DZ
                    </span>
                  )}
                </span>
                <select
                  value={values[loc.id] ?? ''}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [loc.id]: e.target.value }))
                  }
                  aria-label={`Targeted loot for ${loc.name}`}
                  className="w-[170px] shrink-0 px-1.5 py-1 rounded bg-[#0A0D14] border border-white/15 text-[10px] text-white focus:outline-none focus:border-[var(--accent-color)]"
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
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="px-3.5 py-2.5 bg-[#0A0C12] border-t border-white/10 space-y-1.5 shrink-0">
          {feedback && (
            <p className="text-[10px] text-amber-300 leading-snug">{feedback}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 font-mono">
              {activeFilledCount}/{activeLocations.length} this map · {totalFilledCount} total
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--accent-color)] text-[#0A0D14] text-[11px] font-bold hover:brightness-110 disabled:opacity-50"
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
}
