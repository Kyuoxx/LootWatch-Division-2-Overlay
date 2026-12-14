import { useEffect, useState } from 'react';
import {
  ANDROID_VECTOR_EMBLEMS,
  type AutoDivision2IconKind,
  type SvgPrimitive,
} from './icons/androidVectorEmblems';
import {
  resolveAutoDivision2Icon,
  TD2_COLORS,
} from './icons/autoIconResolver';
import type { CatalogCategory, ModAttributeColor } from '../types/lootwatch';

export interface Division2AutoIconProps {
  name: string;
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
  { box: string; svg: string; svgPx: number }
> = {
  xs: { box: 'w-5 h-5', svg: 'w-3.5 h-3.5', svgPx: 14 },
  sm: { box: 'w-7 h-7', svg: 'w-[18px] h-[18px]', svgPx: 18 },
  md: { box: 'w-9 h-9', svg: 'w-[22px] h-[22px]', svgPx: 22 },
  lg: { box: 'w-11 h-11', svg: 'w-7 h-7', svgPx: 28 },
};

function isUsableRemoteIconUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  // Block known dead legacy fallback URLs that may remain in saved wishlist rows
  if (/^https?:\/\/prototrack\.gg\/icons\//i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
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
 * Division2AutoIcon — 100% ported from LootWatch Android:
 * - Resolves all 30 Gear Set emblems, 38 Brand Set emblems, 6 Specializations,
 *   12 SHD Skill families & variants, Talents (stripping Perfect/Perfectly),
 *   Red/Blue/Yellow Gear Mods, Weapon Mods, Skill Mods, 6 Armor Slots, 7 Weapon Classes,
 *   Activities, Vendors, and Prototype Caches into crisp Android SVGs.
 * - Renders the vector emblem immediately as the base layer and only overlays a verified
 *   remote image once it finishes loading cleanly.
 */
export function Division2AutoIcon({
  name,
  category,
  slot,
  rarity,
  modColor,
  isPerfect,
  remoteUrl,
  size = 'md',
  className = '',
}: Division2AutoIconProps) {
  const safeRemoteUrl = isUsableRemoteIconUrl(remoteUrl);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
  }, [safeRemoteUrl]);

  const resolved = resolveAutoDivision2Icon({
    title: name,
    category: category ? String(category) : '',
    slot: slot || '',
    rarity: rarity || '',
    modColor,
    isPerfect,
  });

  const dims = SIZE_CLASSES[size];
  const accent = resolved.accentColor;

  return (
    <div
      className={`relative ${dims.box} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${className}`}
      style={{
        backgroundColor: imgLoaded && safeRemoteUrl && !imgFailed ? 'rgba(0, 0, 0, 0.4)' : `${accent}1A`,
        borderColor: `${accent}59`,
        color: accent,
      }}
      title={name}
    >
      <Division2EmblemSvg
        kind={resolved.kind}
        color={accent}
        isPerfect={resolved.isPerfect}
        sizePx={dims.svgPx}
        className={dims.svg}
      />
      {safeRemoteUrl && !imgFailed && (
        <img
          src={safeRemoteUrl}
          alt={name}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgFailed(true);
            setImgLoaded(false);
          }}
          className={`absolute inset-0 w-full h-full object-contain p-0.5 bg-black/60 transition-opacity duration-150 ${
            imgLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          loading="lazy"
        />
      )}
    </div>
  );
}
