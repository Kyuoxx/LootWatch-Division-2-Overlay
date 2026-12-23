import React from 'react';

export type ShipTypeId =
  | 'carrier'
  | 'battleship'
  | 'cruiser'
  | 'submarine'
  | 'destroyer';

/** Crisp 8-bit pixel gamepad icon for the top header bar & Arcade Hub */
export function PixelGamepadIcon({
  className = 'w-4 h-4',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art shrink-0 ${className}`}
    >
      {/* Body outline */}
      <rect x="2" y="1" width="12" height="1" fill="#FF8C3A" />
      <rect x="1" y="2" width="14" height="7" fill="#1B2233" />
      <rect x="1" y="2" width="1" height="8" fill="#FF6B00" />
      <rect x="14" y="2" width="1" height="8" fill="#FF6B00" />
      <rect x="2" y="9" width="3" height="2" fill="#1B2233" />
      <rect x="11" y="9" width="3" height="2" fill="#1B2233" />
      <rect x="2" y="10" width="3" height="1" fill="#FF6B00" />
      <rect x="11" y="10" width="3" height="1" fill="#FF6B00" />
      <rect x="5" y="8" width="6" height="1" fill="#FF6B00" />
      {/* D-pad */}
      <rect x="4" y="3" width="1" height="4" fill="#E2E8F0" />
      <rect x="3" y="4" width="3" height="2" fill="#E2E8F0" />
      {/* Start / Select */}
      <rect x="7" y="6" width="1" height="1" fill="#94A3B8" />
      <rect x="9" y="6" width="1" height="1" fill="#94A3B8" />
      {/* A / B Buttons */}
      <rect x="11" y="5" width="1" height="1" fill="#22D3EE" />
      <rect x="12" y="4" width="1" height="1" fill="#FF6B00" />
    </svg>
  );
}

/**
 * Detailed 8-bit pixel-art Battleship sprites spanning exact ship length (2..5 tiles),
 * supporting Horizontal and Vertical orientations with hulls, turrets, radar masts, and smoke stacks.
 */
export function PixelBattleshipSprite({
  shipId,
  length,
  orientation,
  sunk = false,
  selected = false,
}: {
  shipId: ShipTypeId;
  length: number;
  orientation: 'H' | 'V';
  sunk?: boolean;
  selected?: boolean;
}) {
  const unit = 16;
  const w = length * unit;
  const h = unit;

  const hullDark = sunk ? '#3A1E24' : '#334155';
  const hullMid = sunk ? '#5A2A32' : '#64748B';
  const hullLight = sunk ? '#7F3D46' : '#94A3B8';
  const accent = sunk ? '#EF4444' : selected ? '#FACC15' : '#FF6B00';
  const detail = sunk ? '#1E1418' : '#0F172A';
  const deck = sunk ? '#4B232B' : '#475569';

  const horizontalArtwork = (
    <g>
      {/* Subtle wake pixels */}
      <rect x="0" y="6" width="2" height="4" fill="#38BDF8" opacity={sunk ? 0.15 : 0.4} />

      {/* Outer hull silhouette tailored per vessel */}
      {shipId === 'carrier' && (
        <>
          {/* Flat-top Carrier flight deck */}
          <rect x="2" y="3" width={w - 5} height="10" fill={hullDark} />
          <rect x="3" y="4" width={w - 7} height="8" fill={deck} />
          <rect x={w - 3} y="4" width="2" height="8" fill={hullMid} />
          {/* Flight deck runway stripes */}
          <rect x="6" y="7" width="6" height="2" fill="#E2E8F0" opacity="0.8" />
          <rect x="16" y="7" width="6" height="2" fill="#E2E8F0" opacity="0.8" />
          <rect x="26" y="7" width="6" height="2" fill="#E2E8F0" opacity="0.8" />
          <rect x="36" y="7" width="6" height="2" fill="#E2E8F0" opacity="0.8" />
          <rect x="46" y="7" width="6" height="2" fill="#E2E8F0" opacity="0.8" />
          <rect x="56" y="7" width="8" height="2" fill={accent} />
          {/* Carrier island superstructure + radar mast */}
          <rect x="44" y="2" width="12" height="4" fill={hullLight} />
          <rect x="46" y="3" width="4" height="2" fill={detail} />
          <rect x="51" y="1" width="2" height="2" fill={accent} />
          {/* Smoke stack */}
          <rect x="38" y="2" width="4" height="3" fill={detail} />
          <rect x="39" y="1" width="2" height="1" fill="#CBD5E1" opacity="0.7" />
        </>
      )}

      {shipId === 'battleship' && (
        <>
          {/* Armored dreadnought hull with pointed bow */}
          <rect x="2" y="4" width={w - 8} height="8" fill={hullDark} />
          <rect x="3" y="5" width={w - 10} height="6" fill={hullMid} />
          <rect x={w - 6} y="5" width="3" height="6" fill={hullMid} />
          <rect x={w - 3} y="6" width="2" height="4" fill={hullLight} />
          {/* Aft twin gun turret */}
          <rect x="7" y="5" width="7" height="6" fill={hullLight} />
          <rect x="3" y="6" width="4" height="1" fill={detail} />
          <rect x="3" y="9" width="4" height="1" fill={detail} />
          {/* Bridge & twin smoke stacks */}
          <rect x="22" y="4" width="14" height="8" fill={hullLight} />
          <rect x="25" y="6" width="4" height="4" fill={detail} />
          <rect x="31" y="6" width="3" height="4" fill={detail} />
          <rect x="28" y="3" width="3" height="2" fill={accent} />
          {/* Fore twin heavy gun turret */}
          <rect x="42" y="5" width="8" height="6" fill={hullLight} />
          <rect x="50" y="6" width="6" height="1" fill={detail} />
          <rect x="50" y="9" width="6" height="1" fill={detail} />
          <rect x="45" y="7" width="2" height="2" fill={accent} />
        </>
      )}

      {shipId === 'cruiser' && (
        <>
          {/* Sleek cruiser hull */}
          <rect x="2" y="4" width={w - 7} height="8" fill={hullDark} />
          <rect x="3" y="5" width={w - 9} height="6" fill={hullMid} />
          <rect x={w - 5} y="6" width="4" height="4" fill={hullLight} />
          {/* Aft radar & stack */}
          <rect x="8" y="5" width="6" height="6" fill={hullLight} />
          <rect x="10" y="6" width="2" height="4" fill={detail} />
          {/* Mid bridge */}
          <rect x="19" y="4" width="10" height="8" fill={hullLight} />
          <rect x="21" y="6" width="5" height="4" fill={detail} />
          <rect x="23" y="3" width="2" height="2" fill={accent} />
          {/* Forward turret */}
          <rect x="33" y="5" width="6" height="6" fill={hullLight} />
          <rect x="39" y="7" width="5" height="2" fill={detail} />
        </>
      )}

      {shipId === 'submarine' && (
        <>
          {/* Dark stealth submarine hull */}
          <rect x="3" y="5" width={w - 6} height="6" fill={sunk ? '#3A1E24' : '#1E293B'} />
          <rect x="5" y="4" width={w - 10} height="8" fill={sunk ? '#52252D' : '#334155'} />
          <rect x="7" y="6" width={w - 14} height="4" fill={sunk ? '#6E323B' : '#475569'} />
          {/* Rear propeller fins */}
          <rect x="2" y="4" width="2" height="8" fill={hullLight} />
          {/* Conning tower & periscope */}
          <rect x="20" y="5" width="10" height="6" fill={hullLight} />
          <rect x="23" y="6" width="4" height="4" fill={detail} />
          <rect x="25" y="3" width="2" height="3" fill={accent} />
          {/* Nose sonar */}
          <rect x={w - 5} y="6" width="2" height="4" fill="#22D3EE" opacity={sunk ? 0.25 : 0.85} />
        </>
      )}

      {shipId === 'destroyer' && (
        <>
          {/* Fast Destroyer hull */}
          <rect x="2" y="5" width={w - 6} height="6" fill={hullDark} />
          <rect x="3" y="6" width={w - 8} height="4" fill={hullMid} />
          <rect x={w - 4} y="6" width="3" height="4" fill={hullLight} />
          {/* Smoke stack */}
          <rect x="8" y="5" width="5" height="6" fill={hullLight} />
          <rect x="9" y="6" width="3" height="4" fill={detail} />
          {/* Fore bridge & rapid cannon */}
          <rect x="17" y="5" width="6" height="6" fill={hullLight} />
          <rect x="19" y="4" width="2" height="2" fill={accent} />
          <rect x="23" y="7" width="5" height="2" fill={detail} />
        </>
      )}

      {/* Selected outline glow */}
      {selected && !sunk && (
        <rect
          x="1"
          y="1"
          width={w - 2}
          height={h - 2}
          fill="none"
          stroke="#FACC15"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
      )}
    </g>
  );

  if (orientation === 'V') {
    return (
      <svg
        viewBox={`0 0 ${h} ${w}`}
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="pixel-art block w-full h-full pointer-events-none"
      >
        <g transform={`translate(${h}, 0) rotate(90)`}>{horizontalArtwork}</g>
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-art block w-full h-full pointer-events-none"
    >
      {horizontalArtwork}
    </svg>
  );
}

/** Animated 8-bit pixel fire / explosion sprite for HIT tiles */
export function PixelExplosionSprite({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art animate-pixel-boom ${className}`}
    >
      {/* Outer crimson/red blast */}
      <rect x="5" y="0" width="2" height="2" fill="#EF4444" />
      <rect x="5" y="10" width="2" height="2" fill="#EF4444" />
      <rect x="0" y="5" width="2" height="2" fill="#EF4444" />
      <rect x="10" y="5" width="2" height="2" fill="#EF4444" />
      <rect x="2" y="2" width="8" height="8" fill="#DC2626" />
      <rect x="1" y="4" width="10" height="4" fill="#EF4444" />
      <rect x="4" y="1" width="4" height="10" fill="#EF4444" />
      {/* Mid SHD Orange fireball */}
      <rect x="3" y="3" width="6" height="6" fill="#FF6B00" />
      <rect x="2" y="5" width="8" height="2" fill="#FF8C3A" />
      <rect x="5" y="2" width="2" height="8" fill="#FF8C3A" />
      {/* Hot yellow/white core */}
      <rect x="4" y="4" width="4" height="4" fill="#FACC15" />
      <rect x="5" y="5" width="2" height="2" fill="#FEF9C3" />
    </svg>
  );
}

/** Animated 8-bit pixel water splash / ripple sprite for MISS tiles */
export function PixelSplashSprite({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art animate-pixel-splash ${className}`}
    >
      {/* Droplets */}
      <rect x="5" y="1" width="2" height="2" fill="#E0F2FE" />
      <rect x="2" y="3" width="2" height="2" fill="#7DD3FC" />
      <rect x="8" y="3" width="2" height="2" fill="#7DD3FC" />
      {/* Ripple ring */}
      <rect x="3" y="6" width="6" height="1" fill="#38BDF8" />
      <rect x="2" y="7" width="8" height="2" fill="#0EA5E9" />
      <rect x="4" y="7" width="4" height="1" fill="#E0F2FE" />
      <rect x="3" y="9" width="6" height="1" fill="#38BDF8" />
    </svg>
  );
}

/** Glowing 8-bit stepped pixel X (SHD Orange) for Tic-Tac-Toe */
export function PixelMarkX({
  className = 'w-12 h-12',
  dim = false,
}: {
  className?: string;
  dim?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
      style={{
        filter: dim ? undefined : 'drop-shadow(0 0 6px rgba(255,107,0,0.65))',
      }}
    >
      <rect x="1" y="1" width="2" height="2" fill="#FF6B00" />
      <rect x="2" y="2" width="2" height="2" fill="#FF8C3A" />
      <rect x="3" y="3" width="2" height="2" fill="#FF6B00" />
      <rect x="4" y="4" width="4" height="4" fill="#FF8C3A" />
      <rect x="5" y="5" width="2" height="2" fill="#FDE047" />
      <rect x="7" y="3" width="2" height="2" fill="#FF6B00" />
      <rect x="8" y="2" width="2" height="2" fill="#FF8C3A" />
      <rect x="9" y="1" width="2" height="2" fill="#FF6B00" />
      <rect x="3" y="7" width="2" height="2" fill="#FF6B00" />
      <rect x="2" y="8" width="2" height="2" fill="#FF8C3A" />
      <rect x="1" y="9" width="2" height="2" fill="#FF6B00" />
      <rect x="7" y="7" width="2" height="2" fill="#FF6B00" />
      <rect x="8" y="8" width="2" height="2" fill="#FF8C3A" />
      <rect x="9" y="9" width="2" height="2" fill="#FF6B00" />
    </svg>
  );
}

/** Glowing 8-bit stepped pixel O (Hunter Cyan) for Tic-Tac-Toe */
export function PixelMarkO({
  className = 'w-12 h-12',
  dim = false,
}: {
  className?: string;
  dim?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
      style={{
        filter: dim ? undefined : 'drop-shadow(0 0 6px rgba(34,211,238,0.65))',
      }}
    >
      <rect x="3" y="1" width="6" height="2" fill="#06B6D4" />
      <rect x="4" y="1" width="4" height="1" fill="#A5F3FC" />
      <rect x="3" y="9" width="6" height="2" fill="#06B6D4" />
      <rect x="1" y="3" width="2" height="6" fill="#06B6D4" />
      <rect x="9" y="3" width="2" height="6" fill="#06B6D4" />
      <rect x="2" y="2" width="2" height="2" fill="#22D3EE" />
      <rect x="8" y="2" width="2" height="2" fill="#22D3EE" />
      <rect x="2" y="8" width="2" height="2" fill="#22D3EE" />
      <rect x="8" y="8" width="2" height="2" fill="#22D3EE" />
    </svg>
  );
}

/** Pixel Trophy for 8-Bit Victory pop-up */
export function PixelTrophySprite({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
    >
      <rect x="3" y="1" width="8" height="2" fill="#FDE047" />
      <rect x="3" y="3" width="8" height="4" fill="#FACC15" />
      <rect x="4" y="3" width="2" height="3" fill="#FEF9C3" />
      <rect x="1" y="2" width="2" height="3" fill="#EAB308" />
      <rect x="11" y="2" width="2" height="3" fill="#EAB308" />
      <rect x="4" y="7" width="6" height="2" fill="#EAB308" />
      <rect x="6" y="9" width="2" height="2" fill="#CA8A04" />
      <rect x="3" y="11" width="8" height="2" fill="#FF6B00" />
      <rect x="4" y="11" width="6" height="1" fill="#FACC15" />
    </svg>
  );
}

/** Pixel Skull / Shattered Shield for 8-Bit Defeat pop-up */
export function PixelDefeatSprite({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
    >
      <rect x="3" y="1" width="8" height="2" fill="#F87171" />
      <rect x="2" y="3" width="10" height="6" fill="#EF4444" />
      <rect x="4" y="5" width="2" height="2" fill="#0F1117" />
      <rect x="8" y="5" width="2" height="2" fill="#0F1117" />
      <rect x="6" y="7" width="2" height="1" fill="#0F1117" />
      <rect x="4" y="9" width="6" height="3" fill="#DC2626" />
      <rect x="5" y="10" width="1" height="2" fill="#0F1117" />
      <rect x="8" y="10" width="1" height="2" fill="#0F1117" />
    </svg>
  );
}

/** 8-Bit 3D Pixel 8-Ball & Cue Stick Sprite for Queue Arcade Pool */
export function PixelEightBallSprite({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
    >
      {/* Green felt tabletop corner backdrop */}
      <rect x="1" y="11" width="14" height="4" fill="#14532D" />
      <rect x="2" y="10" width="12" height="1" fill="#15803D" />
      <rect x="0" y="13" width="16" height="2" fill="#78350F" />
      <rect x="0" y="12" width="16" height="1" fill="#B45309" />
      {/* Pixel 8-Ball body */}
      <rect x="4" y="2" width="6" height="1" fill="#1E293B" />
      <rect x="3" y="3" width="8" height="2" fill="#0F172A" />
      <rect x="2" y="5" width="10" height="4" fill="#090D16" />
      <rect x="3" y="9" width="8" height="2" fill="#020617" />
      <rect x="4" y="11" width="6" height="1" fill="#020617" />
      {/* Specular glint */}
      <rect x="4" y="3" width="2" height="1" fill="#94A3B8" />
      <rect x="3" y="4" width="1" height="1" fill="#CBD5E1" />
      {/* White inner badge + pixel "8" */}
      <rect x="5" y="4" width="4" height="5" fill="#F8FAFC" />
      <rect x="6" y="4" width="2" height="1" fill="#0F172A" />
      <rect x="6" y="6" width="2" height="1" fill="#0F172A" />
      <rect x="6" y="8" width="2" height="1" fill="#0F172A" />
      <rect x="5" y="5" width="1" height="1" fill="#0F172A" />
      <rect x="8" y="5" width="1" height="1" fill="#0F172A" />
      <rect x="5" y="7" width="1" height="1" fill="#0F172A" />
      <rect x="8" y="7" width="1" height="1" fill="#0F172A" />
      {/* Diagonal pixel cue stick */}
      <rect x="11" y="7" width="1" height="1" fill="#38BDF8" />
      <rect x="12" y="6" width="1" height="1" fill="#F8FAFC" />
      <rect x="13" y="5" width="1" height="1" fill="#FDE68A" />
      <rect x="14" y="4" width="1" height="1" fill="#D97706" />
      <rect x="15" y="3" width="1" height="1" fill="#92400E" />
    </svg>
  );
}

/** 8-Bit Pixel Falling Tetrominoes Sprite for Queue Arcade Tetris VS */
export function PixelTetrisSprite({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
    >
      {/* Well Frame */}
      <rect x="1" y="1" width="14" height="14" fill="#070B14" />
      <rect x="0" y="0" width="16" height="1" fill="#1E293B" />
      <rect x="0" y="15" width="16" height="1" fill="#1E293B" />
      <rect x="0" y="1" width="1" height="14" fill="#1E293B" />
      <rect x="15" y="1" width="1" height="14" fill="#1E293B" />
      {/* Falling T-block (Purple) */}
      <rect x="5" y="2" width="6" height="2" fill="#A855F7" />
      <rect x="7" y="4" width="2" height="2" fill="#A855F7" />
      <rect x="5" y="2" width="2" height="1" fill="#D8B4FE" />
      {/* Bottom Cyan I-piece */}
      <rect x="2" y="12" width="8" height="2" fill="#06B6D4" />
      <rect x="2" y="12" width="2" height="1" fill="#67E8F9" />
      {/* Bottom-right SHD Orange L-piece */}
      <rect x="10" y="10" width="4" height="4" fill="#FF6B00" />
      <rect x="10" y="8" width="2" height="2" fill="#FF6B00" />
      <rect x="10" y="8" width="1" height="1" fill="#FDBA74" />
      {/* Bottom-left Emerald S-piece */}
      <rect x="2" y="10" width="4" height="2" fill="#22C55E" />
      <rect x="4" y="8" width="4" height="2" fill="#22C55E" />
    </svg>
  );
}

/** 8-Bit Pixel Connect 4 Grid Sprite with SHD Orange vs Hunter Cyan Discs */
export function PixelConnect4Sprite({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art ${className}`}
    >
      {/* Tactical Navy Board Housing */}
      <rect x="1" y="2" width="14" height="12" fill="#0F294A" />
      <rect x="1" y="2" width="14" height="1" fill="#38BDF8" fillOpacity="0.4" />
      <rect x="0" y="14" width="16" height="2" fill="#1E293B" />
      {/* Empty recessed slots */}
      <rect x="2" y="4" width="2" height="2" fill="#060A13" />
      <rect x="5" y="4" width="2" height="2" fill="#060A13" />
      <rect x="8" y="4" width="2" height="2" fill="#060A13" />
      <rect x="11" y="4" width="2" height="2" fill="#060A13" />
      <rect x="2" y="7" width="2" height="2" fill="#060A13" />
      <rect x="11" y="7" width="2" height="2" fill="#060A13" />
      {/* Diagonal 4-in-a-row SHD Orange win */}
      <rect x="2" y="10" width="2" height="2" fill="#FF6B00" />
      <rect x="5" y="10" width="2" height="2" fill="#06B6D4" />
      <rect x="8" y="10" width="2" height="2" fill="#06B6D4" />
      <rect x="11" y="10" width="2" height="2" fill="#FF6B00" />
      <rect x="5" y="7" width="2" height="2" fill="#FF6B00" />
      <rect x="8" y="7" width="2" height="2" fill="#06B6D4" />
      <rect x="8" y="4" width="2" height="2" fill="#FF6B00" />
      <rect x="11" y="4" width="2" height="2" fill="#FF6B00" />
      {/* Dropping highlight disc */}
      <rect x="11" y="0" width="2" height="2" fill="#FDBA74" />
    </svg>
  );
}


