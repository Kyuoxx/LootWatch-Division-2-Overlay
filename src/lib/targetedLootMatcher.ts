// Offline local icon matcher for The Division 2 Mega Map (Targeted Loot view).
// Uses the real 96px icon PNGs in /icons/div2/ to match large faded zone icons
// directly in the browser/WebView2 via multi-scale Sobel edge + silhouette correlation.
// Also produces cropped zone thumbnails so users can visually verify/fix any slot in seconds.

export interface LootIconMeta {
  name: string;
  src: string;
  category: 'gear_set' | 'grey';
}

export const TARGETED_LOOT_ICON_MAP: Record<string, LootIconMeta> = {
  // Weapon Types (grey)
  'Assault Rifles': { name: 'Assault Rifles', src: '/icons/div2/assaultrifle.png', category: 'grey' },
  'SMGs': { name: 'SMGs', src: '/icons/div2/submachine_gun.png', category: 'grey' },
  'LMGs': { name: 'LMGs', src: '/icons/div2/light_machine_gun.png', category: 'grey' },
  'Rifles': { name: 'Rifles', src: '/icons/div2/rifles.png', category: 'grey' },
  'Marksman Rifles': { name: 'Marksman Rifles', src: '/icons/div2/marksman_rifle.png', category: 'grey' },
  'Shotguns': { name: 'Shotguns', src: '/icons/div2/shotgun.png', category: 'grey' },
  'Pistols': { name: 'Pistols', src: '/icons/div2/pistols.png', category: 'grey' },
  // Gear Slots & Mods (grey)
  'Masks': { name: 'Masks', src: '/icons/div2/mask.png', category: 'grey' },
  'Backpacks': { name: 'Backpacks', src: '/icons/div2/backpack.png', category: 'grey' },
  'Chest Pieces': { name: 'Chest Pieces', src: '/icons/div2/chest_pieces.png', category: 'grey' },
  'Gloves': { name: 'Gloves', src: '/icons/div2/gloves.png', category: 'grey' },
  'Holsters': { name: 'Holsters', src: '/icons/div2/holster.png', category: 'grey' },
  'Kneepads': { name: 'Kneepads', src: '/icons/div2/kneepads.png', category: 'grey' },
  'Gear Mods': { name: 'Gear Mods', src: '/icons/div2/weapon_mod.png', category: 'grey' },
  'Skill Mods': { name: 'Skill Mods', src: '/icons/div2/skill_and_skill_mods.png', category: 'grey' },
  // Gear Sets (green/teal)
  "Striker's Battlegear": { name: "Striker's Battlegear", src: '/icons/div2/strikers_battlegear.png', category: 'gear_set' },
  'Heartbreaker': { name: 'Heartbreaker', src: '/icons/div2/heartbreaker.png', category: 'gear_set' },
  'Hotshot': { name: 'Hotshot', src: '/icons/div2/hotshot.png', category: 'gear_set' },
  'Foundry Bulwark': { name: 'Foundry Bulwark', src: '/icons/div2/foundry_bulwark.png', category: 'gear_set' },
  'Future Initiative': { name: 'Future Initiative', src: '/icons/div2/future_initiative.png', category: 'gear_set' },
  'Eclipse Protocol': { name: 'Eclipse Protocol', src: '/icons/div2/eclipse_protocol.png', category: 'gear_set' },
  'Hunters Fury': { name: 'Hunters Fury', src: '/icons/div2/hunters_fury.png', category: 'gear_set' },
  'Negotiators Dilemma': { name: 'Negotiators Dilemma', src: '/icons/div2/negotiators_dilemma.png', category: 'gear_set' },
  'Aces & Eights': { name: 'Aces & Eights', src: '/icons/div2/aces_and_eights.png', category: 'gear_set' },
  'Ongoing Directive': { name: 'Ongoing Directive', src: '/icons/div2/ongoing_directive.png', category: 'gear_set' },
  'Refactor': { name: 'Refactor', src: '/icons/div2/refactor.png', category: 'gear_set' },
  'Tipping Scales': { name: 'Tipping Scales', src: '/icons/div2/tipping_scales.png', category: 'gear_set' },
  'True Patriot': { name: 'True Patriot', src: '/icons/div2/truepatriot.png', category: 'gear_set' },
  'Tip of the Spear': { name: 'Tip of the Spear', src: '/icons/div2/tip_of_the_spear.png', category: 'gear_set' },
  'Umbra Initiative': { name: 'Umbra Initiative', src: '/icons/div2/umbra_initiative.png', category: 'gear_set' },
  'Rigger': { name: 'Rigger', src: '/icons/div2/rigger.png', category: 'gear_set' },
  'Cavalier': { name: 'Cavalier', src: '/icons/div2/cavalier.png', category: 'gear_set' },
  'Aegis': { name: 'Aegis', src: '/icons/div2/aegis.png', category: 'gear_set' },
  'System Corruption': { name: 'System Corruption', src: '/icons/div2/system_corruption.png', category: 'gear_set' },
  'Breaking Point': { name: 'Breaking Point', src: '/icons/div2/breaking_point.png', category: 'gear_set' },
  'Virtuoso': { name: 'Virtuoso', src: '/icons/div2/virtuoso.png', category: 'gear_set' },
  'Ortiz: Exuro': { name: 'Ortiz: Exuro', src: '/icons/div2/ortiz_exuro.png', category: 'gear_set' },
  // Brand Sets (grey)
  'Providence Defense': { name: 'Providence Defense', src: '/icons/div2/providence_defense.png', category: 'grey' },
  'Grupo Sombra S.A.': { name: 'Grupo Sombra S.A.', src: '/icons/div2/grupo_sombra_s_a.png', category: 'grey' },
  'Fenris Group AB': { name: 'Fenris Group AB', src: '/icons/div2/fenris_group_ab.png', category: 'grey' },
  'Sokolov Concern': { name: 'Sokolov Concern', src: '/icons/div2/sokolov.png', category: 'grey' },
  'Petrov Defense Group': { name: 'Petrov Defense Group', src: '/icons/div2/petrov_defense_group.png', category: 'grey' },
  'Overlord Armaments': { name: 'Overlord Armaments', src: '/icons/div2/overlord.png', category: 'grey' },
  'Gila Guard': { name: 'Gila Guard', src: '/icons/div2/gila_guard.png', category: 'grey' },
  'Belstone Armory': { name: 'Belstone Armory', src: '/icons/div2/belstone_armory.png', category: 'grey' },
  'Brazos de Arcabuz': { name: 'Brazos de Arcabuz', src: '/icons/div2/brazos_de_arcabuz.png', category: 'grey' },
  'Empress International': { name: 'Empress International', src: '/icons/div2/empress_international.png', category: 'grey' },
  'Hana-U Corporation': { name: 'Hana-U Corporation', src: '/icons/div2/hana_u_corporation.png', category: 'grey' },
  'China Light Industries': { name: 'China Light Industries', src: '/icons/div2/china_light_industries.png', category: 'grey' },
  'Wyvern Wear': { name: 'Wyvern Wear', src: '/icons/div2/wyvern_wear.png', category: 'grey' },
  'Lengmo': { name: 'Lengmo', src: '/icons/div2/lengmo.png', category: 'grey' },
  'Palisade Steelworks': { name: 'Palisade Steelworks', src: '/icons/div2/palisade_steelworks.png', category: 'grey' },
  'Habsburg Guard': { name: 'Habsburg Guard', src: '/icons/div2/habsburg_guard.png', category: 'grey' },
  'Uzina Getica': { name: 'Uzina Getica', src: '/icons/div2/uzina_getica.png', category: 'grey' },
  'Murakami Industries': { name: 'Murakami Industries', src: '/icons/div2/murakami_industries.png', category: 'grey' },
  'Alps Summit Armament': { name: 'Alps Summit Armament', src: '/icons/div2/alps.png', category: 'grey' },
  'Airaldi Holdings': { name: 'Airaldi Holdings', src: '/icons/div2/airaldi.png', category: 'grey' },
  'Badger Tuff': { name: 'Badger Tuff', src: '/icons/div2/badger_tuff.png', category: 'grey' },
  '5.11 Tactical': { name: '5.11 Tactical', src: '/icons/div2/511.png', category: 'grey' },
  'Douglas & Harding': { name: 'Douglas & Harding', src: '/icons/div2/douglas_and_harding.png', category: 'grey' },
  'Richter & Kaiser GmbH': { name: 'Richter & Kaiser GmbH', src: '/icons/div2/richter_and_kaiser_gmbh.png', category: 'grey' },
  'Yaahl Gear': { name: 'Yaahl Gear', src: '/icons/div2/yaahl_gear.png', category: 'grey' },
  'Electrique': { name: 'Electrique', src: '/icons/div2/electrique.png', category: 'grey' },
  'Shiny Monkey Gear': { name: 'Shiny Monkey Gear', src: '/icons/div2/shiny_monkey.png', category: 'grey' },
  'Zwiadowka Sp. z o.o.': { name: 'Zwiadowka Sp. z o.o.', src: '/icons/div2/zwiadowka_sp_z_o_o.png', category: 'grey' },
  'Imminence Armaments': { name: 'Imminence Armaments', src: '/icons/div2/imminence_armaments.png', category: 'grey' },
  'Unit Alloys': { name: 'Unit Alloys', src: '/icons/div2/unit_alloys.png', category: 'grey' },
  'Golan Gear Ltd': { name: 'Golan Gear Ltd', src: '/icons/div2/golan_gear_ltd.png', category: 'grey' },
};

// Normalized (0..1) centers of the large faded zone icons on the Washington D.C. Mega Map.
// Tuned against the standard zoomed-out Mega Map view with Targeted Loot enabled.
export interface ZoneAnchor {
  locationId: string;
  nx: number;
  ny: number;
  radiusX: number;
  radiusY: number;
}

export const DC_ZONE_ANCHORS: ZoneAnchor[] = [
  { locationId: 'dz-west', nx: 0.115, ny: 0.165, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-west-end', nx: 0.222, ny: 0.205, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-foggy-bottom', nx: 0.24, ny: 0.44, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-downtown-west', nx: 0.368, ny: 0.255, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-white-house', nx: 0.37, ny: 0.43, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-constitution-hall', nx: 0.31, ny: 0.56, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-west-potomac-park', nx: 0.388, ny: 0.635, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-downtown-east', nx: 0.48, ny: 0.355, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-judiciary-square', nx: 0.614, ny: 0.285, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-federal-triangle', nx: 0.642, ny: 0.47, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-east-mall', nx: 0.752, ny: 0.34, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dc-southwest', nx: 0.715, ny: 0.64, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dz-south', nx: 0.57, ny: 0.81, radiusX: 0.055, radiusY: 0.095 },
  { locationId: 'dz-east', nx: 0.878, ny: 0.425, radiusX: 0.055, radiusY: 0.095 },
];

const TEMPLATE_SIZE = 28;

interface TemplateDescriptor {
  name: string;
  category: 'gear_set' | 'grey';
  alphaNorm: Float32Array;
  edgeNorm: Float32Array;
}

let cachedTemplatesPromise: Promise<TemplateDescriptor[]> | null = null;

function normalizeZeroMeanUnit(vec: Float32Array): Float32Array {
  const n = vec.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += vec[i];
  const mean = sum / n;
  let sq = 0;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = vec[i] - mean;
    out[i] = v;
    sq += v * v;
  }
  const denom = Math.sqrt(sq) || 1;
  for (let i = 0; i < n; i++) out[i] /= denom;
  return out;
}

function computeSobel(gray: Float32Array, size: number): Float32Array {
  const out = new Float32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const gx =
        -gray[(y - 1) * size + (x - 1)] +
        gray[(y - 1) * size + (x + 1)] -
        2 * gray[y * size + (x - 1)] +
        2 * gray[y * size + (x + 1)] -
        gray[(y + 1) * size + (x - 1)] +
        gray[(y + 1) * size + (x + 1)];
      const gy =
        -gray[(y - 1) * size + (x - 1)] -
        2 * gray[(y - 1) * size + x] -
        gray[(y - 1) * size + (x + 1)] +
        gray[(y + 1) * size + (x - 1)] +
        2 * gray[(y + 1) * size + x] +
        gray[(y + 1) * size + (x + 1)];
      out[y * size + x] = Math.hypot(gx, gy);
    }
  }
  return out;
}

function dot(a: Float32Array, b: Float32Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function buildTemplateBank(): Promise<TemplateDescriptor[]> {
  const entries = Object.values(TARGETED_LOOT_ICON_MAP);
  const canvas = document.createElement('canvas');
  canvas.width = TEMPLATE_SIZE;
  canvas.height = TEMPLATE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const results: TemplateDescriptor[] = [];

  await Promise.all(
    entries.map(async (meta) => {
      try {
        const img = await loadImage(meta.src);
        ctx.clearRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
        // Tight-center fit the icon so padding stays uniform
        const pad = 2;
        const inner = TEMPLATE_SIZE - pad * 2;
        const ratio = Math.min(inner / img.naturalWidth, inner / img.naturalHeight);
        const dw = img.naturalWidth * ratio;
        const dh = img.naturalHeight * ratio;
        ctx.drawImage(img, (TEMPLATE_SIZE - dw) / 2, (TEMPLATE_SIZE - dh) / 2, dw, dh);
        const data = ctx.getImageData(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE).data;

        const alpha = new Float32Array(TEMPLATE_SIZE * TEMPLATE_SIZE);
        for (let i = 0; i < alpha.length; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          const a = data[i * 4 + 3] / 255;
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          // Use alpha*brightness so solid dark backgrounds don't pollute silhouettes
          alpha[i] = a > 0.12 ? Math.max(a, lum * a) : 0;
        }
        const edge = computeSobel(alpha, TEMPLATE_SIZE);
        results.push({
          name: meta.name,
          category: meta.category,
          alphaNorm: normalizeZeroMeanUnit(alpha),
          edgeNorm: normalizeZeroMeanUnit(edge),
        });
      } catch {
        // Skip any icon that fails to load
      }
    })
  );

  return results;
}

export function getLootTemplates(): Promise<TemplateDescriptor[]> {
  if (!cachedTemplatesPromise) {
    cachedTemplatesPromise = buildTemplateBank();
  }
  return cachedTemplatesPromise;
}

export interface LocalZoneMatchResult {
  matches: Record<string, string>;
  thumbnails: Record<string, string>;
  scores: Record<string, number>;
  colors: Record<string, 'green' | 'grey'>;
  matchedCount: number;
}

export interface CustomZoneSpot {
  nx: number;
  ny: number;
}

const CUSTOM_SPOTS_STORAGE_KEY = 'lootwatch_targeted_loot_custom_spots_v1';
const DEV_MODE_STORAGE_KEY = 'lootwatch_targeted_loot_dev_mode_v1';

export function isTargetedLootDevMode(): boolean {
  try {
    return localStorage.getItem(DEV_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setTargetedLootDevMode(enabled: boolean): void {
  try {
    localStorage.setItem(DEV_MODE_STORAGE_KEY, enabled ? '1' : '0');
    window.dispatchEvent(new CustomEvent('lw-dev-mode-changed', { detail: { enabled } }));
  } catch {
    // ignore
  }
}

export function loadCustomZoneSpots(
  mapFocus: 'dc' | 'central_park' | 'nyc' | 'brooklyn'
): Record<string, CustomZoneSpot> {
  try {
    const raw = localStorage.getItem(CUSTOM_SPOTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, CustomZoneSpot>>;
    return parsed?.[mapFocus] ?? {};
  } catch {
    return {};
  }
}

export function saveCustomZoneSpots(
  mapFocus: 'dc' | 'central_park' | 'nyc' | 'brooklyn',
  spots: Record<string, CustomZoneSpot>
): void {
  try {
    const raw = localStorage.getItem(CUSTOM_SPOTS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, CustomZoneSpot>>) : {};
    parsed[mapFocus] = spots;
    localStorage.setItem(CUSTOM_SPOTS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

export function clearCustomZoneSpots(
  mapFocus: 'dc' | 'central_park' | 'nyc' | 'brooklyn'
): void {
  try {
    const raw = localStorage.getItem(CUSTOM_SPOTS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, Record<string, CustomZoneSpot>>;
    delete parsed[mapFocus];
    localStorage.setItem(CUSTOM_SPOTS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

/**
 * Finds the horizontal/vertical content bounds inside a Mega Map capture so
 * ultrawide black side borders do not shift normalized zone anchors off the map.
 */
function detectMapContentBox(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number
): { left: number; top: number; width: number; height: number } {
  const stepX = Math.max(4, Math.floor(W / 120));
  const stepY = Math.max(4, Math.floor(H / 80));
  const imgData = ctx.getImageData(0, 0, W, H).data;

  const isColActive = (x: number) => {
    let bright = 0;
    let total = 0;
    for (let y = Math.floor(H * 0.12); y < Math.floor(H * 0.88); y += stepY) {
      const idx = (y * W + x) * 4;
      const lum = 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
      if (lum > 24) bright++;
      total++;
    }
    return total > 0 && bright / total > 0.16;
  };

  let left = 0;
  while (left < Math.floor(W * 0.35) && !isColActive(left)) left += stepX;
  let right = W - 1;
  while (right > Math.floor(W * 0.65) && !isColActive(right)) right -= stepX;

  const boxW = Math.max(Math.round(W * 0.45), right - left);
  return { left, top: 0, width: boxW, height: H };
}

/**
 * Crops each zone anchor from the captured Mega Map, separates faded zone icons from
 * bright mission pins, generates a thumbnail preview for the review list, and matches
 * each zone icon locally against /icons/div2/*.png.
 */
export async function matchSingleZoneOnCanvas(
  srcCanvas: HTMLCanvasElement,
  templates: TemplateDescriptor[],
  nx: number,
  ny: number
): Promise<{
  thumbnail: string;
  match?: string;
  score: number;
  color: 'green' | 'grey';
}> {
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return { thumbnail: '', score: 0, color: 'grey' };

  const W = srcCanvas.width;
  const H = srcCanvas.height;
  const cx = nx * W;
  const cy = ny * H;
  const cropSize = Math.max(28, Math.round(Math.min(W, H) * 0.1));
  const half = Math.floor(cropSize / 2);
  const sx = Math.max(0, Math.min(W - cropSize, Math.round(cx - half)));
  const sy = Math.max(0, Math.min(H - cropSize, Math.round(cy - half)));

  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 56;
  thumbCanvas.height = 56;
  const thumbCtx = thumbCanvas.getContext('2d');
  let thumbnail = '';
  if (thumbCtx) {
    thumbCtx.clearRect(0, 0, 56, 56);
    thumbCtx.drawImage(srcCanvas, sx, sy, cropSize, cropSize, 0, 0, 56, 56);
    thumbnail = thumbCanvas.toDataURL('image/jpeg', 0.88);
  }

  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = TEMPLATE_SIZE;
  patchCanvas.height = TEMPLATE_SIZE;
  const patchCtx = patchCanvas.getContext('2d', { willReadFrequently: true });
  if (!patchCtx || !templates.length) return { thumbnail, score: 0, color: 'grey' };

  const sampleImg = srcCtx.getImageData(sx, sy, cropSize, cropSize).data;
  let mutedGreenPixels = 0;
  const totalPixels = cropSize * cropSize;
  let lumSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const r = sampleImg[i * 4];
    const g = sampleImg[i * 4 + 1];
    const b = sampleImg[i * 4 + 2];
    lumSum += 0.299 * r + 0.587 * g + 0.114 * b;
    if (g > r + 15 && g >= b - 12 && g > 75 && g < 220 && r < 150) {
      mutedGreenPixels++;
    }
  }
  const meanLum = lumSum / totalPixels;
  const isGreen = mutedGreenPixels / totalPixels > 0.045;
  const color: 'green' | 'grey' = isGreen ? 'green' : 'grey';

  const candidates = templates.filter((t) =>
    isGreen ? t.category === 'gear_set' : t.category === 'grey'
  );

  let bestName = '';
  let bestScore = -1;
  const scales = [0.64, 0.78, 0.92, 1.05];
  const offsets = [-0.1, 0, 0.1];

  for (const sc of scales) {
    const winSize = Math.max(16, Math.round(cropSize * sc));
    for (const ox of offsets) {
      for (const oy of offsets) {
        const wx = Math.max(0, Math.min(W - winSize, Math.round(cx - winSize / 2 + ox * cropSize)));
        const wy = Math.max(0, Math.min(H - winSize, Math.round(cy - winSize / 2 + oy * cropSize)));
        patchCtx.clearRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
        patchCtx.drawImage(srcCanvas, wx, wy, winSize, winSize, 0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
        const pd = patchCtx.getImageData(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE).data;

        const feat = new Float32Array(TEMPLATE_SIZE * TEMPLATE_SIZE);
        for (let i = 0; i < feat.length; i++) {
          const r = pd[i * 4];
          const g = pd[i * 4 + 1];
          const b = pd[i * 4 + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const isOrangePin = r > 180 && g > 70 && g < 150 && b < 70;
          if (isGreen) {
            const greenSignal = Math.max(0, g - Math.max(r, b * 0.88));
            feat[i] = isOrangePin ? 0 : Math.min(70, greenSignal);
          } else {
            if (isOrangePin) {
              feat[i] = 0;
            } else if (lum > 235) {
              feat[i] = 28;
            } else {
              feat[i] = Math.max(0, lum - meanLum * 0.95);
            }
          }
        }

        const featNorm = normalizeZeroMeanUnit(feat);
        const edgeNorm = normalizeZeroMeanUnit(computeSobel(feat, TEMPLATE_SIZE));

        for (const tmpl of candidates) {
          const score = 0.56 * dot(featNorm, tmpl.alphaNorm) + 0.44 * dot(edgeNorm, tmpl.edgeNorm);
          if (score > bestScore) {
            bestScore = score;
            bestName = tmpl.name;
          }
        }
      }
    }
  }

  return {
    thumbnail,
    match: bestName && bestScore >= 0.2 ? bestName : undefined,
    score: Number(bestScore.toFixed(3)),
    color,
  };
}

export async function matchSingleZoneLocally(
  dataUrl: string,
  nx: number,
  ny: number
): Promise<{
  thumbnail: string;
  match?: string;
  score: number;
  color: 'green' | 'grey';
}> {
  const [img, templates] = await Promise.all([loadImage(dataUrl), getLootTemplates()]);
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth;
  srcCanvas.height = img.naturalHeight;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return { thumbnail: '', score: 0, color: 'grey' };
  srcCtx.drawImage(img, 0, 0);
  return matchSingleZoneOnCanvas(srcCanvas, templates, nx, ny);
}

export async function matchTargetedLootLocally(
  dataUrl: string,
  mapFocus: 'dc' | 'central_park' | 'nyc' | 'brooklyn',
  customSpots?: Record<string, CustomZoneSpot>
): Promise<LocalZoneMatchResult & { resolvedSpots: Record<string, CustomZoneSpot> }> {
  const matches: Record<string, string> = {};
  const thumbnails: Record<string, string> = {};
  const scores: Record<string, number> = {};
  const colors: Record<string, 'green' | 'grey'> = {};
  const resolvedSpots: Record<string, CustomZoneSpot> = {};

  const saved = customSpots ?? loadCustomZoneSpots(mapFocus);
  const hasCustom = Object.keys(saved).length > 0;

  if (mapFocus !== 'dc' && !hasCustom) {
    return { matches, thumbnails, scores, colors, matchedCount: 0, resolvedSpots };
  }

  const [img, templates] = await Promise.all([loadImage(dataUrl), getLootTemplates()]);
  if (!templates.length) {
    return { matches, thumbnails, scores, colors, matchedCount: 0, resolvedSpots };
  }

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth;
  srcCanvas.height = img.naturalHeight;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) {
    return { matches, thumbnails, scores, colors, matchedCount: 0, resolvedSpots };
  }
  srcCtx.drawImage(img, 0, 0);

  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const contentBox = detectMapContentBox(srcCtx, W, H);

  const targetIds =
    mapFocus === 'dc'
      ? DC_ZONE_ANCHORS.map((a) => a.locationId)
      : Object.keys(saved);

  for (const locationId of targetIds) {
    let nx: number;
    let ny: number;
    const custom = saved[locationId];
    if (custom) {
      nx = custom.nx;
      ny = custom.ny;
    } else {
      const anchor = DC_ZONE_ANCHORS.find((a) => a.locationId === locationId);
      if (!anchor) continue;
      nx = (contentBox.left + anchor.nx * contentBox.width) / W;
      ny = anchor.ny;
    }

    resolvedSpots[locationId] = { nx, ny };
    const single = await matchSingleZoneOnCanvas(srcCanvas, templates, nx, ny);
    if (single.thumbnail) thumbnails[locationId] = single.thumbnail;
    scores[locationId] = single.score;
    colors[locationId] = single.color;
    if (single.match) {
      matches[locationId] = single.match;
    }
  }

  return {
    matches,
    thumbnails,
    scores,
    colors,
    matchedCount: Object.keys(matches).length,
    resolvedSpots,
  };
}
