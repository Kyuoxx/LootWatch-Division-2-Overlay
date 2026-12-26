import { useMemo, useState, type MouseEvent } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { emit } from '@tauri-apps/api/event';
import { Crosshair, RotateCcw } from 'lucide-react';
import { TARGETED_LOOT_LOCATIONS } from '../services/dailyTargetedLoot';
import {
  clearCustomZoneSpots,
  loadCustomZoneSpots,
  saveCustomZoneSpots,
  type CustomZoneSpot,
} from '../lib/targetedLootMatcher';
import type { UploadMapFocus } from './DailyTargetedLootModal';

export const CALIBRATOR_PAYLOAD_KEY = 'lootwatch_calibrator_payload_v1';

export interface CalibratorWindowPayload {
  mapFocus: UploadMapFocus;
  screenshot: string;
  spots: Record<string, CustomZoneSpot>;
  colors: Record<string, 'green' | 'grey'>;
  singleTargetId?: string | null;
}

const MAP_LABELS: Record<UploadMapFocus, string> = {
  dc: 'Washington D.C. (+DZ)',
  central_park: 'Central Park',
  nyc: 'New York City',
  brooklyn: 'Brooklyn',
};

function readPayload(): CalibratorWindowPayload | null {
  try {
    const raw = localStorage.getItem(CALIBRATOR_PAYLOAD_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CalibratorWindowPayload;
  } catch {
    return null;
  }
}

export function LootSpotCalibratorWindow() {
  const payload = useMemo(() => readPayload(), []);
  const mapFocus: UploadMapFocus = payload?.mapFocus ?? 'dc';

  const locations = useMemo(() => {
    if (mapFocus === 'dc') {
      return TARGETED_LOOT_LOCATIONS.filter((l) => l.group === 'dc' || l.group === 'dz');
    }
    return TARGETED_LOOT_LOCATIONS.filter((l) => l.group === mapFocus);
  }, [mapFocus]);

  const [spots, setSpots] = useState<Record<string, CustomZoneSpot>>(() => ({
    ...(payload?.spots ?? {}),
    ...loadCustomZoneSpots(mapFocus),
  }));
  const [singleTargetId, setSingleTargetId] = useState<string | null>(
    payload?.singleTargetId ?? null
  );
  const [index, setIndex] = useState<number>(0);

  const activeLocation = singleTargetId
    ? locations.find((l) => l.id === singleTargetId) ?? null
    : locations[index] ?? null;

  const notifyAndClose = async () => {
    try {
      await emit('loot-calibrator-updated', { mapFocus });
    } catch {
      // browser fallback
    }
    try {
      await getCurrentWindow().close();
    } catch {
      window.close();
    }
  };

  const handleMapClick = async (e: MouseEvent<HTMLImageElement>) => {
    if (!activeLocation) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const updated: Record<string, CustomZoneSpot> = {
      ...loadCustomZoneSpots(mapFocus),
      [activeLocation.id]: { nx, ny },
    };
    saveCustomZoneSpots(mapFocus, updated);
    setSpots((prev) => ({ ...prev, [activeLocation.id]: { nx, ny } }));

    try {
      await emit('loot-calibrator-updated', { mapFocus, locationId: activeLocation.id });
    } catch {
      // ignore in browser preview
    }

    if (singleTargetId) {
      setSingleTargetId(null);
      await notifyAndClose();
      return;
    }

    if (index + 1 >= locations.length) {
      await notifyAndClose();
    } else {
      setIndex(index + 1);
    }
  };

  const handleReset = async () => {
    clearCustomZoneSpots(mapFocus);
    setSpots(payload?.spots ?? {});
    setSingleTargetId(null);
    setIndex(0);
    try {
      await emit('loot-calibrator-updated', { mapFocus, reset: true });
    } catch {
      // ignore
    }
  };

  if (!payload?.screenshot) {
    return (
      <div className="h-screen w-screen bg-[#0A0C12] text-white flex flex-col items-center justify-center gap-3 p-6">
        <p className="text-sm text-slate-300">No captured screenshot found. Open this from Upload Daily Targeted Loot.</p>
        <button
          type="button"
          onClick={() => void notifyAndClose()}
          className="px-4 py-1.5 rounded bg-[#FF6B00] text-[#0A0D14] text-xs font-bold"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#050608] text-white flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#111622] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
          {activeLocation ? (
            <span className="text-sm font-bold text-white truncate">
              Tap <span className="text-[#FF6B00]">{activeLocation.name}</span> on the map
              {!singleTargetId ? ` (${index + 1}/${locations.length})` : ''}
            </span>
          ) : (
            <span className="text-sm font-bold text-white truncate">
              {MAP_LABELS[mapFocus]} — All Spots Placed
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleReset()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/15 bg-white/5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => void notifyAndClose()}
            className="inline-flex items-center gap-1 px-3.5 py-1 rounded bg-[#FF6B00] text-[#0A0D14] text-xs font-bold hover:brightness-110"
          >
            <span>Done</span>
          </button>
        </div>
      </div>

      {/* Zone Quick-Jump Bar */}
      <div className="flex items-center gap-1 overflow-x-auto px-3 py-1.5 bg-[#0A0D14] border-b border-white/10 shrink-0">
        {locations.map((loc, idx) => {
          const isCurrent = activeLocation?.id === loc.id;
          const isSaved = Boolean(spots[loc.id]);
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => {
                setSingleTargetId(null);
                setIndex(idx);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap border transition-colors ${
                isCurrent
                  ? 'bg-[#FF6B00] text-[#0A0D14] border-[#FF6B00]'
                  : isSaved
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35 hover:bg-emerald-500/25'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {loc.name}
            </button>
          );
        })}
      </div>

      {/* Enlarged Interactive Map Canvas */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-3">
        <div className="relative inline-block">
          <img
            src={payload.screenshot}
            alt="Enlarged targeted loot map"
            onClick={(e) => void handleMapClick(e)}
            draggable={false}
            className="max-w-[96vw] max-h-[82vh] w-auto h-auto block cursor-crosshair rounded border border-white/20 select-none"
          />
          {locations.map((loc) => {
            const spot = spots[loc.id];
            if (!spot) return null;
            const isActive = activeLocation?.id === loc.id;
            const color = payload.colors?.[loc.id];
            return (
              <div
                key={loc.id}
                style={{ left: `${spot.nx * 100}%`, top: `${spot.ny * 100}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5"
              >
                <div
                  className={`rounded-full border-2 ${
                    isActive
                      ? 'w-6 h-6 border-[#FF6B00] bg-[#FF6B00]/30 ring-4 ring-[#FF6B00]/40'
                      : color === 'green'
                        ? 'w-4 h-4 border-emerald-400 bg-emerald-400/25'
                        : 'w-4 h-4 border-white bg-white/20'
                  }`}
                />
                <span className="px-1.5 py-0.5 rounded bg-black/85 text-[9.5px] font-semibold text-white whitespace-nowrap border border-white/15 shadow">
                  {loc.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
