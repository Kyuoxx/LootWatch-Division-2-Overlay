import { useEffect, useMemo, useState } from 'react';
import {
  ANDROID_VECTOR_EMBLEMS,
  type AutoDivision2IconKind,
  type SvgPrimitive,
} from './icons/androidVectorEmblems';
import {
  buildSupabaseIconCandidates,
  ensureSupabaseIconBucketIndex,
  getSupabaseIconBucketState,
  isUsableExternalIconUrl,
  normalizeAlnumIconKey,
  resolveAutoDivision2Icon,
  resolveIndexedSupabaseIconUrl,
  subscribeSupabaseIconIndex,
  TD2_COLORS,
  type SupabaseIconBucketState,
} from './icons/autoIconResolver';
import {
  KNOWN_BRAND_SET_HINTS,
  KNOWN_GEAR_SET_HINTS,
} from './icons/autoIconHintsData';
import { LOCAL_ICON_MANIFEST } from '../data/iconManifest';
import { findCatalogItemByNameOrId } from '../data';
import { SUPABASE_URL } from '../services/supabase';
import type { CatalogCategory, ModAttributeColor } from '../types/lootwatch';

export interface Division2AutoIconProps {
  name: string;
  itemId?: string;
  category?: CatalogCategory | string;
  slot?: string;
  rarity?: string;
  modColor?: ModAttributeColor;
  isPerfect?: boolean;
  remoteUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<
  'xs' | 'sm' | 'md' | 'lg',
  { box: string; boxPx: number; svg: string; svgPx: number }
> = {
  xs: { box: 'w-5 h-5', boxPx: 20, svg: 'w-3.5 h-3.5', svgPx: 14 },
  sm: { box: 'w-7 h-7', boxPx: 28, svg: 'w-[18px] h-[18px]', svgPx: 18 },
  md: { box: 'w-9 h-9', boxPx: 36, svg: 'w-[22px] h-[22px]', svgPx: 22 },
  lg: { box: 'w-11 h-11', boxPx: 44, svg: 'w-7 h-7', svgPx: 28 },
};

// Build normalized index of LOCAL_ICON_MANIFEST on load
const NORMALIZED_MANIFEST_INDEX = new Map<string, string>();
for (const [k, v] of Object.entries(LOCAL_ICON_MANIFEST)) {
  const normKey = normalizeAlnumIconKey(k);
  if (normKey && v) {
    NORMALIZED_MANIFEST_INDEX.set(normKey, v);
  }
}

/**
 * In-memory session caches so missing local/storage icons never retry or flicker.
 */
const FAILED_ICON_URLS = new Set<string>();
const VERIFIED_ICON_URLS = new Map<string, string>();

function findManifestMatch(params: {
  name: string;
  itemId?: string;
  brandOrSet?: string;
}): string | null {
  const candidates: string[] = [];
  const pushCand = (raw?: string) => {
    if (!raw) return;
    const norm = normalizeAlnumIconKey(raw);
    if (norm && !candidates.includes(norm)) {
      candidates.push(norm);
    }
  };

  // 1. Exact normalized itemId
  pushCand(params.itemId);

  // 2. Exact normalized name
  const cleanName = params.name.trim();
  pushCand(cleanName);

  // 3. Name without leading "the"
  if (/^the\s+/i.test(cleanName)) {
    pushCand(cleanName.replace(/^the\s+/i, ''));
  }

  // 4. Name with common suffixes/prefixes stripped ('gearset', 'brand', 'exotic', 'named', 'icon', 'logo')
  const strippedCommon = cleanName.replace(
    /\b(gearset|brand|exotic|named|icon|logo)\b/gi,
    ''
  );
  if (strippedCommon !== cleanName) {
    pushCand(strippedCommon);
  }

  // 5. Brand or gear set name
  pushCand(params.brandOrSet);

  // Test candidates in order against normalized manifest index
  for (const cand of candidates) {
    const match = NORMALIZED_MANIFEST_INDEX.get(cand);
    if (match && !FAILED_ICON_URLS.has(match)) {
      return match;
    }
  }

  // 6. Substring / token match where manifest key matches core item slug (length >= 5)
  for (const cand of candidates) {
    if (cand.length >= 5) {
      for (const [mKey, mVal] of NORMALIZED_MANIFEST_INDEX.entries()) {
        if (
          mKey.length >= 5 &&
          (cand.includes(mKey) || mKey.includes(cand)) &&
          !FAILED_ICON_URLS.has(mVal)
        ) {
          return mVal;
        }
      }
    }
  }

  return null;
}

function renderPrimitive(p: SvgPrimitive, idx: number, accent: string) {
  const strokeOrFillColor = p.c || accent;
  const opacity = p.op !== undefined ? p.op : 1;

  if (p.t === 'line') {
    return (
      <line
        key={idx}
        x1={p.x1}
        y1={p.y1}
        x2={p.x2}
        y2={p.y2}
        stroke={strokeOrFillColor}
        strokeWidth={p.sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    );
  }
  if (p.t === 'circle') {
    return (
      <circle
        key={idx}
        cx={p.cx}
        cy={p.cy}
        r={p.r}
        fill={p.fill ? strokeOrFillColor : 'none'}
        stroke={p.sw ? strokeOrFillColor : 'none'}
        strokeWidth={p.sw || 0}
        opacity={opacity}
      />
    );
  }
  if (p.t === 'rect') {
    return (
      <rect
        key={idx}
        x={p.x}
        y={p.y}
        width={p.w}
        height={p.h}
        rx={p.rx || 0}
        ry={p.rx || 0}
        fill={p.fill ? strokeOrFillColor : 'none'}
        stroke={p.sw ? strokeOrFillColor : 'none'}
        strokeWidth={p.sw || 0}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    );
  }
  return (
    <path
      key={idx}
      d={p.d}
      fill={p.fill ? strokeOrFillColor : 'none'}
      stroke={p.sw ? strokeOrFillColor : 'none'}
      strokeWidth={p.sw || 0}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

/**
 * Direct React SVG renderer for any explicit Android AutoDivision2IconKind / TD2_* emblem.
 */
export function Division2EmblemSvg({
  kind,
  color = TD2_COLORS.shdOrange,
  isPerfect = false,
  sizePx = 20,
  className = 'w-5 h-5',
}: {
  kind: AutoDivision2IconKind;
  color?: string;
  isPerfect?: boolean;
  sizePx?: number;
  className?: string;
}) {
  const primitives = ANDROID_VECTOR_EMBLEMS[kind] || ANDROID_VECTOR_EMBLEMS.SHD_DEFAULT;
  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        minWidth: `${sizePx}px`,
        minHeight: `${sizePx}px`,
        display: 'block',
        flexShrink: 0,
      }}
      fill="none"
      aria-hidden="true"
    >
      {primitives.map((prim, idx) => renderPrimitive(prim, idx, color))}
      {isPerfect && (
        <circle cx={86} cy={14} r={10} fill={TD2_COLORS.perfectGold} />
      )}
    </svg>
  );
}

/**
 * Division2AutoIcon — local icons from LOCAL_ICON_MANIFEST take strict priority over
 * generated SVG emblems, matching flexibly across normalized naming variations, brand/gear-set
 * names, and Supabase Storage icon bucket index.
 */
export function Division2AutoIcon({
  name,
  itemId,
  category,
  slot,
  rarity,
  modColor,
  isPerfect,
  remoteUrl,
  size = 'md',
  className = '',
}: Division2AutoIconProps) {
  const [bucketState, setBucketState] = useState<SupabaseIconBucketState>(() =>
    getSupabaseIconBucketState()
  );

  useEffect(() => {
    void ensureSupabaseIconBucketIndex();
    return subscribeSupabaseIconIndex(() => {
      setBucketState(getSupabaseIconBucketState());
    });
  }, []);

  const catalogMatch = useMemo(
    () => findCatalogItemByNameOrId(itemId, name),
    [itemId, name]
  );

  const resolvedItemId = itemId || catalogMatch?.id;
  const resolvedRemoteUrl = remoteUrl || catalogMatch?.iconUrl;
  const brandOrSet = catalogMatch?.tags?.find(
    (t) =>
      KNOWN_GEAR_SET_HINTS?.some?.((g) => t.toLowerCase().includes(g)) ||
      KNOWN_BRAND_SET_HINTS?.some?.((b) => t.toLowerCase().includes(b))
  );
  const cacheKey = `${name.trim().toLowerCase()}|${resolvedItemId ?? ''}|${resolvedRemoteUrl ?? ''}`;

  const matchedPath = useMemo(() => {
    const verified = VERIFIED_ICON_URLS.get(cacheKey);
    if (verified && !FAILED_ICON_URLS.has(verified)) {
      return verified;
    }

    // 1. Strict priority: LOCAL_ICON_MANIFEST match
    const manifestMatch = findManifestMatch({
      name,
      itemId: resolvedItemId,
      brandOrSet,
    });
    if (manifestMatch && !FAILED_ICON_URLS.has(manifestMatch)) {
      return manifestMatch;
    }

    // 2. Supabase Storage bucket indexed match or direct candidates
    if (bucketState === 'ready') {
      const indexedUrl = resolveIndexedSupabaseIconUrl({
        name,
        itemId: resolvedItemId,
        iconUrl: resolvedRemoteUrl,
        failedUrls: FAILED_ICON_URLS,
      });
      if (indexedUrl) {
        return indexedUrl;
      }
    }

    const externalFallback = isUsableExternalIconUrl(resolvedRemoteUrl);
    if (externalFallback && !FAILED_ICON_URLS.has(externalFallback)) {
      return externalFallback;
    }

    const candidates = buildSupabaseIconCandidates({
      name,
      itemId: resolvedItemId,
      iconUrl: resolvedRemoteUrl,
      supabaseUrl: SUPABASE_URL,
    });
    return candidates.find((url) => !FAILED_ICON_URLS.has(url)) ?? null;
  }, [bucketState, cacheKey, name, resolvedItemId, resolvedRemoteUrl, brandOrSet]);

  const [activeUrl, setActiveUrl] = useState<string | null>(matchedPath);
  const [imgLoaded, setImgLoaded] = useState<boolean>(() => {
    return Boolean(matchedPath && VERIFIED_ICON_URLS.get(cacheKey) === matchedPath);
  });

  useEffect(() => {
    setActiveUrl(matchedPath);
    setImgLoaded(
      Boolean(matchedPath && VERIFIED_ICON_URLS.get(cacheKey) === matchedPath)
    );
  }, [matchedPath, cacheKey]);

  const resolved = useMemo(
    () =>
      resolveAutoDivision2Icon({
        title: name,
        category: category ? String(category) : catalogMatch?.category ?? '',
        slot: slot || catalogMatch?.slot || catalogMatch?.subtype || '',
        rarity: rarity || catalogMatch?.rarity || '',
        modColor: modColor ?? catalogMatch?.modColor,
        isPerfect,
      }),
    [name, category, slot, rarity, modColor, isPerfect, catalogMatch]
  );

  const dims = SIZE_CLASSES[size];
  const accent = resolved.accentColor;
  const hasValidImg = Boolean(activeUrl && !FAILED_ICON_URLS.has(activeUrl));

  return (
    <div
      className={`relative ${dims.box} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${className}`}
      style={{
        width: `${dims.boxPx}px`,
        height: `${dims.boxPx}px`,
        minWidth: `${dims.boxPx}px`,
        minHeight: `${dims.boxPx}px`,
        flexShrink: 0,
        backgroundColor:
          imgLoaded && hasValidImg ? 'rgba(0, 0, 0, 0.4)' : `${accent}1A`,
        borderColor: `${accent}59`,
        color: accent,
      }}
      title={name}
    >
      {(!hasValidImg || !imgLoaded) && (
        <Division2EmblemSvg
          kind={resolved.kind}
          color={accent}
          isPerfect={resolved.isPerfect}
          sizePx={dims.svgPx}
          className={dims.svg}
        />
      )}
      {hasValidImg && (
        <img
          key={activeUrl!}
          src={activeUrl!}
          alt={name}
          width={dims.boxPx}
          height={dims.boxPx}
          onLoad={() => {
            VERIFIED_ICON_URLS.set(cacheKey, activeUrl!);
            setImgLoaded(true);
          }}
          onError={() => {
            FAILED_ICON_URLS.add(activeUrl!);
            setImgLoaded(false);
            setActiveUrl(null);
          }}
          className={`absolute inset-0 w-full h-full object-contain shrink-0 p-0.5 bg-black/60 transition-opacity duration-150 ${
            imgLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
}
