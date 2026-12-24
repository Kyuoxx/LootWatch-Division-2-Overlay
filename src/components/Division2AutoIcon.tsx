import { useEffect, useMemo, useState } from 'react';
import {
  ANDROID_VECTOR_EMBLEMS,
  type AutoDivision2IconKind,
  type SvgPrimitive,
} from './icons/androidVectorEmblems';
import { findCustomDiv2Icon } from './icons/customDiv2Icons';
import {
  resolveAutoDivision2Icon,
  TD2_COLORS,
} from './icons/autoIconResolver';
import { findCatalogItemByNameOrId } from '../data';
import type { CatalogCategory, ModAttributeColor } from '../types/lootwatch';

export interface Division2AutoIconProps {
  name: string;
  itemId?: string;
  category?: CatalogCategory | string;
  slot?: string;
  rarity?: string;
  modColor?: ModAttributeColor;
  isPerfect?: boolean;
  isPrototype?: boolean;
  /** Kept optional for caller compatibility; icons render 100% locally as procedural SVGs. */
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
  md: { box: 'w-9 h-9', boxPx: 36, svg: 'w-6 h-6', svgPx: 24 },
  lg: { box: 'w-11 h-11', boxPx: 44, svg: 'w-7 h-7', svgPx: 28 },
};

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
 * Pure React SVG renderer for crisp Division 2 category, weapon, armor, mod,
 * cache, schematic, brand set, gear set, and skill emblems.
 */
export function Division2EmblemSvg({
  kind,
  color = TD2_COLORS.highEndGold,
  isPerfect = false,
  isNamed = false,
  sizePx = 22,
  className = 'w-5 h-5',
}: {
  kind: AutoDivision2IconKind;
  color?: string;
  isPerfect?: boolean;
  isNamed?: boolean;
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
      {/* Subtle amber-gold chevron accent for Named items */}
      {isNamed && (
        <path
          d="M74 16 L84 6 L94 16"
          stroke={TD2_COLORS.namedAmber}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {/* Gold star/diamond badge for Perfect talents */}
      {isPerfect && !isNamed && (
        <path
          d="M86 5 L94 13 L86 21 L78 13 Z"
          fill={TD2_COLORS.namedAmber}
        />
      )}
    </svg>
  );
}

/**
 * Division2AutoIcon — renders 100% locally via crisp, high-contrast procedural
 * SVG vector emblems with accurate Division 2 rarity colors and zero broken images.
 */
export function Division2AutoIcon({
  name,
  itemId,
  category,
  slot,
  rarity,
  modColor,
  isPerfect,
  isPrototype = false,
  size = 'md',
  className = '',
}: Division2AutoIconProps) {
  const catalogMatch = useMemo(
    () => findCatalogItemByNameOrId(itemId, name),
    [itemId, name]
  );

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
  const customIconUrl = useMemo(
    () =>
      findCustomDiv2Icon(
        name,
        [slot, catalogMatch?.subtype, catalogMatch?.slot].filter(Boolean).join(' '),
        category ? String(category) : catalogMatch?.category
      ),
    [name, slot, category, catalogMatch?.subtype, catalogMatch?.slot, catalogMatch?.category]
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [customIconUrl]);

  const accentColor = isPrototype ? '#C084FC' : resolved.accentColor;
  const tintColor = isPrototype ? 'rgba(168, 85, 247, 0.18)' : resolved.tintColor;
  const borderColor = isPrototype ? 'rgba(192, 132, 252, 0.65)' : resolved.borderColor;

  return (
    <div
      className={`relative ${dims.box} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${className}`}
      style={{
        width: `${dims.boxPx}px`,
        height: `${dims.boxPx}px`,
        minWidth: `${dims.boxPx}px`,
        minHeight: `${dims.boxPx}px`,
        flexShrink: 0,
        backgroundColor: tintColor,
        borderColor,
        color: accentColor,
      }}
      title={name}
    >
      {customIconUrl && !imgFailed ? (
        <>
          <span
            role="img"
            aria-label={name}
            className="select-none pointer-events-none block"
            style={{
              width: `${dims.boxPx - 6}px`,
              height: `${dims.boxPx - 6}px`,
              backgroundColor: accentColor,
              WebkitMaskImage: `url("${customIconUrl}")`,
              maskImage: `url("${customIconUrl}")`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
          <img
            src={customIconUrl}
            alt=""
            aria-hidden="true"
            onError={() => setImgFailed(true)}
            className="sr-only"
          />
        </>
      ) : (
        <Division2EmblemSvg
          kind={resolved.kind}
          color={accentColor}
          isPerfect={resolved.isPerfect}
          isNamed={resolved.isNamed}
          sizePx={dims.svgPx}
          className={dims.svg}
        />
      )}
    </div>
  );
}
