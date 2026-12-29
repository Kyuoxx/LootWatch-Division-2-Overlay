import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  CloudUpload,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Move,
  Plus,
  RotateCcw,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import dcRawData from '../data/dc-map-data.json';
import nycRawData from '../data/nyc-map-data.json';
import mapRegionsRaw from '../data/map-regions.json';
import { findMapPinImage } from '../data/mapPinImages';
import {
  overrideKey,
  useAppAdminStatus,
  useContentOverrides,
} from '../lib/contentOverrides';
import { DevOverrideEditorModal } from './DevOverrideEditorModal';
import {
  getCurrentUtc08ResetCycleId,
  getDailyResetCountdown,
  getPolarLightEventCountdown,
  POLAR_LIGHT_END_UTC_MS,
} from '../lib/resetTimers';
import { setActiveGameMap } from '../lib/tauriOverlay';
import {
  fetchMapPinOverrides,
  loadCachedMapPinOverrides,
  subscribeMapPinOverrides,
  upsertMapPinOverrides,
  type MapPinOverrideRow,
} from '../services/supabase';

export type TacticalMapId = 'interactive-nyc' | 'interactive-dc';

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
  /** Default percentage coordinates (0–100) for Polarizer pins before cloud overrides. */
  pctX?: number;
  pctY?: number;
  polarizerId?: number;
  district?: string;
  /** Cloud `map_pin_overrides.pin_id` key (e.g. 'polarizer-1' or '24675'). */
  overridePinId?: string;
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

export type MapGlyphKind =
  | 'snowflake'
  | 'hunter'
  | 'flag'
  | 'house'
  | 'shd'
  | 'comms'
  | 'crate'
  | 'mission'
  | 'skull';

export interface TileBounds {
  z: number;
  xMin: number;
  /** Exclusive upper X tile index (e.g. xMaxInclusive + 1). */
  xMax: number;
  yMin: number;
  /** Exclusive upper Y tile index (e.g. yMaxInclusive + 1). */
  yMax: number;
}

function lngToTileX(lng: number, z: number): number {
  return ((lng + 180) / 360) * Math.pow(2, z);
}

function latToTileY(lat: number, z: number): number {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, z)
  );
}

function tileXToLng(x: number, z: number): number {
  return (x / Math.pow(2, z)) * 360 - 180;
}

function tileYToLat(y: number, z: number): number {
  const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

interface TacticalMapDef {
  id: TacticalMapId;
  /** Canonical Supabase `map_pin_overrides.map_id` ('nyc' | 'dc'). */
  cloudMapId: 'nyc' | 'dc';
  title: string;
  shortLabel: string;
  imageSrc: string;
  imageAlt: string;
  storageKey: string;
  bounds: GeoBounds;
  tileBounds: TileBounds;
  defaultCategories: number[];
  dataset: OfflineMapDataset;
  hasPolarLight: boolean;
}

interface WorldPin {
  loc: OfflineMapLocation;
  worldX: number;
  worldY: number;
  color: string;
  glyph: MapGlyphKind;
  catTitle: string;
  isPolarizer: boolean;
  overridePinId: string;
}

const POLAR_CATEGORY_ID = 9001;
const POLAR_STORAGE_KEY = 'lootwatch_map_polarizers_checked';
const POLAR_CYCLE_STORAGE_KEY = 'lootwatch_map_polarizers_cycle';
const POLAR_ENABLED_STORAGE_KEY = 'lootwatch_polar_light_enabled';
const MAP_FILTER_STATE_STORAGE_KEY = 'lootwatch_map_filter_state';

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 10.0;
const ZOOM_STEP = 0.35;

/** Exact percentage coordinates & landmarks for all 20 Polar Light Event Polarizers. */
const POLAR_LIGHT_PINS: Array<{
  id: number;
  district: string;
  x: number;
  y: number;
  landmark: string;
}> = [
  // Civic Center (7 Polarizers)
  { id: 1, district: 'Civic Center', x: 53.5, y: 33.0, landmark: 'West Civic Center / Worth St & Broadway' },
  { id: 2, district: 'Civic Center', x: 62.7, y: 25.0, landmark: 'North Civic Center / Foley Square Alley' },
  { id: 3, district: 'Civic Center', x: 68.9, y: 19.8, landmark: 'Northeast Civic Center / Chatham Square Courtyard' },
  { id: 4, district: 'Civic Center', x: 71.7, y: 30.0, landmark: 'East Civic Center / Municipal Plaza' },
  { id: 5, district: 'Civic Center', x: 77.0, y: 31.2, landmark: 'Brooklyn Bridge Approach West' },
  { id: 6, district: 'Civic Center', x: 79.3, y: 36.8, landmark: 'Brooklyn Bridge Underpass' },
  { id: 10, district: 'Civic Center', x: 56.2, y: 40.7, landmark: 'South Civic Center / City Hall Park' },
  // Two Bridges (3 Polarizers)
  { id: 7, district: 'Two Bridges', x: 75.4, y: 42.0, landmark: 'North Two Bridges / Pearl St Overpass' },
  { id: 8, district: 'Two Bridges', x: 71.2, y: 47.2, landmark: 'Central Two Bridges / Madison St Courtyard' },
  { id: 9, district: 'Two Bridges', x: 66.7, y: 50.2, landmark: 'West Two Bridges / Frankfort St Alley' },
  // Financial District (5 Polarizers)
  { id: 11, district: 'Financial District', x: 46.4, y: 60.0, landmark: 'North Financial District / Fulton St Plaza' },
  { id: 12, district: 'Financial District', x: 50.5, y: 65.2, landmark: 'East Financial District / Wall St Approach' },
  { id: 13, district: 'Financial District', x: 50.9, y: 73.0, landmark: 'Southeast Financial District / Hanover Square' },
  { id: 14, district: 'Financial District', x: 42.5, y: 70.7, landmark: 'Southwest Financial District / Exchange Place' },
  { id: 15, district: 'Financial District', x: 41.9, y: 62.8, landmark: 'West Financial District / Liberty St Courtyard' },
  // Battery Park (5 Polarizers)
  { id: 16, district: 'Battery Park', x: 28.5, y: 60.4, landmark: 'North Battery Park / World Trade Center Plaza' },
  { id: 17, district: 'Battery Park', x: 24.7, y: 66.0, landmark: 'West Battery Park / Brookfield Esplanade' },
  { id: 18, district: 'Battery Park', x: 26.7, y: 71.4, landmark: 'Central Battery Park / Rector St Promenade' },
  { id: 19, district: 'Battery Park', x: 30.0, y: 78.4, landmark: 'South Battery Park / Castle Clinton Garden' },
  { id: 20, district: 'Battery Park', x: 31.5, y: 89.4, landmark: 'South Ferry Terminal / Waterfront Pier' },
];

const POLAR_LOCATIONS: OfflineMapLocation[] = POLAR_LIGHT_PINS.map((p) => ({
  id: p.id,
  category_id: POLAR_CATEGORY_ID,
  title: `Polarizer #${p.id}`,
  latitude: 0,
  longitude: 0,
  pctX: p.x,
  pctY: p.y,
  polarizerId: p.id,
  district: p.district,
  overridePinId: `polarizer-${p.id}`,
  description: `${p.district} — ${p.landmark}`,
}));

const DC_BASE = dcRawData as OfflineMapDataset;
const NYC_BASE = nycRawData as OfflineMapDataset;

export const TACTICAL_MAPS: TacticalMapDef[] = [
  {
    id: 'interactive-nyc',
    cloudMapId: 'nyc',
    title: 'New York City Interactive Map',
    shortLabel: 'New York City',
    imageSrc: '/maps/nyc-base-map.jpg?v=2',
    imageAlt: 'New York City Tactical Map',
    storageKey: 'lootwatch_map_collected_nyc',
    tileBounds: { z: 15, xMin: 9644, xMax: 9651, yMin: 12319, yMax: 12324 },
    bounds: {
      minLng: tileXToLng(9644, 15),
      maxLng: tileXToLng(9651, 15),
      minLat: tileYToLat(12324, 15),
      maxLat: tileYToLat(12319, 15),
    },
    defaultCategories: [292, 296, 308, 331],
    dataset: NYC_BASE,
    hasPolarLight: true,
  },
  {
    id: 'interactive-dc',
    cloudMapId: 'dc',
    title: 'Washington D.C. Interactive Map',
    shortLabel: 'Washington D.C.',
    imageSrc: '/maps/dc-base-map.jpg?v=2',
    imageAlt: 'Washington D.C. Tactical Map',
    storageKey: 'lootwatch_map_collected_dc',
    tileBounds: { z: 15, xMin: 9368, xMax: 9376, yMin: 12533, yMax: 12539 },
    bounds: {
      minLng: tileXToLng(9368, 15),
      maxLng: tileXToLng(9376, 15),
      minLat: tileYToLat(12539, 15),
      maxLat: tileYToLat(12533, 15),
    },
    defaultCategories: [292, 296, 308, 331],
    dataset: DC_BASE,
    hasPolarLight: false,
  },
];

interface MapRegionPolygon {
  id: number;
  title: string;
  centerLat: number;
  centerLng: number;
  lineColor: string;
  textColor: string;
  fillColor: string | null;
  polygons: Array<Array<[number, number]>>;
}

const MAP_REGIONS = mapRegionsRaw as Record<'dc' | 'nyc', MapRegionPolygon[]>;

function isPointInRing(lng: number, lat: number, ring: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isPointInAnyRegion(lng: number, lat: number, regions: MapRegionPolygon[]): boolean {
  if (regions.length === 0) return true;
  return regions.some((r) => r.polygons.some((ring) => isPointInRing(lng, lat, ring)));
}

function cleanMapDescription(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\*\*(Location|Requirements|Items|Reward|Note)s?:\*\*\s*/gi, '')
    .replace(/\*\*/g, '')
    .replace(/_/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyOffMapBucket(mapId: 'dc' | 'nyc', loc: OfflineMapLocation): string {
  const t = `${loc.title} ${loc.description ?? ''}`.toLowerCase();
  if (mapId === 'dc') {
    if (t.includes('pentagon') || t.includes('darpa') || (loc.latitude < 38.882 && loc.longitude < -77.04)) {
      return 'Pentagon & DARPA Labs';
    }
    if (t.includes('national zoo') || t.includes('manning') || t.includes('emeline')) {
      return 'Manning National Zoo';
    }
    if (t.includes('white oak') || t.includes('ellis') || (loc.latitude > 38.903 && loc.longitude > -77.052)) {
      return 'Camp White Oak';
    }
    if (t.includes('kenly') || t.includes('college')) {
      return 'Kenly College';
    }
    if (t.includes('detention center') || t.includes('fries')) {
      return 'Detention Center Rescue (Assignment)';
    }
    if (t.includes('potomac event center')) {
      return 'Potomac Event Center (Mission)';
    }
    if (t.includes('roosevelt island')) {
      return 'Roosevelt Island Edge';
    }
    if (t.includes('underground') || t.includes('sewer')) {
      return 'Underground & Sewers';
    }
    if (t.includes('dz ') || t.includes('dark zone')) {
      return 'Dark Zone Edge';
    }
    if (t.includes('airdrop') || t.includes('orange crate')) {
      return 'Airdrop Crates (Edge)';
    }
    if (t.includes('bank headquarters')) {
      return 'Bank Headquarters (Mission)';
    }
    if (t.includes('district union')) {
      return 'District Union Arena (Mission)';
    }
    if (t.includes('capitol')) {
      return 'Capitol Building (Mission)';
    }
    return 'Other Off-Map & Misc';
  }
  if (t.includes('coney island') || loc.latitude < 40.65) return 'Coney Island';
  if (t.includes('underground') || t.includes('sewer')) return 'Underground & Sewers';
  if (t.includes('brooklyn')) return 'Brooklyn';
  return 'Other Off-Map & Misc';
}

const GROUP_LABELS: Record<number, string> = {
  39: 'Polar Light Event',
  40: 'Locations & Fast Travel',
  41: 'Collectibles & SHD Tech',
  42: 'Loot, Crates & Keys',
  43: 'Resources & Crafting',
  44: 'Missions, Hunters & Secrets',
  45: 'Materials',
};

function getCategoryStyle(cat?: OfflineMapCategory): {
  color: string;
  glyph: MapGlyphKind;
} {
  if (!cat) return { color: '#94A3B8', glyph: 'crate' };
  const title = cat.title.toLowerCase();
  if (cat.id === POLAR_CATEGORY_ID || title.includes('polarizer')) {
    return { color: '#06B6D4', glyph: 'snowflake' };
  }
  if (cat.id === 331 || title.includes('hunter')) {
    return { color: '#EF4444', glyph: 'hunter' };
  }
  if (cat.id === 292 || title.includes('control point')) {
    return { color: '#FF6B00', glyph: 'flag' };
  }
  if (cat.id === 296 || title.includes('safe room') || title.includes('safe house')) {
    return { color: '#22C55E', glyph: 'house' };
  }
  if (cat.id === 297 || title.includes('settlement')) {
    return { color: '#3B82F6', glyph: 'house' };
  }
  if (cat.id === 308 || title.includes('shd tech')) {
    return { color: '#F97316', glyph: 'shd' };
  }
  if (
    cat.id === 303 ||
    cat.id === 302 ||
    cat.id === 301 ||
    cat.id === 357 ||
    cat.id === 329 ||
    title.includes('comms') ||
    title.includes('echo') ||
    title.includes('artifact') ||
    title.includes('field data') ||
    title.includes('trophy')
  ) {
    return {
      color: cat.id === 302 || title.includes('echo') ? '#A855F7' : '#38BDF8',
      glyph: 'comms',
    };
  }
  if (
    cat.id === 309 ||
    cat.id === 310 ||
    cat.id === 328 ||
    cat.id === 334 ||
    cat.id === 356 ||
    title.includes('mission') ||
    title.includes('stronghold') ||
    title.includes('assignment')
  ) {
    return {
      color: cat.id === 310 || cat.id === 334 ? '#FBBF24' : '#FACC15',
      glyph: 'mission',
    };
  }
  if (
    cat.id === 324 ||
    cat.id === 327 ||
    title.includes('named') ||
    title.includes('contaminated')
  ) {
    return {
      color: cat.id === 327 ? '#F43F5E' : '#DC2626',
      glyph: 'skull',
    };
  }
  if (cat.id === 333 || title.includes('snitch')) {
    return { color: '#EC4899', glyph: 'hunter' };
  }
  if (cat.id === 304 || cat.id === 305 || title.includes('key') || title.includes('locked crate')) {
    return { color: '#FB923C', glyph: 'crate' };
  }
  if (cat.id === 312 || cat.id === 355 || title.includes('weapon crate')) {
    return { color: '#84CC16', glyph: 'crate' };
  }
  if (
    cat.id === 313 ||
    cat.id === 306 ||
    cat.id === 318 ||
    cat.id === 317 ||
    cat.id === 307 ||
    title.includes('airdrop') ||
    title.includes('gear') ||
    title.includes('minor loot') ||
    title.includes('terminal')
  ) {
    return { color: '#14B8A6', glyph: 'crate' };
  }
  if (
    cat.id === 319 ||
    cat.id === 320 ||
    cat.id === 321 ||
    cat.id === 322 ||
    title.includes('resupply') ||
    title.includes('ammo') ||
    title.includes('grenade')
  ) {
    return { color: '#64748B', glyph: 'crate' };
  }
  if (
    cat.group_id === 43 ||
    cat.group_id === 45 ||
    title.includes('resource') ||
    title.includes('carbon') ||
    title.includes('electronic') ||
    title.includes('titanium') ||
    title.includes('components') ||
    title.includes('food') ||
    title.includes('water')
  ) {
    return { color: '#78716C', glyph: 'crate' };
  }
  if (
    title.includes('underground') ||
    title.includes('hotel') ||
    title.includes('easter egg') ||
    title.includes('graffiti') ||
    title.includes('miscellaneous')
  ) {
    return { color: '#6366F1', glyph: 'house' };
  }
  if (title.includes('landmark') || title.includes('checkpoint') || title.includes('extraction')) {
    return { color: '#FF6B00', glyph: 'flag' };
  }
  if (title.includes('vendor') || title.includes('stash')) {
    return { color: '#3B82F6', glyph: 'house' };
  }
  return { color: '#94A3B8', glyph: 'crate' };
}

/** Crisp 1:1 SVG vector glyph matching the Canvas 2D map blips for Legend & Detail Card. */
function MapGlyphSvg({
  glyph,
  className = 'w-3 h-3',
}: {
  glyph: MapGlyphKind | 'check';
  className?: string;
}) {
  switch (glyph) {
    case 'check':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 13l4.5 4.5L19 7" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17" />
          <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" />
        </svg>
      );
    case 'hunter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 4l14 16M19 4L5 20" />
          <path d="M5 9c0-2 2-4 3-4M19 9c0-2-2-4-3-4" />
        </svg>
      );
    case 'flag':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M6 21V4" fill="none" strokeWidth="2.3" />
          <path d="M7 4h11l-3 4.5L18 13H7z" />
        </svg>
      );
    case 'house':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 3L3 10.5h2.5V20h5v-5h3v5h5v-9.5H21L12 3z" />
        </svg>
      );
    case 'shd':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
          <polygon points="12,3 21,12 12,21 3,12" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'comms':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
          <path d="M4 12v0M8 8v8M12 4v16M16 8v8M20 12v0" />
        </svg>
      );
    case 'crate':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="6" width="16" height="13" rx="2" />
          <path d="M4 11h16M10 11v3h4v-3" />
        </svg>
      );
    case 'mission':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.5l2.9 6 6.6.95-4.8 4.65 1.15 6.6L12 17.55 6.15 20.7l1.15-6.6-4.8-4.65 6.6-.95z" />
        </svg>
      );
    case 'skull':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 3C7.6 3 4 6.4 4 10.6c0 2.5 1.3 4.7 3.3 6.1V20h2.8v-1.8h3.8V20h2.8v-3.3c2-1.4 3.3-3.6 3.3-6.1C20 6.4 16.4 3 12 3zm-3 9.2a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
        </svg>
      );
  }
}

/** Draws the matching high-contrast white custom vector icon centered at (x, y) on Canvas. */
function drawCanvasGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: MapGlyphKind | 'check',
  x: number,
  y: number,
  r: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(0.8, r * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = r * 0.62;
  switch (glyph) {
    case 'check': {
      ctx.lineWidth = Math.max(1.1, r * 0.3);
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, s * 0.05);
      ctx.lineTo(-s * 0.12, s * 0.68);
      ctx.lineTo(s * 0.78, -s * 0.62);
      ctx.stroke();
      break;
    }
    case 'snowflake': {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.98);
        ctx.lineTo(0, s * 0.98);
        ctx.stroke();
        // Little crystal barbs
        ctx.beginPath();
        ctx.moveTo(-s * 0.28, -s * 0.62);
        ctx.lineTo(0, -s * 0.42);
        ctx.lineTo(s * 0.28, -s * 0.62);
        ctx.moveTo(-s * 0.28, s * 0.62);
        ctx.lineTo(0, s * 0.42);
        ctx.lineTo(s * 0.28, s * 0.62);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'hunter': {
      // Crossed axes / mask blades
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, -s * 0.72);
      ctx.lineTo(s * 0.72, s * 0.72);
      ctx.moveTo(s * 0.72, -s * 0.72);
      ctx.lineTo(-s * 0.72, s * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-s * 0.56, -s * 0.56, s * 0.28, -Math.PI * 0.7, Math.PI * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.56, -s * 0.56, s * 0.28, Math.PI * 0.9, Math.PI * 1.7);
      ctx.stroke();
      break;
    }
    case 'flag': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, s * 0.85);
      ctx.lineTo(-s * 0.45, -s * 0.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, -s * 0.78);
      ctx.lineTo(s * 0.76, -s * 0.42);
      ctx.lineTo(-s * 0.4, s * 0.02);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'house': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(s * 0.82, -s * 0.08);
      ctx.lineTo(s * 0.58, -s * 0.08);
      ctx.lineTo(s * 0.58, s * 0.74);
      ctx.lineTo(s * 0.18, s * 0.74);
      ctx.lineTo(s * 0.18, s * 0.22);
      ctx.lineTo(-s * 0.18, s * 0.22);
      ctx.lineTo(-s * 0.18, s * 0.74);
      ctx.lineTo(-s * 0.58, s * 0.74);
      ctx.lineTo(-s * 0.58, -s * 0.08);
      ctx.lineTo(-s * 0.82, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'shd': {
      // SHD Phoenix Diamond
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.92);
      ctx.lineTo(s * 0.92, 0);
      ctx.lineTo(0, s * 0.92);
      ctx.lineTo(-s * 0.92, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'comms': {
      // Audio waveform bars
      const bars = [
        { ox: -0.68, h: 0.34 },
        { ox: -0.34, h: 0.78 },
        { ox: 0, h: 0.54 },
        { ox: 0.34, h: 0.88 },
        { ox: 0.68, h: 0.34 },
      ];
      ctx.beginPath();
      for (const bar of bars) {
        ctx.moveTo(bar.ox * s, -bar.h * s);
        ctx.lineTo(bar.ox * s, bar.h * s);
      }
      ctx.stroke();
      break;
    }
    case 'crate': {
      ctx.strokeRect(-s * 0.72, -s * 0.54, s * 1.44, s * 1.08);
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, -s * 0.08);
      ctx.lineTo(s * 0.72, -s * 0.08);
      ctx.stroke();
      ctx.fillRect(-s * 0.16, -s * 0.2, s * 0.32, s * 0.34);
      break;
    }
    case 'mission': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? s * 0.92 : s * 0.4;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'skull': {
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.64, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(s * 0.38, s * 0.72);
      ctx.lineTo(-s * 0.38, s * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#090B0F';
      ctx.beginPath();
      ctx.arc(-s * 0.24, -s * 0.08, s * 0.16, 0, Math.PI * 2);
      ctx.arc(s * 0.24, -s * 0.08, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function loadCheckedIds(storageKey: string): number[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : [];
  } catch {
    return [];
  }
}

function saveCheckedIds(storageKey: string, ids: number[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

/** Loads Polarizer IDs and automatically clears them if a new 08:00 UTC daily cycle has started. */
function loadPolarizersWithDailyReset(now: Date): { ids: number[]; didReset: boolean } {
  const currentCycle = getCurrentUtc08ResetCycleId(now);
  try {
    const storedCycle = localStorage.getItem(POLAR_CYCLE_STORAGE_KEY);
    if (storedCycle !== currentCycle) {
      localStorage.setItem(POLAR_STORAGE_KEY, JSON.stringify([]));
      localStorage.setItem(POLAR_CYCLE_STORAGE_KEY, currentCycle);
      return { ids: [], didReset: storedCycle !== null };
    }
  } catch {
    // ignore storage errors
  }
  return { ids: loadCheckedIds(POLAR_STORAGE_KEY), didReset: false };
}

interface PersistedMapFilterState {
  activeCategoriesByMap?: Record<string, number[]>;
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

function renderSafeDescription(raw: string): React.ReactNode {
  const cleaned = raw
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
    .replace(/\*\*/g, '')
    .trim();
  return cleaned.split(/\n+/).map((line, i) => (
    <p key={`desc-${i}`} className="leading-snug">
      {line.trim()}
    </p>
  ));
}

interface MapsTabProps {
  isWide: boolean;
  onToggleWide: () => void;
  initialMapId?: TacticalMapId;
  miniMode?: boolean;
  onPullOutMiniMap?: (mapId: TacticalMapId) => void;
  enablePinDragEditor?: boolean;
}

export function MapsTab({
  isWide,
  onToggleWide,
  initialMapId,
  miniMode = false,
  onPullOutMiniMap,
  enablePinDragEditor = false,
}: MapsTabProps) {
  const dragEditorActive = Boolean(enablePinDragEditor) && !miniMode;
  const [activeMapId, setActiveMapId] = useState<TacticalMapId>(
    initialMapId === 'interactive-dc' ? 'interactive-dc' : 'interactive-nyc'
  );
  useEffect(() => {
    if (initialMapId) {
      setActiveMapId(initialMapId === 'interactive-dc' ? 'interactive-dc' : 'interactive-nyc');
    }
  }, [initialMapId]);

  const activeMap = useMemo(
    () => TACTICAL_MAPS.find((m) => m.id === activeMapId) ?? TACTICAL_MAPS[0],
    [activeMapId]
  );

  // Signal B: Keep Rust Discord Rich Presence synced whenever a map tab is active/switched
  const handleSelectMapTab = useCallback((nextId: TacticalMapId) => {
    setActiveMapId(nextId);
    const label =
      nextId === 'interactive-dc' ? 'Washington D.C.' : 'Lower Manhattan (NYC)';
    void setActiveGameMap(label);
  }, []);

  // Polar Light Event overlay toggle (defaults ON on New York City map)
  const [polarLightEnabled, setPolarLightEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(POLAR_ENABLED_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [polarChecklistOpen, setPolarChecklistOpen] = useState(false);

  const togglePolarLight = useCallback(() => {
    setPolarLightEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(POLAR_ENABLED_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Live 1s UTC clock for Polar Light Event countdown + automatic 08:00 UTC daily reset
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const cycleRef = useRef<string>(getCurrentUtc08ResetCycleId(new Date()));

  const [polarizerChecked, setPolarizerChecked] = useState<number[]>(() => {
    const res = loadPolarizersWithDailyReset(new Date());
    return res.ids;
  });

  const [checkedByMap, setCheckedByMap] = useState<Record<string, number[]>>(() => {
    const init: Record<string, number[]> = {};
    for (const m of TACTICAL_MAPS) {
      init[m.id] = loadCheckedIds(m.storageKey);
    }
    return init;
  });

  // Check daily 08:00 UTC rollover on mount AND every 1 second
  useEffect(() => {
    const checkReset = () => {
      const now = new Date();
      const nextCycle = getCurrentUtc08ResetCycleId(now);
      if (nextCycle !== cycleRef.current) {
        cycleRef.current = nextCycle;
        setPolarizerChecked([]);
        try {
          localStorage.setItem(POLAR_STORAGE_KEY, JSON.stringify([]));
          localStorage.setItem(POLAR_CYCLE_STORAGE_KEY, nextCycle);
        } catch {
          // ignore
        }
      }
      if (!miniMode && document.visibilityState === 'visible') {
        setNowMs(now.getTime());
      }
    };
    checkReset();
    const id = window.setInterval(checkReset, 1000);
    return () => window.clearInterval(id);
  }, [miniMode]);

  const dailyResetInfo = useMemo(() => {
    const d = getDailyResetCountdown(new Date(nowMs));
    return `${String(d.hours).padStart(2, '0')}h ${String(d.minutes).padStart(2, '0')}m`;
  }, [nowMs]);

  const polarLightCountdown = useMemo(
    () => getPolarLightEventCountdown(new Date(nowMs)),
    [nowMs]
  );

  // Active category filters per map (persisted so mini-pin-window inherits user filters)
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

  const [hideCollected, setHideCollected] = useState<boolean>(() =>
    Boolean(loadPersistedMapFilters().hideCollected)
  );
  const [legendOpen, setLegendOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPinId, setSelectedPinId] = useState<number | null>(null);
  const [zoomedPinImage, setZoomedPinImage] = useState<{ url: string; title: string } | null>(null);
  const [failedPinImageUrl, setFailedPinImageUrl] = useState<string | null>(null);
  const [editingPinOverrideId, setEditingPinOverrideId] = useState<string | null>(null);
  const adminStatus = useAppAdminStatus();
  const contentOverrides = useContentOverrides();
  const [zoomUi, setZoomUi] = useState(1);
  const [markerScale, setMarkerScale] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem('lootwatch_map_marker_scale_v1'));
      if (Number.isFinite(raw) && raw >= 0.35 && raw <= 1.6) return raw;
    } catch {
      // ignore
    }
    return 1;
  });
  const [isPanning, setIsPanning] = useState(false);
  const [imgLoadedSize, setImgLoadedSize] = useState<{ w: number; h: number } | null>(null);

  // Live cloud pin overrides synced from Supabase `map_pin_overrides`
  const [pinOverrides, setPinOverrides] = useState<
    Record<string, { x: number; y: number }>
  >(() => {
    const init: Record<string, { x: number; y: number }> = {};
    for (const row of loadCachedMapPinOverrides()) {
      init[`${row.map_id}:${row.pin_id}`] = { x: row.x, y: row.y };
    }
    return init;
  });

  // Unsaved owner drag-editor adjustments (kept separate until "Publish Pin Positions Live")
  const [draftOverrides, setDraftOverrides] = useState<
    Record<string, { map_id: string; pin_id: string; x: number; y: number }>
  >({});
  const [draggingPinId, setDraggingPinId] = useState<number | null>(null);
  const [activeDragCoords, setActiveDragCoords] = useState<{
    pinId: string;
    title: string;
    x: number;
    y: number;
  } | null>(null);
  const [isPublishingPins, setIsPublishingPins] = useState(false);
  const [publishBanner, setPublishBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    void fetchMapPinOverrides().then((rows) => {
      if (!active || rows.length === 0) return;
      const next: Record<string, { x: number; y: number }> = {};
      for (const row of rows) {
        next[`${row.map_id}:${row.pin_id}`] = { x: row.x, y: row.y };
      }
      setPinOverrides(next);
    });

    const unsubscribe = subscribeMapPinOverrides((evt) => {
      if (!active) return;
      if (evt.type === 'DELETE' && evt.mapId && evt.pinId) {
        const key = `${evt.mapId}:${evt.pinId}`;
        setPinOverrides((prev) => {
          if (!(key in prev)) return prev;
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
        return;
      }
      if (evt.row) {
        const row = evt.row;
        setPinOverrides((prev) => ({
          ...prev,
          [`${row.map_id}:${row.pin_id}`]: { x: row.x, y: row.y },
        }));
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!publishBanner || publishBanner.kind !== 'success') return;
    const t = window.setTimeout(() => setPublishBanner(null), 3600);
    return () => window.clearTimeout(t);
  }, [publishBanner]);

  // Save filter state across main overlay & mini-pin-window
  useEffect(() => {
    if (miniMode) return;
    try {
      const state: PersistedMapFilterState = {
        activeCategoriesByMap,
        hideCollected,
      };
      localStorage.setItem(MAP_FILTER_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [activeCategoriesByMap, hideCollected, miniMode]);

  // Live cross-window storage sync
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
        if (typeof saved.hideCollected === 'boolean') {
          setHideCollected(saved.hideCollected);
        }
      } else if (e.key === POLAR_STORAGE_KEY || e.key === POLAR_CYCLE_STORAGE_KEY) {
        setPolarizerChecked(loadPolarizersWithDailyReset(new Date()).ids);
      } else if (e.key === POLAR_ENABLED_STORAGE_KEY) {
        setPolarLightEnabled(e.newValue === null ? true : e.newValue === 'true');
      } else if (e.key && TACTICAL_MAPS.some((m) => m.storageKey === e.key)) {
        const next: Record<string, number[]> = {};
        for (const m of TACTICAL_MAPS) {
          next[m.id] = loadCheckedIds(m.storageKey);
        }
        setCheckedByMap(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Load current map image for locked native-resolution Canvas rendering
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const zoomRef = useRef(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const panDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const pinDragRef = useRef<{
    pointerId: number;
    pinId: number;
    overridePinId: string;
    title: string;
    moved: boolean;
  } | null>(null);

  const [hoveredPinId, setHoveredPinId] = useState<number | null>(null);
  const [miscDrawerOpen, setMiscDrawerOpen] = useState(false);
  const [showOffMapOnCanvas, setShowOffMapOnCanvas] = useState(false);
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [expandedMiscBuckets, setExpandedMiscBuckets] = useState<Set<string>>(
    () => new Set()
  );

  // Reset pan/zoom/selection when switching maps
  useEffect(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    setZoomUi(1);
    setSelectedPinId(null);
    setHoveredPinId(null);
    setSelectedZone('all');
    setImgLoadedSize(null);
    setSearchQuery('');

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      const vp = viewportRef.current;
      if (canvas) {
        if (miniMode && vp && vp.clientWidth > 0 && vp.clientHeight > 0) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const cw = Math.max(1, Math.round(vp.clientWidth * dpr));
          const ch = Math.max(1, Math.round(vp.clientHeight * dpr));
          canvas.width = cw;
          canvas.height = ch;
          const coverScale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
          panRef.current = {
            x: (cw - img.naturalWidth * coverScale) / 2,
            y: (ch - img.naturalHeight * coverScale) / 2,
          };
        } else {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          panRef.current = { x: 0, y: 0 };
        }
      }
      setImgLoadedSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = activeMap.imageSrc;

    return () => {
      img.onload = null;
    };
  }, [activeMap.imageSrc, miniMode]);

  const categoryById = useMemo(() => {
    const map = new Map<number, OfflineMapCategory>();
    for (const c of activeMap.dataset.categories) map.set(c.id, c);
    return map;
  }, [activeMap]);

  const activeCategorySet = useMemo(() => {
    return new Set(activeCategoriesByMap[activeMap.id] ?? activeMap.defaultCategories);
  }, [activeCategoriesByMap, activeMap]);

  const checkedSet = useMemo(() => {
    return new Set(checkedByMap[activeMap.id] ?? []);
  }, [activeMap, checkedByMap]);

  const polarizerCheckedSet = useMemo(
    () => new Set(polarizerChecked),
    [polarizerChecked]
  );

  const offMapLocations = useMemo(() => {
    const regions = MAP_REGIONS[activeMap.cloudMapId] ?? [];
    if (regions.length === 0) return [] as OfflineMapLocation[];
    return activeMap.dataset.locations.filter(
      (loc) => !isPointInAnyRegion(loc.longitude, loc.latitude, regions)
    );
  }, [activeMap]);

  const offMapIdSet = useMemo(
    () => new Set(offMapLocations.map((l) => l.id)),
    [offMapLocations]
  );

  const offMapGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groups = new Map<
      string,
      Array<{ loc: OfflineMapLocation; catTitle: string; color: string }>
    >();
    for (const loc of offMapLocations) {
      const cat = categoryById.get(loc.category_id);
      const catTitle = cat?.title ?? 'Location';
      if (hideCollected && checkedSet.has(loc.id)) continue;
      if (q) {
        const hay = `${loc.title} ${catTitle} ${loc.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const bucket = classifyOffMapBucket(activeMap.cloudMapId, loc);
      const { color } = getCategoryStyle(cat);
      const list = groups.get(bucket) ?? [];
      list.push({ loc, catTitle, color });
      groups.set(bucket, list);
    }
    return Array.from(groups.entries()).map(([bucket, items]) => ({
      bucket,
      items: items.sort(
        (a, b) =>
          a.catTitle.localeCompare(b.catTitle) ||
          a.loc.title.localeCompare(b.loc.title)
      ),
    }));
  }, [activeMap.cloudMapId, categoryById, checkedSet, hideCollected, offMapLocations, searchQuery]);

  // Project every pin directly onto locked native image pixel coordinates (worldX, worldY).
  // Draft drag edits override live Supabase `map_pin_overrides` (map_id='nyc'|'dc'),
  // which override default coordinates for BOTH standard pins AND all 20 Polarizers.
  const allWorldPins = useMemo<WorldPin[]>(() => {
    if (!imgLoadedSize) return [];
    const { w, h } = imgLoadedSize;
    const out: WorldPin[] = [];

    // 1. Standard NYC or D.C. markers projected with exact Web Mercator tile math
    const tb = activeMap.tileBounds;
    for (const loc of activeMap.dataset.locations) {
      if (!showOffMapOnCanvas && offMapIdSet.has(loc.id)) continue;
      const overridePinId = String(loc.id);
      const overrideKey = `${activeMap.cloudMapId}:${overridePinId}`;
      const draft = draftOverrides[overrideKey];
      const cloud = pinOverrides[overrideKey];
      let worldX = 0;
      let worldY = 0;

      if (draft) {
        worldX = (draft.x / 100) * w;
        worldY = (draft.y / 100) * h;
      } else if (cloud) {
        worldX = (cloud.x / 100) * w;
        worldY = (cloud.y / 100) * h;
      } else {
        const normX = (lngToTileX(loc.longitude, tb.z) - tb.xMin) / (tb.xMax - tb.xMin);
        const normY = (latToTileY(loc.latitude, tb.z) - tb.yMin) / (tb.yMax - tb.yMin);
        if (normX < 0 || normX > 1 || normY < 0 || normY > 1) continue;
        worldX = normX * w;
        worldY = normY * h;
      }

      const cat = categoryById.get(loc.category_id);
      const { color, glyph } = getCategoryStyle(cat);
      out.push({
        loc,
        worldX,
        worldY,
        color,
        glyph,
        catTitle: cat?.title ?? 'Location',
        isPolarizer: false,
        overridePinId,
      });
    }

    // 2. All 20 Polar Light Event Polarizers merged directly onto New York City
    if (activeMap.hasPolarLight && polarLightEnabled) {
      for (const loc of POLAR_LOCATIONS) {
        const overridePinId = loc.overridePinId ?? `polarizer-${loc.id}`;
        const overrideKey = `${activeMap.cloudMapId}:${overridePinId}`;
        const draft = draftOverrides[overrideKey];
        const cloud = pinOverrides[overrideKey];
        const xPct = draft ? draft.x : cloud ? cloud.x : (loc.pctX ?? 50);
        const yPct = draft ? draft.y : cloud ? cloud.y : (loc.pctY ?? 50);

        out.push({
          loc,
          worldX: (xPct / 100) * w,
          worldY: (yPct / 100) * h,
          color: '#06B6D4',
          glyph: 'snowflake',
          catTitle: 'Polarizer',
          isPolarizer: true,
          overridePinId,
        });
      }
    }

    return out;
  }, [activeMap, categoryById, draftOverrides, imgLoadedSize, offMapIdSet, pinOverrides, polarLightEnabled, showOffMapOnCanvas]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visiblePins = useMemo(() => {
    const zoneRegion =
      selectedZone !== 'all'
        ? (MAP_REGIONS[activeMap.cloudMapId] ?? []).find(
            (r) => r.title === selectedZone
          ) ?? null
        : null;
    return allWorldPins.filter((pin) => {
      if (!pin.isPolarizer && !activeCategorySet.has(pin.loc.category_id)) return false;
      if (zoneRegion && !zoneRegion.polygons.some((ring) => isPointInRing(pin.loc.longitude, pin.loc.latitude, ring))) {
        return false;
      }
      const isDone = pin.isPolarizer
        ? polarizerCheckedSet.has(pin.loc.id)
        : checkedSet.has(pin.loc.id);
      if (hideCollected && isDone) return false;
      if (normalizedQuery) {
        const hay = `${pin.loc.title} ${pin.catTitle} ${pin.loc.district ?? ''} ${pin.loc.description ?? ''}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [activeCategorySet, activeMap.cloudMapId, allWorldPins, checkedSet, hideCollected, normalizedQuery, polarizerCheckedSet, selectedZone]);

  const zoneOptions = useMemo(() => {
    const regions = MAP_REGIONS[activeMap.cloudMapId] ?? [];
    return regions
      .map((r) => {
        const count = activeMap.dataset.locations.filter((loc) =>
          r.polygons.some((ring) => isPointInRing(loc.longitude, loc.latitude, ring))
        ).length;
        return { title: r.title, count };
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [activeMap]);

  const visiblePinsRef = useRef(visiblePins);
  visiblePinsRef.current = visiblePins;
  const checkedSetRef = useRef(checkedSet);
  checkedSetRef.current = checkedSet;
  const polarizerCheckedSetRef = useRef(polarizerCheckedSet);
  polarizerCheckedSetRef.current = polarizerCheckedSet;
  const selectedPinIdRef = useRef(selectedPinId);
  selectedPinIdRef.current = selectedPinId;
  const hoveredPinIdRef = useRef(hoveredPinId);
  hoveredPinIdRef.current = hoveredPinId;
  const draftOverridesRef = useRef(draftOverrides);
  draftOverridesRef.current = draftOverrides;
  const dragEditorActiveRef = useRef(dragEditorActive);
  const markerScaleRef = useRef(markerScale);
  markerScaleRef.current = markerScale;
  dragEditorActiveRef.current = dragEditorActive;
  const cloudMapIdRef = useRef(activeMap.cloudMapId);
  cloudMapIdRef.current = activeMap.cloudMapId;
  const activeTileBoundsRef = useRef(activeMap.tileBounds);
  activeTileBoundsRef.current = activeMap.tileBounds;
  const selectedZoneRef = useRef(selectedZone);
  selectedZoneRef.current = selectedZone;

  const getBaseScale = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!miniMode || !canvas || !img || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      return 1;
    }
    return Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  }, [miniMode]);

  const clampPan = useCallback(
    (x: number, y: number, z: number) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return { x: 0, y: 0 };
      const worldW = img.naturalWidth || canvas.width;
      const worldH = img.naturalHeight || canvas.height;
      const scale = getBaseScale() * z;
      const scaledW = worldW * scale;
      const scaledH = worldH * scale;
      const clampedX =
        scaledW <= canvas.width
          ? (canvas.width - scaledW) / 2
          : Math.min(0, Math.max(canvas.width - scaledW, x));
      const clampedY =
        scaledH <= canvas.height
          ? (canvas.height - scaledH) / 2
          : Math.min(0, Math.max(canvas.height - scaledH, y));
      return { x: clampedX, y: clampedY };
    },
    [getBaseScale]
  );

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const worldW = img.naturalWidth;
    const worldH = img.naturalHeight;
    const z = zoomRef.current;
    const baseScale = getBaseScale();
    const scale = baseScale * z;
    const pan = panRef.current;
    const rect = canvas.getBoundingClientRect();
    const displayPerCanvas = rect.width > 0 ? rect.width / canvas.width : 0.3;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#090B0F';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply cover-fit + pan & zoom transform directly in image world space
    ctx.setTransform(scale, 0, 0, scale, pan.x, pan.y);
    ctx.drawImage(img, 0, 0, worldW, worldH);

    // Draw exact division2map.com zone polygons, subtle fills, and centered labels underneath all pins
    const curMapId = cloudMapIdRef.current;
    const tb = activeTileBoundsRef.current;
    const regions = MAP_REGIONS[curMapId] ?? [];
    if (regions.length > 0) {
      const overlayScale = Math.max(0.05, displayPerCanvas * scale);
      const borderWidth = Math.max(0.9, 1.35 / overlayScale);
      const fontSize = Math.max(7.5, (miniMode ? 9 : 10) / overlayScale);

      // 1. Zone fills & crisp border lines (highlight focused zone if selected)
      const focusedZone = selectedZoneRef.current;
      ctx.save();
      ctx.lineJoin = 'round';
      for (const region of regions) {
        const isDz = region.title.startsWith('DZ ');
        const isFocused = focusedZone !== 'all' && region.title === focusedZone;
        const isDimmed = focusedZone !== 'all' && !isFocused;
        ctx.lineWidth = isFocused ? borderWidth * 2.1 : borderWidth;
        for (const ring of region.polygons) {
          if (ring.length < 3) continue;
          ctx.beginPath();
          for (let i = 0; i < ring.length; i++) {
            const [lng, lat] = ring[i];
            const px =
              ((lngToTileX(lng, tb.z) - tb.xMin) / (tb.xMax - tb.xMin)) * worldW;
            const py =
              ((latToTileY(lat, tb.z) - tb.yMin) / (tb.yMax - tb.yMin)) * worldH;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          if (isFocused) {
            ctx.fillStyle = isDz
              ? 'rgba(255, 90, 31, 0.22)'
              : 'rgba(255, 107, 0, 0.10)';
            ctx.fill();
            ctx.strokeStyle = isDz ? '#FF7847' : '#FF6B00';
          } else if (isDimmed) {
            ctx.fillStyle = 'rgba(9, 11, 15, 0.42)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
          } else {
            ctx.fillStyle = isDz
              ? 'rgba(255, 90, 31, 0.14)'
              : 'rgba(255, 255, 255, 0.03)';
            ctx.fill();
            ctx.strokeStyle = isDz
              ? 'rgba(255, 107, 43, 0.85)'
              : 'rgba(255, 255, 255, 0.55)';
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    const pins = visiblePinsRef.current;
    const done = checkedSetRef.current;
    const polarDone = polarizerCheckedSetRef.current;
    const selId = selectedPinIdRef.current;
    const hovId = hoveredPinIdRef.current;

    const drafts = draftOverridesRef.current;
    const editorOn = dragEditorActiveRef.current;
    const curCloudMapId = cloudMapIdRef.current;

    // Density- & zoom-adaptive blip radius so hundreds/thousands of pins never bury the map.
    const zoomFactor = Math.min(1, Math.max(0, (z - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)));
    const densityTierBase =
      pins.length > 400 ? 3.8 : pins.length > 120 ? 5.2 : pins.length > 50 ? 6.5 : 7.8;
    const baseScreenRadius =
      (miniMode
        ? densityTierBase + zoomFactor * 2.5
        : densityTierBase + zoomFactor * 3.5) *
      Math.max(0.35, Math.min(1.6, markerScaleRef.current));
    const pxScale = Math.max(0.05, displayPerCanvas * scale);
    const r = Math.max(1.5, baseScreenRadius / pxScale);
    const outlineW = Math.max(0.6, (pins.length > 400 ? 0.9 : 1.35) / pxScale);
    const showGlyphDefault = baseScreenRadius >= 5.6;

    const drawPin = (pin: WorldPin, isSel: boolean, isHov: boolean) => {
      const isDone = pin.isPolarizer ? polarDone.has(pin.loc.id) : done.has(pin.loc.id);
      const isEdited = editorOn && `${curCloudMapId}:${pin.overridePinId}` in drafts;
      const radius = isSel
        ? Math.max(r * 1.45, 9.5 / pxScale)
        : isHov
          ? Math.max(r * 1.3, 8.2 / pxScale)
          : r;

      // Subtle amber dashed ring highlights pins repositioned in the owner Drag-Editor
      if (isEdited) {
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([outlineW * 2, outlineW * 1.4]);
        ctx.arc(pin.worldX, pin.worldY, radius + outlineW * 2.2, 0, Math.PI * 2);
        ctx.lineWidth = outlineW * 1.1;
        ctx.strokeStyle = '#FBBF24';
        ctx.stroke();
        ctx.restore();
      }

      // Subtle dark halo for instant contrast on light & dark map tiles
      ctx.beginPath();
      ctx.arc(pin.worldX, pin.worldY, radius + outlineW * 0.75, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? 'rgba(255,255,255,0.95)' : 'rgba(9,11,15,0.72)';
      ctx.fill();

      // Main colored blip disc
      ctx.beginPath();
      ctx.arc(pin.worldX, pin.worldY, radius, 0, Math.PI * 2);
      ctx.fillStyle = isDone ? '#10B981' : pin.color;
      ctx.fill();

      ctx.lineWidth = isSel ? outlineW * 1.35 : outlineW * 0.75;
      ctx.strokeStyle = isSel ? '#FFFFFF' : 'rgba(255,255,255,0.72)';
      ctx.stroke();

      // Draw inner vector glyph when zoomed in, hovered/selected, or in focused layers
      if (showGlyphDefault || isSel || isHov || pin.isPolarizer) {
        drawCanvasGlyph(
          ctx,
          isDone ? 'check' : pin.glyph,
          pin.worldX,
          pin.worldY,
          radius
        );
      }

      // Tiny crisp number label underneath Polarizers for fast route scanning
      if (pin.isPolarizer && pin.loc.polarizerId) {
        const fontSize = Math.max(8, 9.5 / pxScale);
        ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const label = `#${pin.loc.polarizerId}`;
        const ly = pin.worldY + radius + outlineW * 0.9;
        ctx.fillStyle = 'rgba(9,11,15,0.86)';
        const tw = ctx.measureText(label).width;
        ctx.fillRect(
          pin.worldX - tw / 2 - 2 / pxScale,
          ly,
          tw + 4 / pxScale,
          fontSize * 1.15
        );
        ctx.fillStyle = isDone ? '#6EE7B7' : '#67E8F9';
        ctx.fillText(label, pin.worldX, ly + fontSize * 0.08);
      }
    };

    // Draw standard pins first, then hovered & selected pins on top so they are never buried
    let hoveredPin: WorldPin | null = null;
    let selectedPinItem: WorldPin | null = null;
    for (const pin of pins) {
      if (pin.loc.id === selId) {
        selectedPinItem = pin;
        continue;
      }
      if (pin.loc.id === hovId) {
        hoveredPin = pin;
        continue;
      }
      drawPin(pin, false, false);
    }
    // Draw crisp zone name pills ON TOP of regular pins so zone names are always legible
    if (regions.length > 0) {
      const overlayScale = Math.max(0.05, displayPerCanvas * scale);
      const focusedZone = selectedZoneRef.current;
      const baseFontPx =
        focusedZone !== 'all'
          ? miniMode
            ? 10
            : 11
          : z < 1.45
            ? miniMode
              ? 6.8
              : 7.5
            : z < 2.2
              ? miniMode
                ? 8
                : 8.8
              : miniMode
                ? 9
                : 9.8;
      const fontSize = Math.max(6.2, baseFontPx / overlayScale);
      const padX = (focusedZone !== 'all' ? 5 : 3.2) / overlayScale;
      const padY = (focusedZone !== 'all' ? 2.4 : 1.5) / overlayScale;
      ctx.save();
      ctx.font = `700 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const region of regions) {
        if (!Number.isFinite(region.centerLat) || !Number.isFinite(region.centerLng)) {
          continue;
        }
        const isFocused = focusedZone !== 'all' && region.title === focusedZone;
        if (focusedZone !== 'all' && !isFocused) continue;
        const nx =
          (lngToTileX(region.centerLng, tb.z) - tb.xMin) / (tb.xMax - tb.xMin);
        const ny =
          (latToTileY(region.centerLat, tb.z) - tb.yMin) / (tb.yMax - tb.yMin);
        if (nx < 0 || nx > 1 || ny < 0 || ny > 1) continue;
        const zx = nx * worldW;
        const zy = ny * worldH;
        const isDz = region.title.startsWith('DZ ');
        const label = region.title.toUpperCase();
        const tw = ctx.measureText(label).width;
        const boxW = tw + padX * 2;
        const boxH = fontSize + padY * 2;
        ctx.fillStyle = isFocused
          ? 'rgba(15, 20, 32, 0.94)'
          : 'rgba(9, 11, 15, 0.78)';
        ctx.fillRect(zx - boxW / 2, zy - boxH / 2, boxW, boxH);
        ctx.strokeStyle = isFocused
          ? '#FF6B00'
          : isDz
            ? 'rgba(255, 107, 43, 0.65)'
            : 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = Math.max(0.6, (isFocused ? 1.2 : 0.7) / overlayScale);
        ctx.strokeRect(zx - boxW / 2, zy - boxH / 2, boxW, boxH);
        ctx.fillStyle = isDz
          ? '#FF9B6B'
          : isFocused
            ? '#FFFFFF'
            : 'rgba(241, 245, 249, 0.95)';
        ctx.fillText(label, zx, zy + fontSize * 0.04);
      }
      ctx.restore();
    }

    if (hoveredPin) drawPin(hoveredPin, false, true);
    if (selectedPinItem) drawPin(selectedPinItem, true, false);
  }, [getBaseScale, miniMode]);

  const scheduleDraw = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      drawFrame();
    });
  }, [drawFrame]);

  useEffect(() => {
    scheduleDraw();
  }, [visiblePins, checkedSet, selectedPinId, hoveredPinId, imgLoadedSize, scheduleDraw]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Re-draw crisply & keep cover-fit full-bleed when viewport resizes (e.g., resizing mini-pin-window)
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof ResizeObserver === 'undefined') return;
    const syncSizeAndDraw = () => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (miniMode && canvas && img && vp.clientWidth > 0 && vp.clientHeight > 0) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = Math.max(1, Math.round(vp.clientWidth * dpr));
        const ch = Math.max(1, Math.round(vp.clientHeight * dpr));
        if (canvas.width !== cw || canvas.height !== ch) {
          const oldW = canvas.width;
          const oldH = canvas.height;
          canvas.width = cw;
          canvas.height = ch;
          const coverScale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
          if (zoomRef.current <= 1.001 && (oldW <= 0 || oldH <= 0)) {
            panRef.current = {
              x: (cw - img.naturalWidth * coverScale) / 2,
              y: (ch - img.naturalHeight * coverScale) / 2,
            };
          } else {
            panRef.current = clampPan(panRef.current.x, panRef.current.y, zoomRef.current);
          }
        }
      }
      scheduleDraw();
    };
    syncSizeAndDraw();
    const ro = new ResizeObserver(syncSizeAndDraw);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [clampPan, miniMode, scheduleDraw]);

  const applyZoomAtCanvasPoint = useCallback(
    (nextZoomRaw: number, focusCanvasX?: number, focusCanvasY?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const baseScale = getBaseScale();
      const oldScale = baseScale * zoomRef.current;
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoomRaw.toFixed(2))));
      const newScale = baseScale * newZoom;
      const cx = focusCanvasX ?? canvas.width / 2;
      const cy = focusCanvasY ?? canvas.height / 2;
      const worldX = (cx - panRef.current.x) / oldScale;
      const worldY = (cy - panRef.current.y) / oldScale;
      const nextPan = clampPan(cx - worldX * newScale, cy - worldY * newScale, newZoom);
      zoomRef.current = newZoom;
      panRef.current = nextPan;
      setZoomUi(newZoom);
      scheduleDraw();
    },
    [clampPan, getBaseScale, scheduleDraw]
  );

  // Wheel zoom (non-passive so scrolling zooms cleanly without scrolling the outer panel)
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const canvasX = (e.clientX - rect.left) * scaleX;
      const canvasY = (e.clientY - rect.top) * scaleY;
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      applyZoomAtCanvasPoint(zoomRef.current + delta, canvasX, canvasY);
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [applyZoomAtCanvasPoint]);

  // Exact inverse pan/zoom hit-testing against pin (worldX, worldY)
  const hitTestPin = useCallback((clientX: number, clientY: number): WorldPin | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = (clientX - rect.left) * scaleX;
    const canvasY = (clientY - rect.top) * scaleY;
    const scale = getBaseScale() * zoomRef.current;
    const pan = panRef.current;
    const worldX = (canvasX - pan.x) / scale;
    const worldY = (canvasY - pan.y) / scale;

    const displayPerCanvas = rect.width / canvas.width;
    const hitRadius = 15 / Math.max(0.05, displayPerCanvas * scale);
    const hitSq = hitRadius * hitRadius;

    let best: WorldPin | null = null;
    let bestDistSq = hitSq;
    const pins = visiblePinsRef.current;
    for (let i = pins.length - 1; i >= 0; i--) {
      const p = pins[i];
      const dx = p.worldX - worldX;
      const dy = p.worldY - worldY;
      const d2 = dx * dx + dy * dy;
      if (d2 <= bestDistSq) {
        bestDistSq = d2;
        best = p;
      }
    }
    return best;
  }, [getBaseScale]);

  // Convert pointer screen coords to exact (0–100%) relative to locked img.naturalWidth x img.naturalHeight
  const clientToMapPct = useCallback((clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || img.naturalWidth <= 0 || img.naturalHeight <= 0) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = (clientX - rect.left) * scaleX;
    const canvasY = (clientY - rect.top) * scaleY;
    const scale = getBaseScale() * zoomRef.current;
    const worldX = (canvasX - panRef.current.x) / scale;
    const worldY = (canvasY - panRef.current.y) / scale;
    const xPct = Math.round(Math.min(100, Math.max(0, (worldX / img.naturalWidth) * 100)) * 100) / 100;
    const yPct = Math.round(Math.min(100, Math.max(0, (worldY / img.naturalHeight) * 100)) * 100) / 100;
    return { x: xPct, y: yPct };
  }, [getBaseScale]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;

    // Owner-only Drag-Editor: grabbing any pin moves it smoothly in exact (x%, y%) space
    if (dragEditorActive) {
      const hit = hitTestPin(e.clientX, e.clientY);
      if (hit) {
        e.currentTarget.setPointerCapture(e.pointerId);
        pinDragRef.current = {
          pointerId: e.pointerId,
          pinId: hit.loc.id,
          overridePinId: hit.overridePinId,
          title: hit.loc.title,
          moved: false,
        };
        setDraggingPinId(hit.loc.id);
        setSelectedPinId(null);
        const pct = clientToMapPct(e.clientX, e.clientY);
        if (pct) {
          setActiveDragCoords({
            pinId: hit.overridePinId,
            title: hit.loc.title,
            x: pct.x,
            y: pct.y,
          });
        }
        return;
      }
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pDrag = pinDragRef.current;
    if (pDrag && pDrag.pointerId === e.pointerId) {
      const pct = clientToMapPct(e.clientX, e.clientY);
      if (pct) {
        pDrag.moved = true;
        const key = `${activeMap.cloudMapId}:${pDrag.overridePinId}`;
        setDraftOverrides((prev) => ({
          ...prev,
          [key]: {
            map_id: activeMap.cloudMapId,
            pin_id: pDrag.overridePinId,
            x: pct.x,
            y: pct.y,
          },
        }));
        setActiveDragCoords({
          pinId: pDrag.overridePinId,
          title: pDrag.title,
          x: pct.x,
          y: pct.y,
        });
        scheduleDraw();
      }
      return;
    }

    const drag = panDragRef.current;
    const canvas = canvasRef.current;
    if (drag && drag.pointerId === e.pointerId && canvas) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
        setIsPanning(true);
      }
      if (drag.moved && (zoomRef.current > 1.001 || miniMode)) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / Math.max(1, rect.width);
        const scaleY = canvas.height / Math.max(1, rect.height);
        panRef.current = clampPan(
          drag.originX + dx * scaleX,
          drag.originY + dy * scaleY,
          zoomRef.current
        );
        scheduleDraw();
      }
      return;
    }
    const hit = hitTestPin(e.clientX, e.clientY);
    setHoveredPinId(hit?.loc.id ?? null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pDrag = pinDragRef.current;
    if (pDrag && pDrag.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const wasClick = !pDrag.moved;
      const pinId = pDrag.pinId;
      pinDragRef.current = null;
      setDraggingPinId(null);
      if (wasClick) {
        setSelectedPinId(pinId);
      }
      return;
    }

    const drag = panDragRef.current;
    if (drag && drag.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const wasClick = !drag.moved;
      panDragRef.current = null;
      setIsPanning(false);
      if (wasClick) {
        const hit = hitTestPin(e.clientX, e.clientY);
        setSelectedPinId(hit ? hit.loc.id : null);
      }
    }
  };

  const draftList = useMemo<MapPinOverrideRow[]>(
    () => Object.values(draftOverrides),
    [draftOverrides]
  );

  const handlePublishPinOverrides = useCallback(async () => {
    if (draftList.length === 0 || isPublishingPins) return;
    setIsPublishingPins(true);
    setPublishBanner(null);
    const result = await upsertMapPinOverrides(draftList);
    setIsPublishingPins(false);
    if (result.ok) {
      setPinOverrides((prev) => {
        const next = { ...prev };
        for (const row of draftList) {
          next[`${row.map_id}:${row.pin_id}`] = { x: row.x, y: row.y };
        }
        return next;
      });
      setDraftOverrides({});
      setActiveDragCoords(null);
      setPublishBanner({
        kind: 'success',
        text: 'Published Live to All Users!',
      });
    } else {
      setPublishBanner({
        kind: 'error',
        text: result.error || 'Could not publish pin positions to Supabase.',
      });
    }
  }, [draftList, isPublishingPins]);

  const toggleCollected = useCallback(
    (locId: number, isPolarizerPin = false) => {
      if (isPolarizerPin) {
        setPolarizerChecked((prev) => {
          const next = prev.includes(locId)
            ? prev.filter((id) => id !== locId)
            : [...prev, locId].sort((a, b) => a - b);
          saveCheckedIds(POLAR_STORAGE_KEY, next);
          try {
            localStorage.setItem(
              POLAR_CYCLE_STORAGE_KEY,
              getCurrentUtc08ResetCycleId(new Date())
            );
          } catch {
            // ignore
          }
          return next;
        });
      } else {
        setCheckedByMap((prev) => {
          const current = prev[activeMap.id] ?? [];
          const next = current.includes(locId)
            ? current.filter((id) => id !== locId)
            : [...current, locId];
          saveCheckedIds(activeMap.storageKey, next);
          return { ...prev, [activeMap.id]: next };
        });
      }
    },
    [activeMap]
  );

  const toggleCategory = (catId: number) => {
    setActiveCategoriesByMap((prev) => {
      const current = new Set(prev[activeMap.id] ?? activeMap.defaultCategories);
      if (current.has(catId)) current.delete(catId);
      else current.add(catId);
      return { ...prev, [activeMap.id]: Array.from(current) };
    });
  };

  const handleResetView = () => {
    zoomRef.current = 1;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (miniMode && canvas && img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const coverScale = getBaseScale();
      panRef.current = {
        x: (canvas.width - img.naturalWidth * coverScale) / 2,
        y: (canvas.height - img.naturalHeight * coverScale) / 2,
      };
    } else {
      panRef.current = { x: 0, y: 0 };
    }
    setZoomUi(1);
    scheduleDraw();
  };

  const handleResetPolarizers = useCallback(() => {
    setPolarizerChecked([]);
    saveCheckedIds(POLAR_STORAGE_KEY, []);
    try {
      localStorage.setItem(
        POLAR_CYCLE_STORAGE_KEY,
        getCurrentUtc08ResetCycleId(new Date())
      );
    } catch {
      // ignore
    }
  }, []);

  const handleResetProgress = () => {
    setCheckedByMap((prev) => ({ ...prev, [activeMap.id]: [] }));
    saveCheckedIds(activeMap.storageKey, []);
  };

  const selectedPin = useMemo(
    () =>
      selectedPinId !== null
        ? visiblePins.find((p) => p.loc.id === selectedPinId) ??
          allWorldPins.find((p) => p.loc.id === selectedPinId) ??
          null
        : null,
    [allWorldPins, selectedPinId, visiblePins]
  );

  // Floating detail card anchored directly to the RIGHT of the clicked blip (auto-flips left near right edge)
  const detailCardStyle = useMemo<React.CSSProperties | null>(() => {
    if (!selectedPin) return null;
    const canvas = canvasRef.current;
    const vp = viewportRef.current;
    if (!canvas || !vp || canvas.width <= 0 || canvas.height <= 0) return null;
    const rect = canvas.getBoundingClientRect();
    const vpRect = vp.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;
    const offsetX = rect.left - vpRect.left;
    const offsetY = rect.top - vpRect.top;

    const scale = getBaseScale() * zoomRef.current;
    const sx = offsetX + (selectedPin.worldX * scale + panRef.current.x) * scaleX;
    const sy = offsetY + (selectedPin.worldY * scale + panRef.current.y) * scaleY;
    const cardW = 224;
    const cardH = 148;
    const flipLeft = sx > vpRect.width - 240;
    const left = flipLeft
      ? Math.max(8, sx - cardW - 18)
      : Math.min(Math.max(8, vpRect.width - cardW - 8), sx + 18);
    const top = Math.min(Math.max(8, sy - 12), Math.max(8, vpRect.height - cardH - 8));
    return { left, top, width: cardW };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPin, zoomUi, isPanning, imgLoadedSize]);

  // Group categories for legend
  const groupedCategories = useMemo(() => {
    const groups = new Map<number, OfflineMapCategory[]>();
    for (const cat of activeMap.dataset.categories) {
      const list = groups.get(cat.group_id) ?? [];
      list.push(cat);
      groups.set(cat.group_id, list);
    }
    return Array.from(groups.entries()).map(([groupId, cats]) => ({
      groupId,
      title: GROUP_LABELS[groupId] ?? 'Other',
      cats,
    }));
  }, [activeMap]);

  const totalCount = activeMap.dataset.locations.length;
  const totalCollected = checkedByMap[activeMap.id]?.length ?? 0;

  return (
    <div
      className={
        miniMode
          ? 'relative w-full h-full flex flex-col bg-[#090B0F] overflow-hidden'
          : 'space-y-2'
      }
    >
      {/* Top 2-Map Switcher (New York City + Washington D.C.) & Compact Controls */}
      {!miniMode && (
        <section className="rounded-md border border-white/10 bg-[#12151E] p-2 space-y-2">
          {/* 2 Unified Maps */}
          <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Select tactical map">
            {TACTICAL_MAPS.map((mapDef) => {
              const selected = mapDef.id === activeMap.id;
              return (
                <button
                  key={mapDef.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectMapTab(mapDef.id)}
                  title={mapDef.title}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border text-[10.5px] font-semibold truncate transition-colors ${
                    selected
                      ? 'bg-[#FF6B00]/20 border-[#FF6B00]/60 text-white'
                      : 'bg-[#0D0F14] border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{mapDef.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Dedicated Polar Light Event Toggle + Countdown + Checklist (New York City) */}
          {activeMap.hasPolarLight && (
            <div className="rounded border border-cyan-400/35 bg-cyan-950/25 px-2.5 py-2 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Snowflake className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-bold text-cyan-100 leading-tight truncate">
                      Polar Light Event
                    </div>
                    <div className="text-[9px] font-mono tabular-nums text-cyan-300/90 leading-tight">
                      {polarLightCountdown.ended
                        ? 'Event Ended'
                        : `Ends in ${polarLightCountdown.formatted}`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={polarLightEnabled}
                  aria-label="Toggle Polar Light Event Polarizer pins"
                  onClick={togglePolarLight}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    polarLightEnabled
                      ? 'bg-cyan-500/80 border-cyan-300'
                      : 'bg-[#0D0F14] border-white/20'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                      polarLightEnabled ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-cyan-400/20">
                <button
                  type="button"
                  onClick={() => setPolarChecklistOpen((v) => !v)}
                  aria-expanded={polarChecklistOpen}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-100 hover:text-white transition-colors"
                >
                  <span className="font-mono tabular-nums">
                    Polarizers Checklist ({polarizerChecked.length} / 20 Collected)
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 text-cyan-300 transition-transform ${
                      polarChecklistOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-400/30 text-[8.5px] font-mono tabular-nums text-cyan-200 whitespace-nowrap"
                    title="All 20 Polarizers auto-reset daily at 08:00 UTC (12:00 AM PST / 3:00 AM EST)"
                  >
                    <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    <span>Resets in {dailyResetInfo} (08:00 UTC)</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetPolarizers}
                    disabled={polarizerChecked.length === 0}
                    title="Reset all 20 Polarizer checkmarks"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[8.5px] font-semibold text-slate-300 hover:text-white hover:border-cyan-400/45 disabled:opacity-35 transition-colors"
                  >
                    <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {polarChecklistOpen && (
                <div className="pt-1.5 border-t border-cyan-400/20 max-h-48 overflow-y-auto space-y-2">
                  {(['Civic Center', 'Two Bridges', 'Financial District', 'Battery Park'] as const).map(
                    (district) => {
                      const items = POLAR_LIGHT_PINS.filter((p) => p.district === district);
                      return (
                        <div key={district} className="space-y-1">
                          <div className="text-[8.5px] font-bold uppercase tracking-wider text-cyan-300/80">
                            {district} ({items.filter((p) => polarizerCheckedSet.has(p.id)).length}/{items.length})
                          </div>
                          <div className="grid grid-cols-1 gap-1">
                            {items.map((p) => {
                              const done = polarizerCheckedSet.has(p.id);
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => toggleCollected(p.id, true)}
                                  className={`w-full flex items-center gap-2 px-2 py-1 rounded border text-left text-[9.5px] transition-colors ${
                                    done
                                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 line-through'
                                      : 'bg-[#0D0F14]/90 border-white/10 text-slate-200 hover:border-cyan-400/50'
                                  }`}
                                >
                                  <span
                                    className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                                      done
                                        ? 'bg-emerald-500 border-emerald-300 text-white'
                                        : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                                    }`}
                                  >
                                    {done ? (
                                      <Check className="w-2.5 h-2.5" aria-hidden="true" />
                                    ) : (
                                      <Snowflake className="w-2 h-2" aria-hidden="true" />
                                    )}
                                  </span>
                                  <span className="font-mono font-bold text-cyan-300 shrink-0">
                                    #{p.id}
                                  </span>
                                  <span className="truncate">{p.landmark}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}
            </div>
          )}

          {/* Collected Count + Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[10.5px] font-semibold font-mono tabular-nums text-white whitespace-nowrap">
              {totalCollected} / {totalCount} Collected
            </span>

            <div className="flex items-center gap-1">
              {onPullOutMiniMap && (
                <button
                  type="button"
                  onClick={() => onPullOutMiniMap(activeMap.id)}
                  title="Pull Out Mini Pinnable Map Window"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[9.5px] font-semibold border whitespace-nowrap transition-colors bg-[#FF6B00]/15 border-[#FF6B00]/45 text-[#FF8C3A] hover:bg-[#FF6B00]/25 hover:text-white"
                >
                  <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>Pull Out Mini Window</span>
                </button>
              )}
            </div>
          </div>

          {/* Search + Legend Toggle + Hide Collected */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative flex-1 min-w-[140px]">
              <Search
                className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Polarizer, Hunter, SHD Tech, Control Point..."
                aria-label="Search map markers"
                className="w-full pl-6 pr-6 py-1 rounded bg-[#0D0F14] border border-white/15 text-[10px] text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              aria-expanded={legendOpen}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[9.5px] font-semibold transition-colors ${
                legendOpen
                  ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-100'
                  : 'bg-white/5 border-white/15 text-slate-200 hover:text-white'
              }`}
            >
              <Filter className="w-2.5 h-2.5" aria-hidden="true" />
              <span>Filters ({activeCategorySet.size})</span>
              <ChevronDown
                className={`w-2.5 h-2.5 transition-transform ${legendOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setHideCollected((v) => !v)}
              aria-pressed={hideCollected}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[9.5px] font-semibold transition-colors ${
                hideCollected
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {hideCollected ? (
                <EyeOff className="w-2.5 h-2.5" aria-hidden="true" />
              ) : (
                <Eye className="w-2.5 h-2.5" aria-hidden="true" />
              )}
              <span>{hideCollected ? 'Hiding Done' : 'Hide Done'}</span>
            </button>

            {zoneOptions.length > 0 && (
              <select
                value={selectedZone}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedZone(val);
                  if (val === 'all') {
                    zoomRef.current = 1;
                    panRef.current = { x: 0, y: 0 };
                    setZoomUi(1);
                    scheduleDraw();
                    return;
                  }
                  const region = (MAP_REGIONS[activeMap.cloudMapId] ?? []).find(
                    (r) => r.title === val
                  );
                  const canvas = canvasRef.current;
                  const img = imgRef.current;
                  if (region && canvas && img && region.polygons.length > 0) {
                    const tb = activeMap.tileBounds;
                    let minX = Infinity;
                    let maxX = -Infinity;
                    let minY = Infinity;
                    let maxY = -Infinity;
                    for (const ring of region.polygons) {
                      for (const [lng, lat] of ring) {
                        const px =
                          ((lngToTileX(lng, tb.z) - tb.xMin) / (tb.xMax - tb.xMin)) *
                          img.naturalWidth;
                        const py =
                          ((latToTileY(lat, tb.z) - tb.yMin) / (tb.yMax - tb.yMin)) *
                          img.naturalHeight;
                        if (px < minX) minX = px;
                        if (px > maxX) maxX = px;
                        if (py < minY) minY = py;
                        if (py > maxY) maxY = py;
                      }
                    }
                    if (Number.isFinite(minX) && Number.isFinite(minY)) {
                      const cx = (minX + maxX) / 2;
                      const cy = (minY + maxY) / 2;
                      const polyW = Math.max(1, maxX - minX);
                      const polyH = Math.max(1, maxY - minY);
                      const base = getBaseScale();
                      const fitZoom = Math.min(
                        (canvas.width * 0.72) / (polyW * base),
                        (canvas.height * 0.72) / (polyH * base)
                      );
                      const targetZoom = Math.min(MAX_ZOOM, Math.max(1.5, fitZoom));
                      const scale = base * targetZoom;
                      zoomRef.current = targetZoom;
                      panRef.current = clampPan(
                        canvas.width / 2 - cx * scale,
                        canvas.height / 2 - cy * scale,
                        targetZoom
                      );
                      setZoomUi(targetZoom);
                      window.requestAnimationFrame(() => scheduleDraw());
                    }
                  }
                }}
                aria-label="Filter and focus map by zone"
                className={`px-2 py-1 rounded border text-[9.5px] font-semibold focus:outline-none focus:border-[var(--accent-color)] ${
                  selectedZone !== 'all'
                    ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)]/60 text-white'
                    : 'bg-[#0D0F14] border-white/15 text-slate-200'
                }`}
              >
                <option value="all" className="bg-[#0D0F14]">
                  All Zones ({zoneOptions.length})
                </option>
                {zoneOptions.map((z) => (
                  <option key={z.title} value={z.title} className="bg-[#0D0F14]">
                    {z.title} ({z.count})
                  </option>
                ))}
              </select>
            )}

            {offMapLocations.length > 0 && (
              <button
                type="button"
                onClick={() => setMiscDrawerOpen((v) => !v)}
                aria-expanded={miscDrawerOpen}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[9.5px] font-semibold transition-colors ${
                  miscDrawerOpen
                    ? 'bg-amber-500/20 border-amber-400/55 text-amber-100'
                    : 'bg-white/5 border-white/15 text-slate-200 hover:text-white'
                }`}
              >
                <MapPin className="w-2.5 h-2.5 text-amber-300" aria-hidden="true" />
                <span>Misc / Off-Map ({offMapLocations.length})</span>
                <ChevronDown
                  className={`w-2.5 h-2.5 transition-transform ${miscDrawerOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Collapsible Off-Map / Misc Pullout List */}
      {!miniMode && miscDrawerOpen && offMapLocations.length > 0 && (
          <section className="rounded-md border border-amber-400/30 bg-[#11151F] p-2.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-white">
                  Off-Map &amp; Misc Locations ({offMapLocations.length})
                </div>
                <div className="text-[9.5px] text-slate-400">
                  Collectibles &amp; sites outside the main city zones (Zoo, White Oak, Pentagon, border misc).
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOffMapOnCanvas((v) => !v)}
                aria-pressed={showOffMapOnCanvas}
                className={`px-2 py-1 rounded border text-[9.5px] font-semibold transition-colors shrink-0 ${
                  showOffMapOnCanvas
                    ? 'bg-amber-500/20 border-amber-400/55 text-amber-200'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                {showOffMapOnCanvas ? 'Showing on Map' : 'Show on Map'}
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto hud-scroll space-y-1.5 pr-1">
              {offMapGroups.length === 0 ? (
                <div className="text-[10px] text-slate-500 py-2">
                  No off-map entries match your current filter.
                </div>
              ) : (
                offMapGroups
                  .sort((a, b) => a.bucket.localeCompare(b.bucket))
                  .map(({ bucket, items }) => {
                    const isBucketOpen =
                      searchQuery.trim().length > 0 || expandedMiscBuckets.has(bucket);
                    const doneInBucket = items.filter((it) => checkedSet.has(it.loc.id)).length;
                    return (
                      <div
                        key={bucket}
                        className="rounded border border-white/10 bg-[#0C1017] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedMiscBuckets((prev) => {
                              const next = new Set(prev);
                              if (next.has(bucket)) next.delete(bucket);
                              else next.add(bucket);
                              return next;
                            })
                          }
                          aria-expanded={isBucketOpen}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#181D2B] hover:bg-[#1F2638] transition-colors text-left"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <ChevronDown
                              className={`w-3 h-3 text-amber-300 shrink-0 transition-transform ${
                                isBucketOpen ? 'rotate-180' : '-rotate-90'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-[10px] font-bold text-amber-200 truncate">
                              {bucket}
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0">
                            {doneInBucket}/{items.length}
                          </span>
                        </button>
                        {isBucketOpen && (
                          <div className="p-1.5 space-y-1">
                            {items.map(({ loc, catTitle, color }) => {
                              const isDone = checkedSet.has(loc.id);
                              const cleanDesc = cleanMapDescription(loc.description);
                              return (
                                <button
                                  key={loc.id}
                                  type="button"
                                  onClick={() => toggleCollected(loc.id)}
                                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded border text-left transition-colors ${
                                    isDone
                                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                                      : 'bg-[#10141E] border-white/10 hover:border-white/25 text-slate-200'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-2 h-2 rounded-full shrink-0"
                                      style={{ backgroundColor: isDone ? '#10B981' : color }}
                                    />
                                    <div className="min-w-0">
                                      <div
                                        className={`text-[10px] font-semibold truncate ${
                                          isDone ? 'line-through opacity-75' : ''
                                        }`}
                                      >
                                        {loc.title}
                                      </div>
                                      <div className="text-[8.5px] text-slate-400 truncate">
                                        {catTitle}
                                        {cleanDesc ? ` · ${cleanDesc}` : ''}
                                      </div>
                                    </div>
                                  </div>
                                  <span
                                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                      isDone
                                        ? 'bg-emerald-500 border-emerald-400 text-[#090B0F]'
                                        : 'border-white/25 text-transparent'
                                    }`}
                                  >
                                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </section>
        )}

      {/* Owner-Only Developer Drag-Editor Bar (Hidden from Regular Users) */}
      {dragEditorActive && (
        <section
          aria-label="Map pin drag editor controls"
          className="rounded-md border border-amber-400/50 bg-[#1B170D] px-2.5 py-2 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Move className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-amber-100 leading-tight truncate">
                Pin Drag-Editor Active · {draftList.length} edited
              </div>
              <div className="text-[9px] font-mono text-amber-300/85 truncate">
                {activeDragCoords
                  ? `${activeDragCoords.title} → (${activeDragCoords.x.toFixed(2)}%, ${activeDragCoords.y.toFixed(2)}%)`
                  : 'Drag any pin to align directly on the native map image'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {draftList.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDraftOverrides({});
                  setActiveDragCoords(null);
                  setPublishBanner(null);
                }}
                disabled={isPublishingPins}
                className="px-2 py-1 rounded text-[9.5px] font-semibold border border-white/15 bg-white/5 text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={() => void handlePublishPinOverrides()}
              disabled={draftList.length === 0 || isPublishingPins}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold border border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <CloudUpload className="w-3 h-3" aria-hidden="true" />
              <span>
                {isPublishingPins ? 'Publishing...' : 'Publish Pin Positions Live'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Confirmation / Error Toast After Publishing Live Pin Overrides */}
      {publishBanner && (
        <div
          role="status"
          className={`rounded-md border px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold ${
            publishBanner.kind === 'success'
              ? 'bg-emerald-500/15 border-emerald-400/55 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/55 text-rose-200'
          }`}
        >
          <span>{publishBanner.text}</span>
          <button
            type="button"
            onClick={() => setPublishBanner(null)}
            aria-label="Dismiss publish notice"
            className="text-current opacity-75 hover:opacity-100"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Collapsible Vector Icon Legend & Category Filters (hidden in miniMode) */}
      {!miniMode && legendOpen && (
        <section className="rounded-md border border-white/10 bg-[#12151E] p-2.5 space-y-2 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-white">
              Map Legend &amp; Category Filters
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveCategoriesByMap((prev) => ({
                    ...prev,
                    [activeMap.id]: activeMap.dataset.categories.map((c) => c.id),
                  }))
                }
                className="text-[9.5px] font-semibold text-cyan-300 hover:underline"
              >
                Show All
              </button>
              <span className="text-slate-600">·</span>
              <button
                type="button"
                onClick={() =>
                  setActiveCategoriesByMap((prev) => ({
                    ...prev,
                    [activeMap.id]: [],
                  }))
                }
                className="text-[9.5px] font-semibold text-slate-400 hover:text-white hover:underline"
              >
                Hide All
              </button>
            </div>
          </div>

          {groupedCategories.map((group) => (
            <div key={group.groupId} className="space-y-1">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                {group.title}
              </div>
              <div className="flex flex-wrap gap-1">
                {group.cats.map((cat) => {
                  const active = activeCategorySet.has(cat.id);
                  const { color, glyph } = getCategoryStyle(cat);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] transition-colors ${
                        active
                          ? 'bg-white/10 border-white/30 text-white'
                          : 'bg-[#0D0F14] border-white/[0.08] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: color, opacity: active ? 1 : 0.4 }}
                      >
                        <MapGlyphSvg glyph={glyph} className="w-2.5 h-2.5" />
                      </span>
                      <span className="truncate max-w-[140px]">{cat.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Pure Locked-Aspect Interactive HTML5 <canvas> Map Viewport (Zero Empty Box!) */}
      <div
        ref={viewportRef}
        className={
          miniMode
            ? 'relative w-full h-full flex-1 flex items-center justify-center bg-[#090B0F] overflow-hidden'
            : 'relative w-full rounded-md border border-white/15 bg-[#090B0F] overflow-hidden'
        }
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            setHoveredPinId(null);
            panDragRef.current = null;
            pinDragRef.current = null;
            setDraggingPinId(null);
            setIsPanning(false);
          }}
          className={`block touch-none ${
            miniMode ? 'w-full h-full' : 'w-full h-auto'
          } ${
            draggingPinId !== null
              ? 'cursor-grabbing'
              : hoveredPinId !== null
                ? dragEditorActive
                  ? 'cursor-move'
                  : 'cursor-pointer'
                : zoomUi > 1 || miniMode
                  ? isPanning
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-default'
          }`}
          style={
            !miniMode && imgLoadedSize
              ? { aspectRatio: `${imgLoadedSize.w} / ${imgLoadedSize.h}` }
              : undefined
          }
          aria-label={activeMap.imageAlt}
        />

        {/* Floating Pin Size Slider (compact, bottom-left of map) */}
        <div
          className="absolute bottom-2.5 left-2.5 z-30 flex items-center gap-1.5 px-2 py-1 rounded-md border border-white/20 bg-[#0D0F14]/90 shadow-lg text-[9.5px] font-mono text-slate-300"
          role="group"
          aria-label="Marker icon size"
        >
          <span>Icon</span>
          <input
            type="range"
            min={0.35}
            max={1.6}
            step={0.05}
            value={markerScale}
            onChange={(e) => {
              const next = Number(e.target.value);
              setMarkerScale(next);
              markerScaleRef.current = next;
              try {
                localStorage.setItem('lootwatch_map_marker_scale_v1', String(next));
              } catch {
                // ignore
              }
              scheduleDraw();
            }}
            aria-label="Adjust map marker icon size"
            className="w-16 accent-[#FF6B00] cursor-pointer"
          />
          <span className="w-7 text-right text-white">{Math.round(markerScale * 100)}%</span>
        </div>

        {/* Floating + / − Zoom & Reset Controls */}
        <div
          className="absolute bottom-2.5 right-2.5 z-30 flex flex-col rounded-md overflow-hidden border border-white/20 bg-[#0D0F14]/90 shadow-lg"
          role="group"
          aria-label="Map zoom controls"
        >
          <button
            type="button"
            onClick={() => applyZoomAtCanvasPoint(zoomRef.current + ZOOM_STEP)}
            disabled={zoomUi >= MAX_ZOOM}
            aria-label="Zoom in"
            className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <div className="h-px bg-white/15" />
          <button
            type="button"
            onClick={() => applyZoomAtCanvasPoint(zoomRef.current - ZOOM_STEP)}
            disabled={zoomUi <= MIN_ZOOM}
            aria-label="Zoom out"
            className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {zoomUi > 1 && (
            <>
              <div className="h-px bg-white/15" />
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset zoom"
                title="Reset zoom (1×)"
                className="w-7 h-6 flex items-center justify-center text-[8.5px] font-mono font-bold text-cyan-300 hover:bg-white/15 transition-colors"
              >
                1×
              </button>
            </>
          )}
        </div>

        {/* Floating SHD Detail & Complete Card Anchored Directly to Right (or Left Flip) of Clicked Blip */}
        {selectedPin && detailCardStyle && (() => {
          const isSelectedDone = selectedPin.isPolarizer
            ? polarizerCheckedSet.has(selectedPin.loc.id)
            : checkedSet.has(selectedPin.loc.id);
          const pinEntityId = `${activeMap.cloudMapId}:${selectedPin.overridePinId}`;
          const pinOverride = contentOverrides.get(overrideKey('map_pin', pinEntityId));
          const displayTitle = pinOverride?.title || selectedPin.loc.title;
          const displayDescription = pinOverride?.description ?? selectedPin.loc.description;
          const pinImageUrl =
            pinOverride?.image_url ||
            findMapPinImage(selectedPin.loc.title, selectedPin.loc.id);
          const showPinImage = Boolean(pinImageUrl && failedPinImageUrl !== pinImageUrl);
          return (
            <section
              key={`${selectedPin.overridePinId}-${selectedPin.loc.id}`}
              style={detailCardStyle}
              aria-label="Selected map marker details"
              className="animate-pin-card-in absolute z-40 rounded-lg border border-cyan-400/55 bg-[#0D0F14]/96 p-2.5 shadow-2xl space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 border border-white/80"
                    style={{
                      backgroundColor: isSelectedDone
                        ? '#10B981'
                        : selectedPin.color,
                    }}
                  >
                    <MapGlyphSvg
                      glyph={isSelectedDone ? 'check' : selectedPin.glyph}
                      className="w-3.5 h-3.5"
                    />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-bold text-white leading-tight truncate">
                      {displayTitle}
                    </h3>
                    <div className="text-[9px] font-mono text-cyan-300 truncate">
                      {selectedPin.loc.district ?? selectedPin.catTitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPinId(null)}
                  aria-label="Close marker card"
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              {showPinImage && pinImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setZoomedPinImage({ url: pinImageUrl, title: displayTitle })
                  }
                  title="Click to zoom image"
                  className="w-full rounded border border-white/12 bg-black/50 overflow-hidden block hover:border-cyan-400/50 transition-colors cursor-zoom-in"
                >
                  <img
                    src={pinImageUrl}
                    alt={displayTitle}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setFailedPinImageUrl(pinImageUrl)}
                    className="w-full max-h-24 object-cover"
                  />
                </button>
              )}

              {displayDescription && (
                <div className="text-[9.5px] text-slate-300 max-h-20 overflow-y-auto space-y-0.5">
                  {renderSafeDescription(displayDescription)}
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCollected(selectedPin.loc.id, selectedPin.isPolarizer)}
                  className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                    isSelectedDone
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30'
                      : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-100 hover:bg-cyan-500/25'
                  }`}
                >
                  <Check className="w-3 h-3" aria-hidden="true" />
                  <span>{isSelectedDone ? 'Completed ✓' : 'Mark Complete ✓'}</span>
                </button>
                {adminStatus.isAdmin && dragEditorActive && (
                  <button
                    type="button"
                    onClick={() => setEditingPinOverrideId(pinEntityId)}
                    title="Edit pin override (Admin)"
                    className="px-2 py-1 rounded text-[9.5px] font-semibold border border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 shrink-0"
                  >
                    Edit
                  </button>
                )}
              </div>
            </section>
          );
        })()}

        {editingPinOverrideId && adminStatus.isAdmin && dragEditorActive && (
          <DevOverrideEditorModal
            entityType="map_pin"
            entityId={editingPinOverrideId}
            heading="Map Pin"
            initial={contentOverrides.get(overrideKey('map_pin', editingPinOverrideId))}
            onClose={() => setEditingPinOverrideId(null)}
          />
        )}

        {/* Click-to-zoom lightbox for map pin thumbnail */}
        {zoomedPinImage && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={zoomedPinImage.title}
            onClick={() => setZoomedPinImage(null)}
            className="absolute inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-4 gap-2 cursor-zoom-out"
          >
            <div className="flex items-center justify-between gap-2 w-full max-w-md">
              <span className="text-xs font-semibold text-white truncate">
                {zoomedPinImage.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomedPinImage(null)}
                aria-label="Close zoomed image"
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <img
              src={zoomedPinImage.url}
              alt={zoomedPinImage.title}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[75%] max-w-full object-contain rounded-md border border-white/20 bg-black/50 cursor-default"
            />
          </div>
        )}
      </div>
    </div>
  );
}
