import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import dcRawData from '../data/dc-map-data.json';
import nycRawData from '../data/nyc-map-data.json';
import {
  getPolarLightEventCountdown,
  POLAR_LIGHT_END_UTC_MS,
} from '../lib/resetTimers';

export interface OfflineMapCategory {
  id: number;
  group_id: number;
  title: string;
  icon: string | null;
}

export interface OfflineMapLocation {
  id: number;
  category_id: number;
  title: string;
  latitude: number;
  longitude: number;
  description?: string;
  polarizerId?: number;
  region?: string;
}

export interface OfflineMapDataset {
  categories: OfflineMapCategory[];
  locations: OfflineMapLocation[];
}

export interface GeoBounds {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

interface ProjectedPin {
  loc: OfflineMapLocation;
  /** Automatic normalized percentage (0–100) relative to exact base map image bounds. */
  x: number;
  y: number;
  color: string;
  catTitle: string;
  isPolarizer: boolean;
}

interface TacticalMapDef {
  id: 'interactive-nyc' | 'interactive-dc';
  title: string;
  shortLabel: string;
  badge: string;
  imageSrc: string;
  imageAlt: string;
  storageKey: string;
  defaultBounds: GeoBounds;
  /** Reference native dimensions (width / height) of the calibrated base artwork. */
  referenceAspectRatio: number;
  defaultCategories: number[];
  dataset: OfflineMapDataset;
  hasPolarizers: boolean;
}

const POLAR_CATEGORY_ID = 9001;
const POLAR_STORAGE_KEY = 'lootwatch_map_polarizers_checked';
const MAP_FILTER_STATE_STORAGE_KEY = 'lootwatch_map_filter_state';
const POLAR_LOCATION_ID_OFFSET = 900000;

interface PersistedMapFilterState {
  activeCategoriesByMap?: Record<string, number[]>;
  polarLightEnabled?: boolean;
  hideCollected?: boolean;
}

function loadPersistedMapFilters(): PersistedMapFilterState {
  try {
    const raw = localStorage.getItem(MAP_FILTER_STATE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedMapFilterState;
  } catch {
    return {};
  }
}

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 4.5;
const ZOOM_STEP = 0.35;

/** All 20 Polar Light Event Polarizer pins mapped onto Manhattan (NYC) unified geo space. */
const POLAR_LIGHT_PINS: Array<{
  id: number;
  region: string;
  lat: number;
  lng: number;
}> = [
  // Civic Center
  { id: 1, region: 'Civic Center', lat: 40.712617, lng: -74.004987 },
  { id: 2, region: 'Civic Center', lat: 40.714104, lng: -74.001262 },
  { id: 3, region: 'Civic Center', lat: 40.715071, lng: -73.998751 },
  { id: 4, region: 'Civic Center', lat: 40.713174, lng: -73.997617 },
  { id: 5, region: 'Civic Center', lat: 40.712951, lng: -73.995471 },
  { id: 6, region: 'Civic Center', lat: 40.71191, lng: -73.994539 },
  { id: 10, region: 'Civic Center', lat: 40.711185, lng: -74.003894 },
  // Two Bridges
  { id: 7, region: 'Two Bridges', lat: 40.710943, lng: -73.996119 },
  { id: 8, region: 'Two Bridges', lat: 40.709977, lng: -73.997819 },
  { id: 9, region: 'Two Bridges', lat: 40.709419, lng: -73.999642 },
  // Financial District
  { id: 11, region: 'Financial District', lat: 40.707597, lng: -74.007862 },
  { id: 12, region: 'Financial District', lat: 40.70663, lng: -74.006202 },
  { id: 13, region: 'Financial District', lat: 40.705179, lng: -74.00604 },
  { id: 14, region: 'Financial District', lat: 40.705607, lng: -74.009442 },
  { id: 15, region: 'Financial District', lat: 40.707076, lng: -74.009685 },
  // Battery Park
  { id: 16, region: 'Battery Park', lat: 40.707522, lng: -74.015111 },
  { id: 17, region: 'Battery Park', lat: 40.706481, lng: -74.01665 },
  { id: 18, region: 'Battery Park', lat: 40.705477, lng: -74.01584 },
  { id: 19, region: 'Battery Park', lat: 40.704175, lng: -74.014503 },
  { id: 20, region: 'Battery Park', lat: 40.70213, lng: -74.013896 },
];

const POLAR_FEATURED_CATEGORY: OfflineMapCategory = {
  id: POLAR_CATEGORY_ID,
  group_id: 39,
  title: 'Polar Light Event (20 Polarizers)',
  icon: 'snowflake',
};

const POLAR_LOCATIONS: OfflineMapLocation[] = POLAR_LIGHT_PINS.map((pin) => ({
  id: POLAR_LOCATION_ID_OFFSET + pin.id,
  category_id: POLAR_CATEGORY_ID,
  title: `Polarizer #${pin.id}`,
  latitude: pin.lat,
  longitude: pin.lng,
  polarizerId: pin.id,
  region: pin.region,
  description: `**Event:** Polar Light (Ends Jan 7, 2027 · 08:00 UTC)\n**District:** ${pin.region}\nCollect all 20 Polarizers across Lower Manhattan before Polar & Treasury keys expire.`,
}));

const GROUP_LABELS: Record<number, string> = {
  39: 'Limited Event',
  40: 'Locations & Zones',
  41: 'Collectibles & Tech',
  42: 'Loot & Crates',
  43: 'Resources',
  44: 'Activities & Secrets',
  45: 'Crafting Materials',
};

const CATEGORY_COLOR_BY_ID: Record<number, string> = {
  [POLAR_CATEGORY_ID]: '#22d3ee', // Polar Light Event (cyan snowflake)
  292: '#f97316', // Control Point (amber-orange)
  293: '#fb923c', // Checkpoint
  294: '#facc15', // Extraction Area
  295: '#f59e0b', // Landmark
  296: '#10b981', // Safe Room (emerald)
  297: '#34d399', // Settlement
  299: '#94a3b8', // Underground
  300: '#fde047', // Vendor
  301: '#c084fc', // Artifact
  302: '#a855f7', // Echo
  303: '#38bdf8', // Comms
  304: '#fbbf24', // Key
  305: '#eab308', // Locked Crate
  306: '#60a5fa', // Airdrop: Gear
  307: '#2dd4bf', // SHD Terminal
  308: '#38bdf8', // SHD Tech (sky cyan)
  309: '#3b82f6', // Main Mission
  310: '#60a5fa', // Side Mission
  311: '#94a3b8', // Miscellaneous
  312: '#eab308', // Weapon Crate
  313: '#a3e635', // Gear
  314: '#4ade80', // Food
  315: '#60a5fa', // Components
  316: '#38bdf8', // Water
  317: '#cbd5e1', // Minor Loot
  318: '#a78bfa', // Airdrop: Other
  319: '#fb7185', // Grenade Resupply
  320: '#fbbf24', // Ammo Resupply
  321: '#34d399', // Armor Resupply
  322: '#f472b6', // Special Ammo
  323: '#94a3b8', // Stash
  324: '#f43f5e', // Named Enemy
  325: '#e879f9', // Easter Egg
  326: '#c084fc', // Electronic / Ceramic
  327: '#ef4444', // Contaminated Zone
  328: '#f97316', // Stronghold
  329: '#f472b6', // Backpack Trophy
  330: '#86efac', // Resource Crate
  331: '#ef4444', // Hunter (crimson)
  332: '#d946ef', // Hydden Hotel
  333: '#2dd4bf', // Snitch
  334: '#f43f5e', // Secret Mission
  353: '#93c5fd', // Titanium / Steel
  354: '#a78bfa', // Carbon Fibre / Poly
  355: '#84cc16', // Olive Weapon Crate
  356: '#38bdf8', // Assignment
  357: '#67e8f9', // Field Data
  962: '#f472b6', // Graffiti
};

const GROUP_FALLBACK_COLOR: Record<number, string> = {
  39: '#22d3ee',
  40: '#f59e0b',
  41: '#38bdf8',
  42: '#eab308',
  43: '#4ade80',
  44: '#ef4444',
  45: '#a78bfa',
};

function getCategoryColor(cat?: OfflineMapCategory): string {
  if (!cat) return '#94a3b8';
  return CATEGORY_COLOR_BY_ID[cat.id] ?? GROUP_FALLBACK_COLOR[cat.group_id] ?? '#94a3b8';
}

const NYC_BASE = nycRawData as OfflineMapDataset;
const DC_BASE = dcRawData as OfflineMapDataset;

const MERGED_NYC_DATASET: OfflineMapDataset = {
  categories: [POLAR_FEATURED_CATEGORY, ...NYC_BASE.categories],
  locations: [...NYC_BASE.locations, ...POLAR_LOCATIONS],
};

export const TACTICAL_MAPS: TacticalMapDef[] = [
  {
    id: 'interactive-nyc',
    title: 'Manhattan (NYC) + Polar Light Event',
    shortLabel: 'Manhattan (NYC)',
    badge: 'OFFLINE MAP',
    imageSrc: '/maps/nyc-base-map.jpg',
    imageAlt: 'Manhattan New York City Tactical Map',
    storageKey: 'lootwatch_map_collected_nyc',
    defaultBounds: {
      minLng: -74.03093,
      maxLng: -73.96943,
      minLat: 40.69188,
      maxLat: 40.72296,
    },
    referenceAspectRatio: 1592 / 1091,
    defaultCategories: [292, 296, 308, 331],
    dataset: MERGED_NYC_DATASET,
    hasPolarizers: true,
  },
  {
    id: 'interactive-dc',
    title: 'Washington D.C. Interactive Map',
    shortLabel: 'Washington D.C.',
    badge: 'OFFLINE MAP',
    imageSrc: '/maps/dc-base-map.jpg',
    imageAlt: 'Washington D.C. Tactical Map',
    storageKey: 'lootwatch_map_collected_dc',
    defaultBounds: {
      minLng: -77.07598,
      maxLng: -76.99448,
      minLat: 38.87654,
      maxLat: 38.90865,
    },
    referenceAspectRatio: 2614 / 1261,
    defaultCategories: [292, 296, 308, 331],
    dataset: DC_BASE,
    hasPolarizers: false,
  },
];

function mercY(lat: number): number {
  const clampedLat = Math.max(-85, Math.min(85, lat));
  return Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360));
}

/**
 * Automatic mathematical Web Mercator projection mapped cleanly onto the loaded
 * base image's exact native aspect ratio (naturalWidth / naturalHeight).
 */
function projectAutoPercent(
  lat: number,
  lng: number,
  bounds: GeoBounds,
  referenceAspect: number,
  naturalSize: { w: number; h: number } | null
): { x: number; y: number } {
  const rawX = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
  const yMin = mercY(bounds.minLat);
  const yMax = mercY(bounds.maxLat);
  const rawY = ((yMax - mercY(lat)) / (yMax - yMin)) * 100;

  if (!naturalSize || naturalSize.w <= 0 || naturalSize.h <= 0) {
    return { x: rawX, y: rawY };
  }

  // Compensate automatically if image aspect ratio ever differs from reference bounds
  const actualAspect = naturalSize.w / naturalSize.h;
  const aspectDelta = actualAspect / referenceAspect;
  if (Math.abs(aspectDelta - 1) < 0.002) {
    return { x: rawX, y: rawY };
  }
  if (aspectDelta > 1) {
    // Wider image than reference: center horizontally
    const scale = 1 / aspectDelta;
    return { x: 50 + (rawX - 50) * scale, y: rawY };
  }
  // Taller image than reference: center vertically
  return { x: rawX, y: 50 + (rawY - 50) * aspectDelta };
}

function clampZoom(z: number): number {
  return Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z)) * 100) / 100;
}

function clampPanToBounds(
  x: number,
  y: number,
  zoom: number,
  viewportW: number,
  viewportH: number
): { x: number; y: number } {
  if (zoom <= 1 || viewportW <= 0 || viewportH <= 0) {
    return { x: 0, y: 0 };
  }
  const minX = viewportW - viewportW * zoom;
  const minY = viewportH - viewportH * zoom;
  return {
    x: Math.min(0, Math.max(minX, x)),
    y: Math.min(0, Math.max(minY, y)),
  };
}

function loadCheckedIds(storageKey: string): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0);
  } catch {
    return [];
  }
}

function saveCheckedIds(storageKey: string, ids: number[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/** Draw a razor-sharp 6-point snowflake vector glyph directly onto the canvas. */
function drawSnowflakeGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.25, radius * 0.24);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3 - Math.PI / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + cos * radius, cy + sin * radius);
    const bx = cx + cos * (radius * 0.62);
    const by = cy + sin * (radius * 0.62);
    const branchLen = radius * 0.34;
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle + Math.PI / 3) * branchLen,
      by + Math.sin(angle + Math.PI / 3) * branchLen
    );
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle - Math.PI / 3) * branchLen,
      by + Math.sin(angle - Math.PI / 3) * branchLen
    );
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a crisp vector checkmark centered at (cx, cy). */
function drawCheckmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.48, cy + size * 0.04);
  ctx.lineTo(cx - size * 0.12, cy + size * 0.4);
  ctx.lineTo(cx + size * 0.52, cy - size * 0.36);
  ctx.stroke();
  ctx.restore();
}

/**
 * Safely render basic markdown (**bold**, *italic*, _italic_) inside description text
 * as React nodes with zero raw HTML injection and zero external URLs.
 */
function renderSafeDescription(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={`sp-${lineIdx}`} className="h-1.5" />;

    const parts: React.ReactNode[] = [];
    const regex = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let tokenIdx = 0;

    while ((match = regex.exec(trimmed)) !== null) {
      if (match.index > lastIndex) {
        parts.push(trimmed.slice(lastIndex, match.index));
      }
      const token = match[0];
      if (
        (token.startsWith('**') && token.endsWith('**')) ||
        (token.startsWith('__') && token.endsWith('__'))
      ) {
        parts.push(
          <strong key={`t-${lineIdx}-${tokenIdx++}`} className="font-semibold text-white">
            {token.slice(2, -2)}
          </strong>
        );
      } else {
        parts.push(
          <em key={`t-${lineIdx}-${tokenIdx++}`} className="italic text-slate-200">
            {token.slice(1, -1)}
          </em>
        );
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < trimmed.length) {
      parts.push(trimmed.slice(lastIndex));
    }
    return (
      <p key={`ln-${lineIdx}`} className="leading-relaxed">
        {parts}
      </p>
    );
  });
}

interface MapsTabProps {
  isWide: boolean;
  onToggleWide: () => void;
  initialMapId?: TacticalMapDef['id'];
  miniMode?: boolean;
  onPullOutMiniMap?: (mapId: TacticalMapDef['id']) => void;
}

export function MapsTab({
  isWide,
  onToggleWide,
  initialMapId,
  miniMode = false,
  onPullOutMiniMap,
}: MapsTabProps) {
  const [activeMapId, setActiveMapId] = useState<TacticalMapDef['id']>(
    initialMapId ?? 'interactive-nyc'
  );
  useEffect(() => {
    if (initialMapId) {
      setActiveMapId(initialMapId);
    }
  }, [initialMapId]);
  const activeMap = useMemo(
    () => TACTICAL_MAPS.find((m) => m.id === activeMapId) ?? TACTICAL_MAPS[0],
    [activeMapId]
  );

  // Live 1s UTC clock for Polar Light Event countdown (auto-defaults OFF once event ends)
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const polarLightCountdown = useMemo(
    () => getPolarLightEventCountdown(new Date(nowMs)),
    [nowMs]
  );

  // Default ON while event is active; default OFF once 2027-01-07T08:00:00Z passes
  const [polarLightEnabled, setPolarLightEnabled] = useState<boolean>(() => {
    const saved = loadPersistedMapFilters();
    if (typeof saved.polarLightEnabled === 'boolean') return saved.polarLightEnabled;
    return Date.now() < POLAR_LIGHT_END_UTC_MS;
  });
  const autoEndedRef = useRef(Date.now() >= POLAR_LIGHT_END_UTC_MS);

  useEffect(() => {
    if (miniMode) return;
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      const t = Date.now();
      setNowMs(t);
      if (t >= POLAR_LIGHT_END_UTC_MS && !autoEndedRef.current) {
        autoEndedRef.current = true;
        setPolarLightEnabled(false);
      }
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [miniMode]);

  // Automatically read base artwork natural dimensions for exact mathematical projection
  const [naturalSizeByMap, setNaturalSizeByMap] = useState<
    Record<string, { w: number; h: number }>
  >({});

  // Collected IDs for D.C. & NYC maps
  const [checkedByMap, setCheckedByMap] = useState<Record<string, number[]>>(() => {
    const init: Record<string, number[]> = {};
    for (const m of TACTICAL_MAPS) init[m.id] = loadCheckedIds(m.storageKey);
    return init;
  });

  // Dedicated persistent checklist for the 20 Polar Light Event Polarizers
  const [polarizerChecked, setPolarizerChecked] = useState<number[]>(() =>
    loadCheckedIds(POLAR_STORAGE_KEY)
  );

  // Active regular category filters per map (Control Points, Safe Rooms, SHD Tech, Hunters)
  const [activeCategoriesByMap, setActiveCategoriesByMap] = useState<Record<string, number[]>>(() => {
    const saved = loadPersistedMapFilters().activeCategoriesByMap;
    const init: Record<string, number[]> = {};
    for (const m of TACTICAL_MAPS) {
      const available = new Set(m.dataset.categories.map((c) => c.id));
      const stored = saved?.[m.id];
      init[m.id] = Array.isArray(stored)
        ? stored.filter((id) => available.has(id))
        : m.defaultCategories.filter((id) => available.has(id));
    }
    return init;
  });

  const [zoomUi, setZoomUi] = useState<number>(1);
  const [isZoomedOrPanned, setIsZoomedOrPanned] = useState<boolean>(false);
  const [isPanning, setIsPanning] = useState(false);

  const [legendOpen, setLegendOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [hideCollected, setHideCollected] = useState<boolean>(() => {
    const saved = loadPersistedMapFilters();
    return Boolean(saved.hideCollected);
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);

  // Persist map filter layer so mini-pin-window opens with exact user-selected filters
  useEffect(() => {
    if (miniMode) return;
    try {
      const state: PersistedMapFilterState = {
        activeCategoriesByMap,
        polarLightEnabled,
        hideCollected,
      };
      localStorage.setItem(MAP_FILTER_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage limits
    }
  }, [activeCategoriesByMap, hideCollected, miniMode, polarLightEnabled]);

  // Sync live filter & checkmark updates across main overlay and mini-pin-window
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MAP_FILTER_STATE_STORAGE_KEY) {
        const saved = loadPersistedMapFilters();
        if (saved.activeCategoriesByMap) {
          setActiveCategoriesByMap((prev) => ({
            ...prev,
            ...saved.activeCategoriesByMap,
          }));
        }
        if (typeof saved.polarLightEnabled === 'boolean') {
          setPolarLightEnabled(saved.polarLightEnabled);
        }
        if (typeof saved.hideCollected === 'boolean') {
          setHideCollected(saved.hideCollected);
        }
      } else if (e.key === POLAR_STORAGE_KEY) {
        setPolarizerChecked(loadCheckedIds(POLAR_STORAGE_KEY));
      } else if (e.key && TACTICAL_MAPS.some((m) => m.storageKey === e.key)) {
        const next: Record<string, number[]> = {};
        for (const m of TACTICAL_MAPS) next[m.id] = loadCheckedIds(m.storageKey);
        setCheckedByMap(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const [hoverInfo, setHoverInfo] = useState<{
    title: string;
    catTitle: string;
    color: string;
    collected: boolean;
    x: number;
    y: number;
  } | null>(null);

  // High-FPS DOM & mutable transform refs (zero React re-renders during pan/wheel!)
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imageLayerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const zoomRef = useRef<number>(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const rafRef = useRef<number | null>(null);
  const panDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    captured: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const hoveredIdRef = useRef<number | null>(null);

  const polarizerCheckedSet = useMemo(() => new Set<number>(polarizerChecked), [polarizerChecked]);
  const mapCheckedSet = useMemo(
    () => new Set<number>(checkedByMap[activeMap.id] ?? []),
    [checkedByMap, activeMap.id]
  );

  const isLocationCollected = useCallback(
    (loc: OfflineMapLocation): boolean => {
      if (loc.polarizerId !== undefined) return polarizerCheckedSet.has(loc.polarizerId);
      return mapCheckedSet.has(loc.id);
    },
    [polarizerCheckedSet, mapCheckedSet]
  );

  const categoryById = useMemo(() => {
    const map = new Map<number, OfflineMapCategory>();
    for (const c of activeMap.dataset.categories) map.set(c.id, c);
    return map;
  }, [activeMap]);

  // Effective active categories include Polar Light Event strictly when polarLightEnabled is ON
  const activeCategorySet = useMemo(() => {
    const set = new Set<number>(activeCategoriesByMap[activeMap.id] ?? []);
    if (activeMap.hasPolarizers) {
      if (polarLightEnabled) set.add(POLAR_CATEGORY_ID);
      else set.delete(POLAR_CATEGORY_ID);
    }
    return set;
  }, [activeCategoriesByMap, activeMap, polarLightEnabled]);

  const activeNaturalSize = naturalSizeByMap[activeMap.id] ?? null;

  // Automatically project all coordinates onto the base artwork's exact native aspect ratio
  const allProjectedPins = useMemo<ProjectedPin[]>(() => {
    const out: ProjectedPin[] = [];
    for (const loc of activeMap.dataset.locations) {
      const { x, y } = projectAutoPercent(
        loc.latitude,
        loc.longitude,
        activeMap.defaultBounds,
        activeMap.referenceAspectRatio,
        activeNaturalSize
      );
      const cat = categoryById.get(loc.category_id);
      out.push({
        loc,
        x,
        y,
        color: getCategoryColor(cat),
        catTitle: cat?.title ?? 'Marker',
        isPolarizer: loc.polarizerId !== undefined,
      });
    }
    return out;
  }, [activeMap, activeNaturalSize, categoryById]);

  const categoryStats = useMemo(() => {
    const stats = new Map<number, { total: number; collected: number }>();
    for (const c of activeMap.dataset.categories) {
      stats.set(c.id, { total: 0, collected: 0 });
    }
    for (const loc of activeMap.dataset.locations) {
      const entry = stats.get(loc.category_id);
      if (!entry) continue;
      entry.total += 1;
      if (isLocationCollected(loc)) entry.collected += 1;
    }
    return stats;
  }, [activeMap, isLocationCollected]);

  const groupedCategories = useMemo(() => {
    const order: number[] = [];
    const groups = new Map<number, OfflineMapCategory[]>();
    for (const cat of activeMap.dataset.categories) {
      const total = categoryStats.get(cat.id)?.total ?? 0;
      if (total === 0) continue;
      if (!groups.has(cat.group_id)) {
        groups.set(cat.group_id, []);
        order.push(cat.group_id);
      }
      groups.get(cat.group_id)!.push(cat);
    }
    order.sort((a, b) => a - b);
    return order.map((gid) => ({
      groupId: gid,
      label: GROUP_LABELS[gid] ?? 'Other',
      categories: groups.get(gid)!,
    }));
  }, [activeMap, categoryStats]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter pins to render on canvas (Polarizers strictly hidden when polarLightEnabled is OFF)
  const { visiblePins, offMapMatchCount, totalMatchingCount } = useMemo(() => {
    const regular: ProjectedPin[] = [];
    const polarizers: ProjectedPin[] = [];
    let offMap = 0;
    let totalMatching = 0;

    for (const pin of allProjectedPins) {
      if (pin.isPolarizer && !polarLightEnabled) continue;

      const activeCat = activeCategorySet.has(pin.loc.category_id);
      if (!normalizedQuery && !activeCat) continue;

      if (normalizedQuery) {
        const titleHit = pin.loc.title.toLowerCase().includes(normalizedQuery);
        const catHit = pin.catTitle.toLowerCase().includes(normalizedQuery);
        const descHit = pin.loc.description
          ? pin.loc.description.toLowerCase().includes(normalizedQuery)
          : false;
        const regHit = pin.loc.region ? pin.loc.region.toLowerCase().includes(normalizedQuery) : false;
        if (!titleHit && !catHit && !descHit && !regHit) continue;
      }

      if (hideCollected && isLocationCollected(pin.loc)) continue;

      totalMatching += 1;
      if (pin.x < -1 || pin.x > 101 || pin.y < -1 || pin.y > 101) {
        offMap += 1;
        continue;
      }
      if (pin.isPolarizer) polarizers.push(pin);
      else regular.push(pin);
    }

    return {
      visiblePins: [...regular, ...polarizers],
      offMapMatchCount: offMap,
      totalMatchingCount: totalMatching,
    };
  }, [
    allProjectedPins,
    activeCategorySet,
    normalizedQuery,
    hideCollected,
    isLocationCollected,
    polarLightEnabled,
  ]);

  // Clear selected Polarizer card if user toggles Polar Light Event OFF
  useEffect(() => {
    if (!polarLightEnabled && selectedLocationId !== null && selectedLocationId > POLAR_LOCATION_ID_OFFSET) {
      setSelectedLocationId(null);
    }
  }, [polarLightEnabled, selectedLocationId]);

  const visiblePinsRef = useRef<ProjectedPin[]>(visiblePins);
  const selectedIdRef = useRef<number | null>(selectedLocationId);
  const polarizerCheckedSetRef = useRef<Set<number>>(polarizerCheckedSet);
  const mapCheckedSetRef = useRef<Set<number>>(mapCheckedSet);

  visiblePinsRef.current = visiblePins;
  selectedIdRef.current = selectedLocationId;
  polarizerCheckedSetRef.current = polarizerCheckedSet;
  mapCheckedSetRef.current = mapCheckedSet;

  /** Core GPU-synced frame draw: updates image transform AND redraws razor-sharp canvas pins. */
  const drawFrame = useCallback(() => {
    rafRef.current = null;
    const zoom = zoomRef.current;
    const pan = panRef.current;
    const { w: stageW, h: stageH } = stageSizeRef.current;

    if (imageLayerRef.current) {
      imageLayerRef.current.style.transform = `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`;
    }

    const canvas = canvasRef.current;
    if (!canvas || stageW <= 0 || stageH <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(stageW * dpr);
    const targetH = Math.round(stageH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, stageW, stageH);

    const pins = visiblePinsRef.current;
    const selectedId = selectedIdRef.current;
    const hoveredId = hoveredIdRef.current;
    const pSet = polarizerCheckedSetRef.current;
    const mSet = mapCheckedSetRef.current;
    const denseMode = pins.length > 450;

    const pad = 18;
    const mapScaleX = (stageW * zoom) / 100;
    const mapScaleY = (stageH * zoom) / 100;

    for (let i = 0; i < pins.length; i++) {
      const p = pins[i];
      const sx = pan.x + p.x * mapScaleX;
      const sy = pan.y + p.y * mapScaleY;

      if (sx < -pad || sx > stageW + pad || sy < -pad || sy > stageH + pad) continue;

      const collected =
        p.loc.polarizerId !== undefined ? pSet.has(p.loc.polarizerId) : mSet.has(p.loc.id);
      const isSelected = selectedId === p.loc.id;
      const isHovered = hoveredId === p.loc.id;

      if (p.isPolarizer) {
        const r = isSelected ? 11 : isHovered ? 10 : 8.5;

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(sx, sy, r + 3.5, 0, Math.PI * 2);
          ctx.fillStyle = isSelected
            ? 'rgba(34, 211, 238, 0.35)'
            : 'rgba(255, 255, 255, 0.25)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = collected ? 'rgba(16, 185, 129, 0.92)' : 'rgba(8, 22, 34, 0.92)';
        ctx.fill();
        ctx.lineWidth = isSelected ? 2 : 1.5;
        ctx.strokeStyle = isSelected ? '#ffffff' : collected ? '#d1fae5' : '#22d3ee';
        ctx.stroke();

        if (collected) {
          drawCheckmark(ctx, sx, sy, r * 1.15, '#ffffff', 1.9);
        } else {
          drawSnowflakeGlyph(ctx, sx, sy, r * 0.62, '#67e8f9');
        }

        if (zoom >= 1.55 || isHovered || isSelected) {
          const lbl = `${p.loc.polarizerId}`;
          ctx.font = 'bold 8.5px ui-monospace, SFMono-Regular, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ly = sy - r - 6;
          ctx.fillStyle = 'rgba(9, 11, 15, 0.88)';
          const tw = ctx.measureText(lbl).width + 5;
          ctx.fillRect(sx - tw / 2, ly - 5, tw, 10);
          ctx.fillStyle = collected ? '#6ee7b7' : '#a5f3fc';
          ctx.fillText(lbl, sx, ly + 0.5);
        }
      } else {
        const baseR = denseMode ? 3.8 : 5.4;
        const r = isSelected ? baseR + 2.8 : isHovered ? baseR + 1.6 : baseR;

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(sx, sy, r + 3.2, 0, Math.PI * 2);
          ctx.fillStyle = isSelected
            ? 'rgba(34, 211, 238, 0.32)'
            : 'rgba(255, 255, 255, 0.22)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.globalAlpha = collected && !isSelected && !isHovered ? 0.58 : 1;
        ctx.fillStyle = collected ? '#10b981' : p.color;
        ctx.fill();
        ctx.lineWidth = isSelected ? 2 : denseMode ? 0.9 : 1.3;
        ctx.strokeStyle = isSelected
          ? '#ffffff'
          : isHovered
            ? '#f8fafc'
            : 'rgba(9, 11, 15, 0.92)';
        ctx.stroke();

        if (collected && !denseMode) {
          drawCheckmark(ctx, sx, sy, r * 1.15, '#090b0f', 1.6);
        }
        ctx.globalAlpha = 1;
      }
    }
  }, []);

  const scheduleDraw = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(drawFrame);
  }, [drawFrame]);

  useEffect(() => {
    scheduleDraw();
  }, [visiblePins, selectedLocationId, polarizerChecked, checkedByMap, scheduleDraw]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const syncSize = () => {
      const w = vp.clientWidth;
      const h = vp.clientHeight;
      stageSizeRef.current = { w, h };
      panRef.current = clampPanToBounds(panRef.current.x, panRef.current.y, zoomRef.current, w, h);
      scheduleDraw();
    };
    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncSize);
    observer.observe(vp);
    return () => observer.disconnect();
  }, [activeMap.id, isWide, scheduleDraw]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    hoveredIdRef.current = null;
    setZoomUi(1);
    setIsZoomedOrPanned(false);
    setSelectedLocationId(null);
    setHoverInfo(null);
    setSearchQuery('');
    scheduleDraw();
  }, [activeMap.id, scheduleDraw]);

  const applyZoomAtPoint = useCallback(
    (nextZoomRaw: number, focalX?: number, focalY?: number) => {
      const { w, h } = stageSizeRef.current;
      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;
      const nextZoom = clampZoom(nextZoomRaw);

      if (nextZoom <= 1 || w <= 0 || h <= 0) {
        zoomRef.current = 1;
        panRef.current = { x: 0, y: 0 };
        setZoomUi(1);
        setIsZoomedOrPanned(false);
        scheduleDraw();
        return;
      }

      const cx = focalX ?? w / 2;
      const cy = focalY ?? h / 2;
      const mapX = (cx - currentPan.x) / currentZoom;
      const mapY = (cy - currentPan.y) / currentZoom;
      const targetPan = clampPanToBounds(
        cx - mapX * nextZoom,
        cy - mapY * nextZoom,
        nextZoom,
        w,
        h
      );

      zoomRef.current = nextZoom;
      panRef.current = targetPan;
      setZoomUi(nextZoom);
      setIsZoomedOrPanned(true);
      scheduleDraw();
    },
    [scheduleDraw]
  );

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = vp.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const direction = e.deltaY < 0 ? 1 : -1;
      const step = Math.abs(e.deltaY) < 40 ? ZOOM_STEP * 0.65 : ZOOM_STEP;
      applyZoomAtPoint(zoomRef.current + direction * step, cursorX, cursorY);
    };
    vp.addEventListener('wheel', handleWheel, { passive: false });
    return () => vp.removeEventListener('wheel', handleWheel);
  }, [activeMap.id, applyZoomAtPoint]);

  const findHitPin = useCallback(
    (localX: number, localY: number): { pin: ProjectedPin; sx: number; sy: number } | null => {
      const { w: stageW, h: stageH } = stageSizeRef.current;
      if (stageW <= 0 || stageH <= 0) return null;
      const zoom = zoomRef.current;
      const pan = panRef.current;
      const mapScaleX = (stageW * zoom) / 100;
      const mapScaleY = (stageH * zoom) / 100;
      const pins = visiblePinsRef.current;

      let best: { pin: ProjectedPin; sx: number; sy: number; dist: number } | null = null;
      for (let i = pins.length - 1; i >= 0; i--) {
        const p = pins[i];
        const sx = pan.x + p.x * mapScaleX;
        const sy = pan.y + p.y * mapScaleY;
        const hitRadius = p.isPolarizer ? 12 : 9;
        const dist = Math.hypot(localX - sx, localY - sy);
        if (dist <= hitRadius) {
          if (!best || (p.isPolarizer && !best.pin.isPolarizer) || dist < best.dist) {
            best = { pin: p, sx, sy, dist };
            if (p.isPolarizer && dist <= 7) break;
          }
        }
      }
      return best ? { pin: best.pin, sx: best.sx, sy: best.sy } : null;
    },
    []
  );

  const togglePolarizerId = useCallback((polarizerId: number) => {
    setPolarizerChecked((prev) => {
      const next = new Set(prev);
      if (next.has(polarizerId)) next.delete(polarizerId);
      else next.add(polarizerId);
      const arr = Array.from(next).sort((a, b) => a - b);
      saveCheckedIds(POLAR_STORAGE_KEY, arr);
      return arr;
    });
  }, []);

  const toggleLocationCollected = useCallback(
    (loc: OfflineMapLocation) => {
      if (loc.polarizerId !== undefined) {
        togglePolarizerId(loc.polarizerId);
        return;
      }
      setCheckedByMap((prev) => {
        const next = new Set(prev[activeMap.id] ?? []);
        if (next.has(loc.id)) next.delete(loc.id);
        else next.add(loc.id);
        const arr = Array.from(next).sort((a, b) => a - b);
        saveCheckedIds(activeMap.storageKey, arr);
        return { ...prev, [activeMap.id]: arr };
      });
    },
    [activeMap.id, activeMap.storageKey, togglePolarizerId]
  );

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || zoomRef.current <= 1) return;
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
      moved: false,
      captured: false,
    };
    suppressClickRef.current = false;
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;

    const drag = panDragRef.current;
    if (drag && drag.pointerId === e.pointerId) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        suppressClickRef.current = true;
        setIsPanning(true);
        setHoverInfo(null);
        hoveredIdRef.current = null;
        if (!drag.captured) {
          try {
            vp.setPointerCapture(e.pointerId);
            drag.captured = true;
          } catch {
            // ignore
          }
        }
      }
      if (drag.moved) {
        const { w, h } = stageSizeRef.current;
        panRef.current = clampPanToBounds(
          drag.originX + dx,
          drag.originY + dy,
          zoomRef.current,
          w,
          h
        );
        scheduleDraw();
      }
      return;
    }

    const rect = vp.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const hit = findHitPin(lx, ly);
    const nextHoverId = hit ? hit.pin.loc.id : null;

    if (nextHoverId !== hoveredIdRef.current) {
      hoveredIdRef.current = nextHoverId;
      scheduleDraw();
      if (hit) {
        setHoverInfo({
          title: hit.pin.loc.title,
          catTitle: hit.pin.catTitle,
          color: hit.pin.color,
          collected: isLocationCollected(hit.pin.loc),
          x: hit.sx,
          y: hit.sy,
        });
      } else {
        setHoverInfo(null);
      }
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = panDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const vp = viewportRef.current;
    if (vp && drag.captured && vp.hasPointerCapture(e.pointerId)) {
      vp.releasePointerCapture(e.pointerId);
    }
    const hadMoved = drag.moved;
    panDragRef.current = null;
    setIsPanning(false);
    if (hadMoved) {
      setIsZoomedOrPanned(zoomRef.current > 1 || panRef.current.x !== 0 || panRef.current.y !== 0);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  };

  const handleViewportPointerLeave = () => {
    if (hoveredIdRef.current !== null) {
      hoveredIdRef.current = null;
      setHoverInfo(null);
      scheduleDraw();
    }
  };

  const handleViewportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const hit = findHitPin(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) {
      setSelectedLocationId(hit.pin.loc.id);
    }
  };

  const handleResetView = () => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    setZoomUi(1);
    setIsZoomedOrPanned(false);
    scheduleDraw();
  };

  const handleResetProgress = () => {
    saveCheckedIds(activeMap.storageKey, []);
    setCheckedByMap((prev) => ({ ...prev, [activeMap.id]: [] }));
    if (activeMap.hasPolarizers && polarLightEnabled) {
      saveCheckedIds(POLAR_STORAGE_KEY, []);
      setPolarizerChecked([]);
    }
  };

  const toggleCategory = (catId: number) => {
    if (catId === POLAR_CATEGORY_ID) {
      setPolarLightEnabled((v) => !v);
      return;
    }
    setActiveCategoriesByMap((prev) => {
      const next = new Set(prev[activeMap.id] ?? []);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return { ...prev, [activeMap.id]: Array.from(next) };
    });
  };

  const handleDefaultCategories = () => {
    const available = new Set(activeMap.dataset.categories.map((c) => c.id));
    setActiveCategoriesByMap((prev) => ({
      ...prev,
      [activeMap.id]: activeMap.defaultCategories.filter((id) => available.has(id)),
    }));
    if (activeMap.hasPolarizers && !polarLightCountdown.ended) {
      setPolarLightEnabled(true);
    }
  };

  const handleShowAllCategories = () => {
    setActiveCategoriesByMap((prev) => ({
      ...prev,
      [activeMap.id]: activeMap.dataset.categories
        .filter((c) => c.id !== POLAR_CATEGORY_ID)
        .map((c) => c.id),
    }));
    if (activeMap.hasPolarizers) {
      setPolarLightEnabled(true);
    }
  };

  const handleHideAllCategories = () => {
    setActiveCategoriesByMap((prev) => ({
      ...prev,
      [activeMap.id]: [],
    }));
    if (activeMap.hasPolarizers) {
      setPolarLightEnabled(false);
    }
  };

  const selectedPin = useMemo(
    () =>
      selectedLocationId !== null
        ? allProjectedPins.find((p) => p.loc.id === selectedLocationId) ?? null
        : null,
    [allProjectedPins, selectedLocationId]
  );

  const polarizerRegionGroups = useMemo(() => {
    const order: string[] = [];
    const grouped = new Map<string, typeof POLAR_LIGHT_PINS>();
    const sorted = [...POLAR_LIGHT_PINS].sort((a, b) => a.id - b.id);
    for (const p of sorted) {
      if (!grouped.has(p.region)) {
        grouped.set(p.region, []);
        order.push(p.region);
      }
      grouped.get(p.region)!.push(p);
    }
    return order.map((region) => ({ region, pins: grouped.get(region)! }));
  }, []);

  const totalCollected =
    (checkedByMap[activeMap.id]?.length ?? 0) +
    (activeMap.hasPolarizers ? polarizerChecked.length : 0);
  const totalCount = activeMap.dataset.locations.length;
  const progressPct = totalCount > 0 ? Math.round((totalCollected / totalCount) * 100) : 0;
  const polarizerProgressPct = Math.round((polarizerChecked.length / POLAR_LIGHT_PINS.length) * 100);

  return (
    <div className={miniMode ? 'relative w-full h-full flex flex-col bg-[#090B0F] overflow-hidden' : 'space-y-2.5'}>
      {/* Top 2-Map Switcher & Toolbar (Hidden in miniMode for 100% pure map canvas) */}
      {!miniMode && (
      <section className="rounded-md border border-white/10 bg-[#12151E] p-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold text-white truncate">Tactical Maps</span>
          </div>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-400/30 text-[9.5px] font-mono font-semibold text-cyan-200 whitespace-nowrap">
            <span>{activeMap.badge}</span>
          </span>
        </div>

        {/* 2 Unified Offline Maps Switcher */}
        <div className="grid grid-cols-2 gap-1" role="tablist" aria-label="Select tactical map">
          {TACTICAL_MAPS.map((mapDef) => {
            const selected = mapDef.id === activeMap.id;
            return (
              <button
                key={mapDef.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveMapId(mapDef.id)}
                title={mapDef.title}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border text-[10.5px] font-semibold truncate transition-colors ${
                  selected
                    ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-100'
                    : 'bg-[#0D0F14] border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                }`}
              >
                {mapDef.hasPolarizers && (
                  <Snowflake className="w-3 h-3 text-cyan-300 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{mapDef.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Polar Light Event Toggle + Live UTC Countdown (Manhattan NYC Map) */}
        {activeMap.hasPolarizers && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border transition-colors ${
              polarLightEnabled
                ? 'bg-cyan-500/12 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.16)]'
                : 'bg-[#0D0F14] border-white/10'
            }`}
          >
            <button
              type="button"
              role="switch"
              aria-checked={polarLightEnabled}
              onClick={() => setPolarLightEnabled((v) => !v)}
              className="inline-flex items-center gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
            >
              <span
                className={`relative inline-flex h-4 w-7 shrink-0 rounded-full border transition-colors ${
                  polarLightEnabled
                    ? 'bg-cyan-400/90 border-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.75)]'
                    : 'bg-slate-700 border-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-[#090B0F] transform transition-transform mt-[1px] ${
                    polarLightEnabled ? 'translate-x-[13px]' : 'translate-x-[1px]'
                  }`}
                />
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-white">
                <Snowflake
                  className={`w-3.5 h-3.5 ${polarLightEnabled ? 'text-cyan-300' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span>Polar Light Event</span>
              </span>
            </button>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[9.5px] font-mono tabular-nums font-semibold whitespace-nowrap ${
                polarLightCountdown.ended
                  ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                  : 'bg-[#090B0F]/90 border-cyan-400/40 text-cyan-200'
              }`}
            >
              <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              <span>
                {polarLightCountdown.ended
                  ? 'Event Ended'
                  : `Ends in ${polarLightCountdown.formatted}`}
              </span>
            </span>
          </div>
        )}

        {/* Action Controls Row (Zero Manual Calibration Buttons) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              aria-expanded={legendOpen}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap transition-colors ${
                legendOpen
                  ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-100'
                  : 'bg-white/5 border-white/15 text-slate-200 hover:text-white hover:border-cyan-400/45'
              }`}
            >
              <Filter className="w-3 h-3" aria-hidden="true" />
              <span>Legend &amp; Filters ({activeCategorySet.size})</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-150 ${legendOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setHideCollected((v) => !v)}
              aria-pressed={hideCollected}
              title="Hide markers already marked collected"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap transition-colors ${
                hideCollected
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-slate-200 hover:text-white hover:border-white/30'
              }`}
            >
              {hideCollected ? (
                <EyeOff className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Eye className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{hideCollected ? 'Hiding Collected' : 'Hide Collected'}</span>
            </button>
          </div>

          {!miniMode && onPullOutMiniMap && (
            <button
              type="button"
              onClick={() => onPullOutMiniMap(activeMap.id)}
              title="Pull Out Mini Pinnable Map Window"
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap transition-colors bg-[#FF6B00]/15 border-[#FF6B00]/45 text-[#FF8C3A] hover:bg-[#FF6B00]/25 hover:text-white"
            >
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              <span>Pull Out Mini Window</span>
            </button>
          )}
          {!miniMode && (
            <button
              type="button"
              onClick={onToggleWide}
              aria-pressed={isWide}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap transition-colors ${
                isWide
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100 hover:bg-cyan-500/30'
                  : 'bg-white/5 border-white/15 text-slate-200 hover:text-white hover:border-cyan-400/45'
              }`}
            >
              {isWide ? (
                <>
                  <Minimize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Standard Width</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Wider View</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Instant Keyword Search Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <div className="relative flex-1 min-w-[160px]">
            <Search
              className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeMap.hasPolarizers && polarLightEnabled
                  ? 'Search Polarizer, Hunter, SHD Tech, Control Point...'
                  : 'Search Hunter, SHD Tech, Control Point...'
              }
              aria-label="Search map markers"
              className="w-full pl-7 pr-7 py-1 rounded bg-[#0D0F14] border border-white/15 text-[10.5px] text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </div>
          <span className="text-[10px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
            {visiblePins.length} shown
            {offMapMatchCount > 0 ? ` · ${offMapMatchCount} off-map` : ''}
          </span>
        </div>
      </section>
      )}

      {/* Collapsible Map Legend & Category Filters Drawer */}
      {!miniMode && legendOpen && (
        <section
          aria-label="Map legend and category filters"
          className="rounded-md border border-white/10 bg-[#12151E] p-2.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-semibold text-white">
              Categories ({activeCategorySet.size} / {activeMap.dataset.categories.length} active)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDefaultCategories}
                className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-[9.5px] font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors"
              >
                Essentials
              </button>
              <button
                type="button"
                onClick={handleShowAllCategories}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/15 text-[9.5px] font-semibold text-slate-200 hover:text-white hover:border-cyan-400/45 transition-colors"
              >
                Show All
              </button>
              <button
                type="button"
                onClick={handleHideAllCategories}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/15 text-[9.5px] font-semibold text-slate-200 hover:text-white hover:border-rose-400/45 transition-colors"
              >
                Hide All
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto pr-1 space-y-2">
            {groupedCategories.map((group) => (
              <div key={group.groupId} className="space-y-1">
                <div className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-1">
                  {group.categories.map((cat) => {
                    const active = activeCategorySet.has(cat.id);
                    const isPolar = cat.id === POLAR_CATEGORY_ID;
                    const color = getCategoryColor(cat);
                    const stat = categoryStats.get(cat.id) ?? { total: 0, collected: 0 };
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] transition-colors ${
                          active
                            ? isPolar
                              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                              : 'bg-white/10 border-white/30 text-white'
                            : 'bg-[#0D0F14] border-white/[0.08] text-slate-400 hover:text-slate-200 hover:border-white/20'
                        }`}
                      >
                        {isPolar ? (
                          <Snowflake className="w-3 h-3 text-cyan-300 shrink-0" aria-hidden="true" />
                        ) : (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: color, opacity: active ? 1 : 0.45 }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-medium truncate max-w-[175px]">{cat.title}</span>
                        <span className="text-[9px] font-mono tabular-nums text-slate-400">
                          {stat.collected}/{stat.total}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {offMapMatchCount > 0 && (
            <div className="text-[9.5px] text-slate-400 border-t border-white/10 pt-1.5">
              {offMapMatchCount} matching marker{offMapMatchCount === 1 ? '' : 's'} sit outside the current map image boundary (e.g., Coney Island or Liberty Island on NYC).
            </div>
          )}
        </section>
      )}

      {/* High-FPS Map Viewport: GPU-Transformed Base Image + Razor-Sharp HTML5 <canvas> Pin Layer */}
      <section className={miniMode ? 'relative w-full h-full flex-1 bg-[#090B0F] overflow-hidden' : 'relative rounded-md border border-white/15 bg-[#090B0F] overflow-hidden'}>
        <div
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerCancel={handleViewportPointerUp}
          onPointerLeave={handleViewportPointerLeave}
          onClick={handleViewportClick}
          className={`relative w-full overflow-hidden touch-none ${
            hoverInfo
              ? 'cursor-pointer select-none'
              : zoomUi > 1
                ? isPanning
                  ? 'cursor-grabbing select-none'
                  : 'cursor-grab select-none'
                : ''
          }`}
        >
          <div
            ref={imageLayerRef}
            className="relative w-full leading-none"
            style={{
              transform: 'translate3d(0px, 0px, 0) scale(1)',
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
          >
            <img
              ref={imgRef}
              src={activeMap.imageSrc}
              alt={activeMap.imageAlt}
              loading="eager"
              decoding="async"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  setNaturalSizeByMap((prev) => {
                    const existing = prev[activeMap.id];
                    if (
                      existing &&
                      existing.w === img.naturalWidth &&
                      existing.h === img.naturalHeight
                    ) {
                      return prev;
                    }
                    return {
                      ...prev,
                      [activeMap.id]: { w: img.naturalWidth, h: img.naturalHeight },
                    };
                  });
                }
                const vp = viewportRef.current;
                if (vp) {
                  stageSizeRef.current = { w: vp.clientWidth, h: vp.clientHeight };
                }
                scheduleDraw();
              }}
              className="block w-full h-auto select-none pointer-events-none"
            />
          </div>

          {/* Viewport-Resolution HTML5 <canvas> Pin Layer */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Floating Hover Tooltip */}
          {hoverInfo && !isPanning && (
            <div
              className="absolute z-30 pointer-events-none px-2 py-1 rounded bg-[#0D0F14]/95 border border-white/20 shadow-lg max-w-[200px]"
              style={{
                left: Math.min(
                  Math.max(8, hoverInfo.x + 12),
                  Math.max(8, (stageSizeRef.current.w || 300) - 180)
                ),
                top: Math.max(8, hoverInfo.y - 34),
              }}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: hoverInfo.collected ? '#10b981' : hoverInfo.color }}
                />
                <span className="text-[10px] font-semibold text-white truncate">
                  {hoverInfo.title}
                </span>
              </div>
              <div className="text-[9px] text-slate-400 truncate">
                {hoverInfo.catTitle}
                {hoverInfo.collected ? ' · Collected' : ''}
              </div>
            </div>
          )}

          {/* Floating Google Maps-Style + / − Zoom Controls */}
          <div
            className="absolute bottom-2.5 right-2.5 z-40 flex flex-col rounded-md overflow-hidden border border-white/20 bg-[#0D0F14]/90 shadow-lg"
            role="group"
            aria-label="Map zoom controls"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => applyZoomAtPoint(zoomRef.current + ZOOM_STEP)}
              disabled={zoomUi >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in (+)"
              className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <div className="h-px bg-white/15" />
            <button
              type="button"
              onClick={() => applyZoomAtPoint(zoomRef.current - ZOOM_STEP)}
              disabled={zoomUi <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out (−)"
              className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* SHD Pin Detail Card */}
      {selectedPin && (
        <section
          key={selectedPin.loc.id}
          aria-label="Selected map marker details"
          className={`animate-pin-card-in p-3 space-y-2 bg-[#12151E]/95 ${
            miniMode
              ? 'absolute inset-x-2 bottom-2 z-50 rounded-xl border shadow-2xl max-h-[55%] overflow-y-auto'
              : 'rounded-md border'
          } ${selectedPin.isPolarizer ? 'border-cyan-400/55' : 'border-white/20'}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-semibold uppercase tracking-wide text-[#090B0F]"
                  style={{ backgroundColor: selectedPin.color }}
                >
                  {selectedPin.isPolarizer && (
                    <Snowflake className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  )}
                  {selectedPin.catTitle}
                </span>
                {isLocationCollected(selectedPin.loc) && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9.5px] font-semibold text-emerald-200">
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                    Collected
                  </span>
                )}
              </div>
              <h3 className="text-xs font-semibold text-white leading-snug">
                {selectedPin.loc.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedLocationId(null)}
              aria-label="Close marker details"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {selectedPin.loc.description ? (
            <div className="text-[11px] text-slate-300 bg-[#0D0F14]/80 border border-white/[0.08] rounded p-2 max-h-44 overflow-y-auto space-y-1">
              {renderSafeDescription(selectedPin.loc.description)}
            </div>
          ) : (
            <div className="text-[10.5px] text-slate-500 italic">
              No extra puzzle notes recorded for this location.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="text-[9.5px] font-mono text-slate-500 tabular-nums">
              {selectedPin.loc.latitude.toFixed(5)}, {selectedPin.loc.longitude.toFixed(5)}
            </span>

            <button
              type="button"
              onClick={() => toggleLocationCollected(selectedPin.loc)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10.5px] font-semibold border transition-colors ${
                isLocationCollected(selectedPin.loc)
                  ? 'bg-white/5 border-white/20 text-slate-200 hover:border-rose-400/50 hover:text-rose-200'
                  : 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100 hover:bg-emerald-500/30'
              }`}
            >
              <Check className="w-3 h-3" aria-hidden="true" />
              <span>{isLocationCollected(selectedPin.loc) ? 'Unmark' : 'Mark Collected ✓'}</span>
            </button>
          </div>
        </section>
      )}

      {/* Collapsible Polarizers Checklist Quick-Drawer (Visible ONLY when Polar Light Event is toggled ON and not in miniMode) */}
      {!miniMode && activeMap.hasPolarizers && polarLightEnabled && (
        <section
          aria-label="Polarizers Checklist"
          className="rounded-md border border-cyan-400/30 bg-[#12151E] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setChecklistOpen((open) => !open)}
            aria-expanded={checklistOpen}
            className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-white truncate">
                Polarizers Checklist ({polarizerChecked.length} / {POLAR_LIGHT_PINS.length} Collected)
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-300 shrink-0 transition-transform duration-200 ${
                checklistOpen ? 'rotate-180' : 'rotate-0'
              }`}
              aria-hidden="true"
            />
          </button>

          {checklistOpen && (
            <div className="px-2.5 pb-2.5 pt-2 border-t border-white/10 space-y-2.5 animate-accordion-in">
              <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-[width] duration-200"
                  style={{ width: `${polarizerProgressPct}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {polarizerRegionGroups.map((group) => {
                  const doneInRegion = group.pins.filter((p) =>
                    polarizerCheckedSet.has(p.id)
                  ).length;
                  return (
                    <div
                      key={group.region}
                      className="rounded bg-[#0D0F14]/80 border border-white/[0.08] p-2 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-slate-200 truncate">
                          {group.region}
                        </span>
                        <span className="text-[9.5px] font-mono tabular-nums text-slate-400 shrink-0">
                          {doneInRegion}/{group.pins.length}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {group.pins.map((pin) => {
                          const isChecked = polarizerCheckedSet.has(pin.id);
                          return (
                            <button
                              key={pin.id}
                              type="button"
                              onClick={() => togglePolarizerId(pin.id)}
                              aria-pressed={isChecked}
                              title={`Polarizer #${pin.id} · ${pin.region}`}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] font-mono font-semibold tabular-nums transition-colors ${
                                isChecked
                                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300/75 line-through opacity-65 hover:opacity-90'
                                  : 'bg-cyan-500/10 border-cyan-400/30 text-cyan-100 hover:bg-cyan-500/20 hover:border-cyan-300/60'
                              }`}
                            >
                              {isChecked && (
                                <Check
                                  className="w-2.5 h-2.5 text-emerald-400 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>#{pin.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Bottom Progress Bar & Reset Controls (Hidden in miniMode) */}
      {!miniMode && (
      <section
        aria-label="Map progress and controls"
        className="rounded-md border border-white/10 bg-[#12151E] px-2.5 py-2 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-white">
            {totalCollected} / {totalCount} Collected
            {normalizedQuery ? (
              <span className="ml-1.5 text-[10px] font-normal text-cyan-300">
                ({totalMatchingCount} match{totalMatchingCount === 1 ? '' : 'es'})
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleResetProgress}
              disabled={totalCollected === 0}
              title="Clear collected checkmarks for this map"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/15 text-[10px] font-semibold text-slate-200 hover:text-white hover:border-rose-400/50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Progress</span>
            </button>

            <button
              type="button"
              onClick={handleResetView}
              disabled={!isZoomedOrPanned && zoomUi === 1}
              title="Reset map zoom and pan to 1x default view"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/15 text-[10px] font-semibold text-slate-200 hover:text-white hover:border-cyan-400/50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Map</span>
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>
      )}
    </div>
  );
}
