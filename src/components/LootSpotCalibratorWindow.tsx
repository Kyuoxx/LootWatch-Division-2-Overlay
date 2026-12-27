import { useMemo, useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { invoke } from '@tauri-apps/api/core';
import { emit } from '@tauri-apps/api/event';
import { Check, GripVertical, MapPin, RotateCcw, X } from 'lucide-react';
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
  colors?: Record<string, 'green' | 'grey'>;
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
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [isDragOverMap, setIsDragOverMap] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const placedCount = useMemo(
    () => locations.filter((l) => Boolean(spots[l.id])).length,
    [locations, spots]
  );

  const persistSpots = async (next: Record<string, CustomZoneSpot>, reset = false) => {
    setSpots(next);
    if (reset) {
      clearCustomZoneSpots(mapFocus);
    } else {
      saveCustomZoneSpots(mapFocus, next);
    }
    try {
      await emit('loot-calibrator-updated', { mapFocus, reset });
    } catch {
      // ignore outside Tauri
    }
  };

  const getNormalizedCoords = (clientX: number, clientY: number): CustomZoneSpot | null => {
    const el = imgRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      nx: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      ny: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
    };
  };

  const handleDropOnMap = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverMap(false);
    const locationId = e.dataTransfer.getData('text/plain');
    if (!locationId) return;
    const coords = getNormalizedCoords(e.clientX, e.clientY);
    if (!coords) return;
    void persistSpots({ ...spots, [locationId]: coords });
  };

  const handlePinPointerDown = (locationId: string, e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingPinId(locationId);
  };

  const handlePinPointerMove = (locationId: string, e: PointerEvent<HTMLDivElement>) => {
    if (draggingPinId !== locationId) return;
    const coords = getNormalizedCoords(e.clientX, e.clientY);
    if (!coords) return;
    setSpots((prev) => ({ ...prev, [locationId]: coords }));
  };

  const handlePinPointerUp = (locationId: string, e: PointerEvent<HTMLDivElement>) => {
    if (draggingPinId !== locationId) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDraggingPinId(null);
    const coords = getNormalizedCoords(e.clientX, e.clientY);
    if (coords) {
      void persistSpots({ ...spots, [locationId]: coords });
    }
  };

  const removeSpot = (locationId: string) => {
    const next = { ...spots };
    delete next[locationId];
    void persistSpots(next);
  };

  const handleClose = async () => {
    try {
      await emit('loot-calibrator-updated', { mapFocus });
    } catch {
      // ignore
    }
    try {
      await invoke('close_loot_calibrator_window');
      return;
    } catch {
      // fallback
    }
    try {
      await getCurrentWindow().close();
    } catch {
      window.close();
    }
  };

  if (!payload?.screenshot) {
    return (
      <div className="h-screen w-screen bg-[#0A0C12] text-white flex flex-col items-center justify-center gap-3 p-6">
        <p className="text-sm text-slate-300">
          No captured screenshot found. Launch this from Settings → Diagnostics / Dev → Developer Mode.
        </p>
        <button
          type="button"
          onClick={() => void handleClose()}
          className="px-4 py-1.5 rounded bg-[#FF6B00] text-[#0A0D14] text-xs font-bold"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#050608] text-white flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#111622] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold text-white truncate">
            {MAP_LABELS[mapFocus]} — Drag Zones Onto Map
          </span>
          <span className="text-[11px] font-mono text-slate-400 shrink-0">
            ({placedCount}/{locations.length} placed)
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void persistSpots({}, true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/15 bg-white/5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
          <button
            type="button"
            onClick={() => void handleClose()}
            className="inline-flex items-center gap-1 px-3.5 py-1 rounded bg-[#FF6B00] text-[#0A0D14] text-xs font-bold hover:brightness-110"
          >
            <span>Done</span>
          </button>
        </div>
      </div>

      {/* Main Split: Draggable Zone List (left) + Enlarged Map (right) */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <aside className="w-[230px] shrink-0 bg-[#0C1018] border-r border-white/10 flex flex-col overflow-hidden">
          <div className="px-3 py-2 border-b border-white/10 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Drag each zone to its icon
          </div>
          <div className="flex-1 overflow-y-auto hud-scroll p-2 space-y-1">
            {locations.map((loc) => {
              const placed = Boolean(spots[loc.id]);
              return (
                <div
                  key={loc.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', loc.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  className={`group flex items-center justify-between gap-1.5 px-2 py-1.5 rounded border cursor-grab active:cursor-grabbing select-none transition-colors ${
                    placed
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-100 hover:bg-emerald-500/20'
                      : 'bg-[#141A26] border-white/10 text-slate-200 hover:border-[#FF6B00]/50 hover:bg-[#192030]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                    <span className="text-[11px] font-medium truncate">
                      {loc.name}
                      {loc.group === 'dz' && (
                        <span className="ml-1 text-[8.5px] font-bold text-rose-300 uppercase">
                          DZ
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {placed && (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <button
                          type="button"
                          onClick={() => removeSpot(loc.id)}
                          title={`Remove ${loc.name} pin`}
                          className="p-0.5 rounded text-slate-400 hover:text-rose-300 hover:bg-white/10"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-3 py-2 border-t border-white/10 text-[9.5px] text-slate-500 leading-snug">
            Spots stay saved for future daily captures. Drag any placed pin on the map to fine-tune it.
          </div>
        </aside>

        {/* Enlarged Map Drop Surface */}
        <main className="flex-1 overflow-auto flex items-center justify-center p-3 bg-[#050608]">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (!isDragOverMap) setIsDragOverMap(true);
            }}
            onDragLeave={() => setIsDragOverMap(false)}
            onDrop={handleDropOnMap}
            className={`relative inline-block rounded border-2 transition-colors ${
              isDragOverMap ? 'border-[#FF6B00]' : 'border-white/15'
            }`}
          >
            <img
              ref={imgRef}
              src={payload.screenshot}
              alt="Enlarged targeted loot map"
              draggable={false}
              className="max-w-[calc(100vw-270px)] max-h-[calc(100vh-92px)] w-auto h-auto block select-none rounded-sm"
            />
            {locations.map((loc) => {
              const spot = spots[loc.id];
              if (!spot) return null;
              const isDragging = draggingPinId === loc.id;
              return (
                <div
                  key={loc.id}
                  onPointerDown={(e) => handlePinPointerDown(loc.id, e)}
                  onPointerMove={(e) => handlePinPointerMove(loc.id, e)}
                  onPointerUp={(e) => handlePinPointerUp(loc.id, e)}
                  style={{ left: `${spot.nx * 100}%`, top: `${spot.ny * 100}%` }}
                  title={`Drag to reposition ${loc.name}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 select-none touch-none ${
                    isDragging ? 'cursor-grabbing z-20' : 'cursor-grab z-10'
                  }`}
                >
                  <div
                    className={`rounded-full border-2 transition-transform ${
                      isDragging
                        ? 'w-6 h-6 border-[#FF6B00] bg-[#FF6B00]/35 scale-110 ring-4 ring-[#FF6B00]/30'
                        : 'w-4 h-4 border-[#FF6B00] bg-[#FF6B00]/25 hover:scale-110'
                    }`}
                  />
                  <span className="px-1.5 py-0.5 rounded bg-black/85 text-[9.5px] font-semibold text-white whitespace-nowrap border border-white/15 shadow">
                    {loc.name}
                  </span>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
