import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../services/supabase';
import {
  playDefeatJingle,
  playPoolBallClack,
  playPoolCueStrike,
  playPoolPocketDrop,
  playPoolRailBounce,
  playPoolScratch,
  playSelectBlip,
  playVictoryFanfare,
} from '../lib/arcadeAudio';
import { PixelDefeatSprite, PixelTrophySprite } from './ArcadePixelSprites';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

// =========================================================================
// 3D PIXEL-ART 8-BALL POOL CONSTANTS & PERSPECTIVE PROJECTION
// =========================================================================

const CANVAS_W = 320;
const CANVAS_H = 216;

// World felt space: u in [0, 200] (length), v in [0, 100] (width, 0 = far rail, 100 = near rail)
const TABLE_W = 200;
const TABLE_H = 100;
const BALL_R = 3.85;
const MAX_SHOT_SPEED = 6.9;

// Perspective trapezoid screen geometry (angled 3D arcade billiard camera)
const FAR_Y = 38;
const NEAR_Y = 176;
const FAR_LEFT = 46;
const FAR_RIGHT = 274;
const NEAR_LEFT = 18;
const NEAR_RIGHT = 302;
const DEPTH_GAMMA = 1.08;

interface PocketDef {
  u: number;
  v: number;
  r: number;
}

const POCKETS: PocketDef[] = [
  { u: 2.0, v: 2.0, r: 6.8 },
  { u: 100.0, v: -0.6, r: 6.1 },
  { u: 198.0, v: 2.0, r: 6.8 },
  { u: 2.0, v: 98.0, r: 6.8 },
  { u: 100.0, v: 100.6, r: 6.1 },
  { u: 198.0, v: 98.0, r: 6.8 },
];

type BallGroup = 'solids' | 'stripes';
type PlayerSide = 'P1' | 'P2';
type TablePhase = 'AIMING' | 'MOVING' | 'BALL_IN_HAND' | 'GAME_OVER';

interface PoolBall {
  id: number; // 0 = cue, 1..7 = solids, 8 = eight-ball, 9..15 = stripes
  u: number;
  v: number;
  vu: number;
  vv: number;
  potted: boolean;
}

const BALL_PALETTE: Record<
  number,
  { main: string; dark: string; light: string; stripe: boolean }
> = {
  0: { main: '#F8FAFC', dark: '#94A3B8', light: '#FFFFFF', stripe: false },
  1: { main: '#FACC15', dark: '#B45309', light: '#FEF08A', stripe: false },
  2: { main: '#2563EB', dark: '#1E3A8A', light: '#60A5FA', stripe: false },
  3: { main: '#EF4444', dark: '#991B1B', light: '#FCA5A5', stripe: false },
  4: { main: '#9333EA', dark: '#581C87', light: '#D8B4FE', stripe: false },
  5: { main: '#FF6B00', dark: '#9A3412', light: '#FDBA74', stripe: false },
  6: { main: '#16A34A', dark: '#14532D', light: '#86EFAC', stripe: false },
  7: { main: '#B91C1C', dark: '#450A0A', light: '#F87171', stripe: false },
  8: { main: '#111827', dark: '#020617', light: '#64748B', stripe: false },
  9: { main: '#FACC15', dark: '#B45309', light: '#FEF08A', stripe: true },
  10: { main: '#2563EB', dark: '#1E3A8A', light: '#60A5FA', stripe: true },
  11: { main: '#EF4444', dark: '#991B1B', light: '#FCA5A5', stripe: true },
  12: { main: '#9333EA', dark: '#581C87', light: '#D8B4FE', stripe: true },
  13: { main: '#FF6B00', dark: '#9A3412', light: '#FDBA74', stripe: true },
  14: { main: '#16A34A', dark: '#14532D', light: '#86EFAC', stripe: true },
  15: { main: '#B91C1C', dark: '#450A0A', light: '#F87171', stripe: true },
};

function projectToScreen(u: number, v: number): { x: number; y: number; scale: number } {
  const tv = Math.max(-0.12, Math.min(1.12, v / TABLE_H));
  const clampedTv = Math.max(0, Math.min(1, tv));
  const perspectiveT = Math.pow(clampedTv, DEPTH_GAMMA);
  const y = FAR_Y + (NEAR_Y - FAR_Y) * perspectiveT + (tv - clampedTv) * (NEAR_Y - FAR_Y);
  const left = FAR_LEFT + (NEAR_LEFT - FAR_LEFT) * perspectiveT;
  const right = FAR_RIGHT + (NEAR_RIGHT - FAR_RIGHT) * perspectiveT;
  const x = left + (u / TABLE_W) * (right - left);
  const scale = (right - left) / (FAR_RIGHT - FAR_LEFT);
  return { x, y, scale };
}

function unprojectToWorld(sx: number, sy: number): { u: number; v: number } {
  const rawP = (sy - FAR_Y) / (NEAR_Y - FAR_Y);
  const clampedP = Math.max(0, Math.min(1, rawP));
  const tv = Math.pow(clampedP, 1 / DEPTH_GAMMA);
  const left = FAR_LEFT + (NEAR_LEFT - FAR_LEFT) * clampedP;
  const right = FAR_RIGHT + (NEAR_RIGHT - FAR_RIGHT) * clampedP;
  const u = ((sx - left) / Math.max(1, right - left)) * TABLE_W;
  const v = tv * TABLE_H;
  return { u, v };
}

function createInitialRack(): PoolBall[] {
  const balls: PoolBall[] = [
    { id: 0, u: 48, v: 50, vu: 0, vv: 0, potted: false },
  ];

  // Standard 8-ball triangle rack: 8 in middle, solid & stripe in back corners
  const rackRows: number[][] = [
    [1],
    [9, 2],
    [3, 8, 10],
    [11, 4, 12, 5],
    [6, 13, 14, 7, 15],
  ];

  const apexU = 144;
  const apexV = 50;
  const dx = BALL_R * 1.78;
  const dy = BALL_R * 2.06;

  rackRows.forEach((row, colIdx) => {
    const startV = apexV - ((row.length - 1) * dy) / 2;
    row.forEach((ballId, rowIdx) => {
      balls.push({
        id: ballId,
        u: apexU + colIdx * dx,
        v: startV + rowIdx * dy,
        vu: 0,
        vv: 0,
        potted: false,
      });
    });
  });

  return balls;
}

function findFreeCueSpot(balls: PoolBall[], prefU: number, prefV: number): { u: number; v: number } {
  const minU = BALL_R + 2;
  const maxU = TABLE_W - BALL_R - 2;
  const minV = BALL_R + 2;
  const maxV = TABLE_H - BALL_R - 2;

  const tryPos = (u: number, v: number) => {
    const cu = Math.max(minU, Math.min(maxU, u));
    const cv = Math.max(minV, Math.min(maxV, v));
    for (const b of balls) {
      if (b.id === 0 || b.potted) continue;
      const d = Math.hypot(b.u - cu, b.v - cv);
      if (d < BALL_R * 2.18) return null;
    }
    return { u: cu, v: cv };
  };

  const direct = tryPos(prefU, prefV);
  if (direct) return direct;

  for (let rad = 5; rad <= 45; rad += 4) {
    for (let step = 0; step < 16; step++) {
      const a = (step / 16) * Math.PI * 2;
      const cand = tryPos(prefU + Math.cos(a) * rad, prefV + Math.sin(a) * rad);
      if (cand) return cand;
    }
  }
  return { u: 48, v: 50 };
}

function computeAimPreview(
  balls: PoolBall[],
  angle: number
): {
  hitU: number;
  hitV: number;
  targetBallId: number | null;
  deflectU?: number;
  deflectV?: number;
} {
  const cue = balls.find((b) => b.id === 0);
  if (!cue || cue.potted) {
    return { hitU: 100, hitV: 50, targetBallId: null };
  }

  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  // Distance to table rails
  let bestT = 260;
  if (dx > 0.0001) bestT = Math.min(bestT, (TABLE_W - BALL_R - cue.u) / dx);
  if (dx < -0.0001) bestT = Math.min(bestT, (BALL_R - cue.u) / dx);
  if (dy > 0.0001) bestT = Math.min(bestT, (TABLE_H - BALL_R - cue.v) / dy);
  if (dy < -0.0001) bestT = Math.min(bestT, (BALL_R - cue.v) / dy);

  let hitBall: PoolBall | null = null;
  const collideR = BALL_R * 2;

  for (const b of balls) {
    if (b.id === 0 || b.potted) continue;
    const ox = b.u - cue.u;
    const oy = b.v - cue.v;
    const proj = ox * dx + oy * dy;
    if (proj <= 0) continue;
    const perpSq = ox * ox + oy * oy - proj * proj;
    if (perpSq > collideR * collideR) continue;
    const back = Math.sqrt(Math.max(0, collideR * collideR - perpSq));
    const t = proj - back;
    if (t > 0.2 && t < bestT) {
      bestT = t;
      hitBall = b;
    }
  }

  const hitU = cue.u + dx * bestT;
  const hitV = cue.v + dy * bestT;

  if (hitBall) {
    const nx = hitBall.u - hitU;
    const ny = hitBall.v - hitV;
    const len = Math.hypot(nx, ny) || 1;
    return {
      hitU,
      hitV,
      targetBallId: hitBall.id,
      deflectU: hitBall.u + (nx / len) * 26,
      deflectV: hitBall.v + (ny / len) * 26,
    };
  }

  return { hitU, hitV, targetBallId: null };
}

function getBallGroup(id: number): BallGroup | null {
  if (id >= 1 && id <= 7) return 'solids';
  if (id >= 9 && id <= 15) return 'stripes';
  return null;
}

function remainingGroupCount(balls: PoolBall[], group: BallGroup): number {
  return balls.filter((b) => !b.potted && getBallGroup(b.id) === group).length;
}

/** Smart Pool AI evaluating cut-shot alignment to all 6 pockets + obstruction check */
function pickBestAiShot(
  balls: PoolBall[],
  aiGroup: BallGroup | null
): { angle: number; power: number } {
  const cue = balls.find((b) => b.id === 0);
  if (!cue || cue.potted) return { angle: 0, power: 0.72 };

  const activeOthers = balls.filter((b) => b.id !== 0 && !b.potted);
  const needsEight = aiGroup !== null && remainingGroupCount(balls, aiGroup) === 0;

  const candidates = activeOthers.filter((b) => {
    if (needsEight) return b.id === 8;
    if (aiGroup === null) return b.id !== 8;
    return getBallGroup(b.id) === aiGroup;
  });

  const targets = candidates.length > 0 ? candidates : activeOthers;

  let bestScore = -Infinity;
  let bestAngle = 0;
  let bestPower = 0.75;

  const isPathBlocked = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    ignoreIds: number[]
  ): boolean => {
    const segDx = x2 - x1;
    const segDy = y2 - y1;
    const segLen = Math.hypot(segDx, segDy);
    if (segLen < 1) return false;
    const ux = segDx / segLen;
    const uy = segDy / segLen;
    for (const b of balls) {
      if (b.potted || ignoreIds.includes(b.id)) continue;
      const px = b.u - x1;
      const py = b.v - y1;
      const proj = px * ux + py * uy;
      if (proj <= 0 || proj >= segLen) continue;
      const perp = Math.abs(px * uy - py * ux);
      if (perp < BALL_R * 2.02) return true;
    }
    return false;
  };

  for (const ball of targets) {
    for (const pocket of POCKETS) {
      const toPocketU = pocket.u - ball.u;
      const toPocketV = pocket.v - ball.v;
      const pocketDist = Math.hypot(toPocketU, toPocketV);
      if (pocketDist < 1) continue;

      const pUx = toPocketU / pocketDist;
      const pUy = toPocketV / pocketDist;

      // Ghost ball impact spot directly behind target ball away from pocket
      const ghostU = ball.u - pUx * (BALL_R * 1.98);
      const ghostV = ball.v - pUy * (BALL_R * 1.98);

      const cueToGhostU = ghostU - cue.u;
      const cueToGhostV = ghostV - cue.v;
      const cueDist = Math.hypot(cueToGhostU, cueToGhostV);
      if (cueDist < 1) continue;

      const cUx = cueToGhostU / cueDist;
      const cUy = cueToGhostV / cueDist;

      // Alignment dot product (1.0 = straight in, <= 0 = impossible cut)
      const alignment = cUx * pUx + cUy * pUy;
      if (alignment < 0.28) continue;

      const cueBlocked = isPathBlocked(cue.u, cue.v, ghostU, ghostV, [0, ball.id]);
      const ballBlocked = isPathBlocked(ball.u, ball.v, pocket.u, pocket.v, [0, ball.id]);

      let score = alignment * 120 - pocketDist * 0.45 - cueDist * 0.25;
      if (cueBlocked) score -= 95;
      if (ballBlocked) score -= 85;

      if (score > bestScore) {
        bestScore = score;
        bestAngle = Math.atan2(cueToGhostV, cueToGhostU);
        const rawPower = Math.min(0.92, Math.max(0.45, (cueDist + pocketDist) / 215));
        bestPower = rawPower;
      }
    }
  }

  // Fallback break or direct hit on closest legal target
  if (bestScore === -Infinity && targets.length > 0) {
    const first = targets[0];
    bestAngle = Math.atan2(first.v - cue.v, first.u - cue.u);
    bestPower = 0.85;
  }

  // Subtle realistic imperfection so human players enjoy competitive back-and-forth games
  const jitter = (Math.random() - 0.5) * 0.032;
  return { angle: bestAngle + jitter, power: bestPower };
}

// =========================================================================
// PIXEL-ART 3D TABLE & BALL RENDERER
// =========================================================================

function fillQuad(
  ctx: CanvasRenderingContext2D,
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  p4: { x: number; y: number },
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(Math.round(p1.x), Math.round(p1.y));
  ctx.lineTo(Math.round(p2.x), Math.round(p2.y));
  ctx.lineTo(Math.round(p3.x), Math.round(p3.y));
  ctx.lineTo(Math.round(p4.x), Math.round(p4.y));
  ctx.closePath();
  ctx.fill();
}

function drawPixelBall(
  ctx: CanvasRenderingContext2D,
  ball: PoolBall,
  ghost = false
) {
  const proj = projectToScreen(ball.u, ball.v);
  const cx = Math.round(proj.x);
  const cy = Math.round(proj.y);
  const r = Math.max(4, Math.round(4.6 * proj.scale));
  const pal = BALL_PALETTE[ball.id] ?? BALL_PALETTE[0];

  ctx.save();
  if (ghost) ctx.globalAlpha = 0.55;

  // Grounded pixel drop shadow on the felt
  ctx.fillStyle = 'rgba(2, 18, 10, 0.52)';
  ctx.fillRect(cx - r + 1, cy + Math.round(r * 0.45), r * 2, Math.max(2, Math.round(r * 0.65)));

  // Pixelated circle scanlines (crisp 8-bit sphere shading)
  for (let dy = -r; dy <= r; dy++) {
    const halfW = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
    if (halfW <= 0) continue;

    // Base sphere fill (stripes have ivory top/bottom caps + colored equator band)
    let rowColor = pal.main;
    if (pal.stripe) {
      const inBand = Math.abs(dy) <= Math.max(1, Math.floor(r * 0.48));
      rowColor = inBand ? pal.main : '#F1F5F9';
    }
    if (dy > Math.floor(r * 0.48)) {
      rowColor = pal.stripe ? '#94A3B8' : pal.dark;
    }

    ctx.fillStyle = rowColor;
    ctx.fillRect(cx - halfW, cy + dy - 1, halfW * 2, 1);

    // Subtle right-bottom rim shadow
    if (dy > 0 && halfW >= 2) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(cx + Math.floor(halfW * 0.35), cy + dy - 1, Math.ceil(halfW * 0.65), 1);
    }
  }

  // Specular 8-bit glint top-left
  ctx.fillStyle = pal.stripe ? '#FFFFFF' : pal.light;
  ctx.fillRect(cx - Math.max(1, Math.floor(r * 0.45)), cy - Math.max(2, Math.floor(r * 0.6)), 2, 1);
  ctx.fillRect(cx - Math.max(1, Math.floor(r * 0.55)), cy - Math.max(1, Math.floor(r * 0.4)), 1, 1);

  // Numbered white badge dot on object balls (especially bold on the 8-ball)
  if (ball.id === 8) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(cx - 2, cy - 3, 4, 4);
    ctx.fillStyle = '#090D16';
    ctx.fillRect(cx - 1, cy - 2, 2, 1);
    ctx.fillRect(cx - 1, cy, 2, 1);
  } else if (ball.id > 0) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(cx - 1, cy - 2, 2, 2);
  }

  ctx.restore();
}

function renderPoolScene(
  ctx: CanvasRenderingContext2D,
  balls: PoolBall[],
  opts: {
    phase: TablePhase;
    canAim: boolean;
    aimAngle: number;
    power: number;
    pullBackPx: number;
    hoverCuePos: { u: number; v: number } | null;
    aiPreviewing: boolean;
  }
) {
  ctx.imageSmoothingEnabled = false;

  // 1. Arcade room backdrop (dark tactical indigo + floor grid)
  ctx.fillStyle = '#080C15';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#0E1422';
  for (let y = 8; y < CANVAS_H; y += 12) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }

  // 2. Table outer wooden cabinet & 3D front apron depth
  const outerTL = { x: FAR_LEFT - 12, y: FAR_Y - 10 };
  const outerTR = { x: FAR_RIGHT + 12, y: FAR_Y - 10 };
  const outerBR = { x: NEAR_RIGHT + 14, y: NEAR_Y + 12 };
  const outerBL = { x: NEAR_LEFT - 14, y: NEAR_Y + 12 };

  // Drop shadow on arcade floor
  fillQuad(
    ctx,
    { x: outerBL.x + 4, y: outerBL.y + 12 },
    { x: outerBR.x - 4, y: outerBR.y + 12 },
    { x: outerBR.x - 2, y: outerBR.y + 22 },
    { x: outerBL.x + 2, y: outerBL.y + 22 },
    'rgba(0, 0, 0, 0.65)'
  );

  // 3D front cabinet slab (gives true angled 3D tabletop thickness!)
  fillQuad(
    ctx,
    outerBL,
    outerBR,
    { x: outerBR.x - 4, y: outerBR.y + 16 },
    { x: outerBL.x + 4, y: outerBL.y + 16 },
    '#3E1D0C'
  );
  // Front slab highlight trim & metallic SHD emblem plaque
  ctx.fillStyle = '#5C2B12';
  ctx.fillRect(outerBL.x + 4, outerBL.y + 2, outerBR.x - outerBL.x - 8, 3);
  ctx.fillStyle = '#FF6B00';
  ctx.fillRect(Math.round(CANVAS_W / 2) - 10, outerBL.y + 6, 20, 4);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(Math.round(CANVAS_W / 2) - 8, outerBL.y + 7, 16, 2);

  // Mahogany wooden top rails
  fillQuad(ctx, outerTL, outerTR, outerBR, outerBL, '#78350F');
  // Top rail sunlit bevel
  fillQuad(
    ctx,
    { x: outerTL.x + 2, y: outerTL.y + 1 },
    { x: outerTR.x - 2, y: outerTR.y + 1 },
    { x: FAR_RIGHT + 4, y: FAR_Y - 2 },
    { x: FAR_LEFT - 4, y: FAR_Y - 2 },
    '#9A4A18'
  );
  // Near rail bevel highlight
  fillQuad(
    ctx,
    { x: NEAR_LEFT - 6, y: NEAR_Y + 2 },
    { x: NEAR_RIGHT + 6, y: NEAR_Y + 2 },
    { x: outerBR.x - 3, y: outerBR.y - 2 },
    { x: outerBL.x + 3, y: outerBL.y - 2 },
    '#92400E'
  );

  // Brass corner brackets on wood frame
  ctx.fillStyle = '#D97706';
  ctx.fillRect(outerTL.x, outerTL.y, 8, 5);
  ctx.fillRect(outerTR.x - 8, outerTR.y, 8, 5);
  ctx.fillRect(outerBL.x, outerBL.y - 4, 10, 6);
  ctx.fillRect(outerBR.x - 10, outerBR.y - 4, 10, 6);

  // Inner dark green cushion bevel rim
  const railTL = { x: FAR_LEFT - 3, y: FAR_Y - 3 };
  const railTR = { x: FAR_RIGHT + 3, y: FAR_Y - 3 };
  const railBR = { x: NEAR_RIGHT + 4, y: NEAR_Y + 4 };
  const railBL = { x: NEAR_LEFT - 4, y: NEAR_Y + 4 };
  fillQuad(ctx, railTL, railTR, railBR, railBL, '#0B3B24');

  // 3. Tournament emerald felt playing surface
  const feltTL = projectToScreen(0, 0);
  const feltTR = projectToScreen(TABLE_W, 0);
  const feltBR = projectToScreen(TABLE_W, TABLE_H);
  const feltBL = projectToScreen(0, TABLE_H);
  fillQuad(ctx, feltTL, feltTR, feltBR, feltBL, '#146C43');

  // Subtle horizontal overhead light bands (pixel-art felt sheen)
  const band1TL = projectToScreen(8, 12);
  const band1TR = projectToScreen(TABLE_W - 8, 12);
  const band1BR = projectToScreen(TABLE_W - 8, 58);
  const band1BL = projectToScreen(8, 58);
  fillQuad(ctx, band1TL, band1TR, band1BR, band1BL, '#198251');

  // Far-cushion inner shadow stripe for 3D depth
  const shTL = projectToScreen(0, 0);
  const shTR = projectToScreen(TABLE_W, 0);
  const shBR = projectToScreen(TABLE_W, 5);
  const shBL = projectToScreen(0, 5);
  fillQuad(ctx, shTL, shTR, shBR, shBL, 'rgba(3, 24, 14, 0.36)');

  // Break headstring line (u = 50) & foot spot dot (u = 144, v = 50)
  const hsTop = projectToScreen(50, 2);
  const hsBot = projectToScreen(50, TABLE_H - 2);
  ctx.strokeStyle = 'rgba(226, 252, 239, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(hsTop.x), Math.round(hsTop.y));
  ctx.lineTo(Math.round(hsBot.x), Math.round(hsBot.y));
  ctx.stroke();

  const footSpot = projectToScreen(144, 50);
  ctx.fillStyle = 'rgba(226, 252, 239, 0.35)';
  ctx.fillRect(Math.round(footSpot.x) - 1, Math.round(footSpot.y) - 1, 2, 2);

  // Rail diamond sights along top and bottom rails
  ctx.fillStyle = '#FDE68A';
  for (const frac of [0.25, 0.5, 0.75]) {
    const topD = projectToScreen(TABLE_W * frac, 0);
    const botD = projectToScreen(TABLE_W * frac, TABLE_H);
    if (frac !== 0.5) {
      ctx.fillRect(Math.round(topD.x) - 1, FAR_Y - 7, 2, 2);
      ctx.fillRect(Math.round(botD.x) - 1, NEAR_Y + 6, 2, 2);
    }
  }

  // 4. Recessed 6 pockets (pixel oval wells with dark inner pocket shadow)
  for (const p of POCKETS) {
    const sp = projectToScreen(p.u, p.v);
    const rx = Math.round(6.6 * sp.scale);
    const ry = Math.round(4.6 * sp.scale);
    ctx.fillStyle = '#1E1109';
    ctx.fillRect(Math.round(sp.x) - rx - 1, Math.round(sp.y) - ry - 1, (rx + 1) * 2, (ry + 1) * 2);
    ctx.fillStyle = '#030508';
    ctx.fillRect(Math.round(sp.x) - rx, Math.round(sp.y) - ry, rx * 2, ry * 2);
  }

  // 5. Aiming guideline + ghost target ball preview (when aiming or AI previewing)
  const cue = balls.find((b) => b.id === 0);
  if ((opts.canAim || opts.aiPreviewing) && cue && !cue.potted) {
    const preview = computeAimPreview(balls, opts.aimAngle);
    const startP = projectToScreen(cue.u, cue.v);
    const hitP = projectToScreen(preview.hitU, preview.hitV);

    // Pixel dashed aim line
    ctx.save();
    ctx.strokeStyle = opts.aiPreviewing ? 'rgba(34, 211, 238, 0.72)' : 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(Math.round(startP.x), Math.round(startP.y));
    ctx.lineTo(Math.round(hitP.x), Math.round(hitP.y));
    ctx.stroke();

    // Target ball deflection vector preview
    if (preview.deflectU !== undefined && preview.deflectV !== undefined) {
      const hitObj = balls.find((b) => b.id === preview.targetBallId);
      if (hitObj) {
        const objP = projectToScreen(hitObj.u, hitObj.v);
        const defP = projectToScreen(preview.deflectU, preview.deflectV);
        ctx.strokeStyle = opts.aiPreviewing
          ? 'rgba(34, 211, 238, 0.55)'
          : 'rgba(255, 107, 0, 0.9)';
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(Math.round(objP.x), Math.round(objP.y));
        ctx.lineTo(Math.round(defP.x), Math.round(defP.y));
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    // Ghost impact circle
    const gr = Math.max(3, Math.round(4.2 * hitP.scale));
    ctx.strokeStyle = opts.aiPreviewing ? '#22D3EE' : '#FDE047';
    ctx.strokeRect(Math.round(hitP.x) - gr, Math.round(hitP.y) - gr, gr * 2, gr * 2);
    ctx.restore();
  }

  // 6. Draw all active balls sorted back-to-front by world depth `v`
  const visibleBalls = balls.filter((b) => !b.potted).sort((a, b) => a.v - b.v);
  for (const b of visibleBalls) {
    drawPixelBall(ctx, b, false);
  }

  // Ball-in-hand placement preview ghost
  if (opts.phase === 'BALL_IN_HAND' && opts.hoverCuePos) {
    drawPixelBall(
      ctx,
      { id: 0, u: opts.hoverCuePos.u, v: opts.hoverCuePos.v, vu: 0, vv: 0, potted: false },
      true
    );
  }

  // 7. Draw angled pixel cue stick behind cue ball (pulls back smoothly with power)
  if ((opts.canAim || opts.aiPreviewing) && cue && !cue.potted) {
    const pullWorld = 7.5 + opts.power * 18 + opts.pullBackPx * 0.25;
    const stickLenWorld = 62;
    const backDx = -Math.cos(opts.aimAngle);
    const backDy = -Math.sin(opts.aimAngle);

    const tipP = projectToScreen(
      cue.u + backDx * pullWorld,
      cue.v + backDy * pullWorld
    );
    const midP = projectToScreen(
      cue.u + backDx * (pullWorld + stickLenWorld * 0.45),
      cue.v + backDy * (pullWorld + stickLenWorld * 0.45)
    );
    const buttP = projectToScreen(
      cue.u + backDx * (pullWorld + stickLenWorld),
      cue.v + backDy * (pullWorld + stickLenWorld)
    );

    // Shadow under cue stick
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(Math.round(tipP.x), Math.round(tipP.y) + 3);
    ctx.lineTo(Math.round(buttP.x), Math.round(buttP.y) + 3);
    ctx.stroke();

    // Maple shaft
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.round(tipP.x), Math.round(tipP.y));
    ctx.lineTo(Math.round(midP.x), Math.round(midP.y));
    ctx.stroke();

    // Mahogany butt wrap
    ctx.strokeStyle = opts.aiPreviewing ? '#0891B2' : '#B45309';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(Math.round(midP.x), Math.round(midP.y));
    ctx.lineTo(Math.round(buttP.x), Math.round(buttP.y));
    ctx.stroke();

    // Blue chalk tip pixel
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(Math.round(tipP.x) - 1, Math.round(tipP.y) - 1, 3, 3);
  }
}

// =========================================================================
// MAIN 3D PIXEL-ART 8-BALL POOL COMPONENT
// =========================================================================

export interface ArcadePoolGameProps {
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  roomId: string | null;
  isHost: boolean;
  profile: AgentProfile;
  isLoggedIn: boolean;
  onMatchComplete: (params: {
    friendId: string;
    gameType: ArcadeGameType;
    didWin: boolean;
    updateBothViaRpc: boolean;
  }) => Promise<void>;
  onExit: () => void;
}

export function ArcadePoolGame({
  mode,
  friend,
  roomId,
  isHost,
  profile,
  isLoggedIn,
  onMatchComplete,
  onExit,
}: ArcadePoolGameProps) {
  const mySide: PlayerSide = mode === 'ai' ? 'P1' : isHost ? 'P1' : 'P2';
  const oppSide: PlayerSide = mySide === 'P1' ? 'P2' : 'P1';
  const isLiveMultiplayer =
    mode === 'friend' && Boolean(friend) && Boolean(roomId) && Boolean(supabase) && isLoggedIn;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<PoolBall[]>(createInitialRack());
  const shotPottedRef = useRef<number[]>([]);
  const phaseRef = useRef<TablePhase>('AIMING');
  const turnRef = useRef<PlayerSide>('P1');
  const aimAngleRef = useRef<number>(0);
  const powerRef = useRef<number>(0.78);
  const draggingRef = useRef<{ active: boolean; startX: number; startY: number }>({
    active: false,
    startX: 0,
    startY: 0,
  });
  const pullBackPxRef = useRef<number>(0);
  const hoverCueRef = useRef<{ u: number; v: number } | null>(null);
  const aiPreviewRef = useRef<boolean>(false);
  const groupsRef = useRef<{ P1: BallGroup | null; P2: BallGroup | null }>({
    P1: null,
    P2: null,
  });
  const reportedRef = useRef<boolean>(false);
  const aiTimerRef = useRef<number | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);

  const [phase, setPhase] = useState<TablePhase>('AIMING');
  const [turn, setTurn] = useState<PlayerSide>('P1');
  const [groups, setGroups] = useState<{ P1: BallGroup | null; P2: BallGroup | null }>({
    P1: null,
    P2: null,
  });
  const [powerUi, setPowerUi] = useState<number>(78);
  const [pottedIds, setPottedIds] = useState<number[]>([]);
  const [winner, setWinner] = useState<PlayerSide | null>(null);
  const [winReason, setWinReason] = useState<string>('');
  const [sessionScore, setSessionScore] = useState({ me: 0, opp: 0 });
  const [turnBanner, setTurnBanner] = useState<{
    text: string;
    tone: 'player' | 'enemy' | 'warn';
  } | null>(null);

  const isMyTurn = winner === null && turn === mySide;
  const canPlayerAim = isMyTurn && phase === 'AIMING';

  const flashBanner = useCallback(
    (text: string, tone: 'player' | 'enemy' | 'warn') => {
      setTurnBanner({ text, tone });
      window.setTimeout(() => {
        setTurnBanner((cur) => (cur?.text === text ? null : cur));
      }, 1300);
    },
    []
  );

  // Sync initial banner
  useEffect(() => {
    flashBanner(
      mySide === 'P1' ? 'YOUR BREAK!' : "OPPONENT'S BREAK",
      mySide === 'P1' ? 'player' : 'enemy'
    );
  }, [flashBanner, mySide]);

  // Match finish SFX + W/L recording ONCE per game
  useEffect(() => {
    if (!winner || reportedRef.current) return;
    reportedRef.current = true;

    const didIWin = winner === mySide;
    if (didIWin) {
      playVictoryFanfare();
      setSessionScore((prev) => ({ ...prev, me: prev.me + 1 }));
    } else {
      playDefeatJingle();
      setSessionScore((prev) => ({ ...prev, opp: prev.opp + 1 }));
    }

    if (mode === 'friend' && friend) {
      void onMatchComplete({
        friendId: friend.friend_user_id,
        gameType: 'pool',
        didWin: didIWin,
        updateBothViaRpc: isLiveMultiplayer ? didIWin : true,
      });
    }
  }, [friend, isLiveMultiplayer, mode, mySide, onMatchComplete, winner]);

  const executeShot = useCallback(
    (angle: number, power01: number, broadcast: boolean, cueOverride?: { u: number; v: number }) => {
      const balls = ballsRef.current;
      const cue = balls.find((b) => b.id === 0);
      if (!cue) return;

      if (cueOverride) {
        cue.u = cueOverride.u;
        cue.v = cueOverride.v;
        cue.potted = false;
      }
      if (cue.potted) return;

      const clampedPower = Math.max(0.18, Math.min(1, power01));
      const speed = clampedPower * MAX_SHOT_SPEED;
      cue.vu = Math.cos(angle) * speed;
      cue.vv = Math.sin(angle) * speed;

      shotPottedRef.current = [];
      phaseRef.current = 'MOVING';
      aiPreviewRef.current = false;
      pullBackPxRef.current = 0;
      setPhase('MOVING');
      playPoolCueStrike(clampedPower);

      if (broadcast && isLiveMultiplayer) {
        void channelRef.current?.send({
          type: 'broadcast',
          event: 'pool_shot',
          payload: {
            angle,
            power: clampedPower,
            cueU: cue.u,
            cueV: cue.v,
            by: profile.id,
          },
        });
      }
    },
    [isLiveMultiplayer, profile.id]
  );

  const resetTable = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    ballsRef.current = createInitialRack();
    shotPottedRef.current = [];
    phaseRef.current = 'AIMING';
    turnRef.current = 'P1';
    aimAngleRef.current = 0;
    powerRef.current = 0.78;
    pullBackPxRef.current = 0;
    aiPreviewRef.current = false;
    hoverCueRef.current = null;
    groupsRef.current = { P1: null, P2: null };
    reportedRef.current = false;

    setPhase('AIMING');
    setTurn('P1');
    setGroups({ P1: null, P2: null });
    setPowerUi(78);
    setPottedIds([]);
    setWinner(null);
    setWinReason('');
    playSelectBlip(680);
    flashBanner(
      mySide === 'P1' ? 'YOUR BREAK!' : "OPPONENT'S BREAK",
      mySide === 'P1' ? 'player' : 'enemy'
    );
  }, [flashBanner, mySide]);

  // Evaluate 8-ball turn rules once all balls stop rolling
  const resolveShotEnd = useCallback(() => {
    const balls = ballsRef.current;
    const pottedThisShot = [...shotPottedRef.current];
    const shooter = turnRef.current;
    const other: PlayerSide = shooter === 'P1' ? 'P2' : 'P1';

    const scratched = pottedThisShot.includes(0);
    const eightPotted = pottedThisShot.includes(8);
    const objectPotted = pottedThisShot.filter((id) => id !== 0 && id !== 8);

    // Update potted list UI
    setPottedIds(balls.filter((b) => b.potted && b.id !== 0).map((b) => b.id));

    let curGroups = { ...groupsRef.current };
    const shooterGroupBefore = curGroups[shooter];

    // Check 8-Ball Win / Loss first
    if (eightPotted) {
      const hadClearedGroup =
        shooterGroupBefore !== null && remainingGroupCount(balls, shooterGroupBefore) === 0;
      const matchWinner: PlayerSide = !scratched && hadClearedGroup ? shooter : other;
      const reason =
        !scratched && hadClearedGroup
          ? '8-BALL SUNK CLEANLY!'
          : scratched
            ? 'SCRATCHED ON THE 8-BALL!'
            : 'EARLY 8-BALL FOUL!';

      phaseRef.current = 'GAME_OVER';
      setPhase('GAME_OVER');
      setWinner(matchWinner);
      setWinReason(reason);
      return;
    }

    // Assign Solids / Stripes on first legal non-scratch object ball potted
    let assignedNow = false;
    if (curGroups.P1 === null && objectPotted.length > 0 && !scratched) {
      const firstGroup = getBallGroup(objectPotted[0]);
      if (firstGroup) {
        const oppGroup: BallGroup = firstGroup === 'solids' ? 'stripes' : 'solids';
        curGroups =
          shooter === 'P1'
            ? { P1: firstGroup, P2: oppGroup }
            : { P1: oppGroup, P2: firstGroup };
        groupsRef.current = curGroups;
        setGroups(curGroups);
        assignedNow = true;
      }
    }

    const shooterGroup = curGroups[shooter];
    const pottedOwn =
      objectPotted.length > 0 &&
      (shooterGroup === null ||
        objectPotted.some((id) => getBallGroup(id) === shooterGroup));

    if (scratched) {
      playPoolScratch();
      const cue = balls.find((b) => b.id === 0);
      if (cue) {
        const spot = findFreeCueSpot(balls, 48, 50);
        cue.u = spot.u;
        cue.v = spot.v;
        cue.vu = 0;
        cue.vv = 0;
        cue.potted = false;
      }
      turnRef.current = other;
      setTurn(other);

      if (other === mySide) {
        phaseRef.current = 'BALL_IN_HAND';
        setPhase('BALL_IN_HAND');
        flashBanner('SCRATCH! PLACE CUE BALL', 'warn');
      } else {
        phaseRef.current = 'AIMING';
        setPhase('AIMING');
        flashBanner('SCRATCH — OPPONENT TURN', 'enemy');
      }
      return;
    }

    if (pottedOwn) {
      phaseRef.current = 'AIMING';
      setPhase('AIMING');
      if (assignedNow && shooter === mySide && shooterGroup) {
        flashBanner(`YOU ARE ${shooterGroup.toUpperCase()}!`, 'player');
      } else {
        flashBanner(
          shooter === mySide ? 'NICE SHOT! GO AGAIN' : 'OPPONENT SHOOTS AGAIN',
          shooter === mySide ? 'player' : 'enemy'
        );
      }
      return;
    }

    // Standard turn swap
    turnRef.current = other;
    phaseRef.current = 'AIMING';
    setTurn(other);
    setPhase('AIMING');
    flashBanner(
      other === mySide ? 'YOUR TURN' : "OPPONENT'S TURN",
      other === mySide ? 'player' : 'enemy'
    );
  }, [flashBanner, mySide]);

  // Broadcast settled state from shooter in 2P multiplayer to eliminate any drift
  const broadcastSettledState = useCallback(() => {
    if (!isLiveMultiplayer) return;
    void channelRef.current?.send({
      type: 'broadcast',
      event: 'pool_sync',
      payload: {
        balls: ballsRef.current.map((b) => ({
          id: b.id,
          u: Math.round(b.u * 100) / 100,
          v: Math.round(b.v * 100) / 100,
          potted: b.potted,
        })),
        turn: turnRef.current,
        groups: groupsRef.current,
      },
    });
  }, [isLiveMultiplayer]);

  // Live 2P Supabase Realtime Broadcast channel
  useEffect(() => {
    if (!isLiveMultiplayer || !supabase || !roomId) return;
    const client = supabase;
    const ch = client
      .channel(`arcade-match-${roomId}`, {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'pool_shot' }, ({ payload }) => {
        const p = payload as {
          angle: number;
          power: number;
          cueU?: number;
          cueV?: number;
        };
        if (typeof p?.angle !== 'number' || typeof p?.power !== 'number') return;
        aimAngleRef.current = p.angle;
        powerRef.current = p.power;
        executeShot(
          p.angle,
          p.power,
          false,
          typeof p.cueU === 'number' && typeof p.cueV === 'number'
            ? { u: p.cueU, v: p.cueV }
            : undefined
        );
      })
      .on('broadcast', { event: 'pool_sync' }, ({ payload }) => {
        const p = payload as {
          balls?: Array<{ id: number; u: number; v: number; potted: boolean }>;
          turn?: PlayerSide;
          groups?: { P1: BallGroup | null; P2: BallGroup | null };
        };
        if (phaseRef.current !== 'MOVING' && Array.isArray(p?.balls)) {
          for (const remote of p.balls) {
            const local = ballsRef.current.find((b) => b.id === remote.id);
            if (local) {
              local.u = remote.u;
              local.v = remote.v;
              local.vu = 0;
              local.vv = 0;
              local.potted = remote.potted;
            }
          }
          setPottedIds(ballsRef.current.filter((b) => b.potted && b.id !== 0).map((b) => b.id));
          if (p.groups) {
            groupsRef.current = p.groups;
            setGroups(p.groups);
          }
        }
      })
      .on('broadcast', { event: 'pool_rematch' }, () => {
        resetTable();
      })
      .subscribe();

    channelRef.current = ch;
    return () => {
      channelRef.current = null;
      void client.removeChannel(ch);
    };
  }, [executeShot, isLiveMultiplayer, resetTable, roomId]);

  // Smart AI Opponent Turn Loop (with visible aim preview before striking)
  useEffect(() => {
    if (isLiveMultiplayer || winner !== null || turn !== oppSide || phase !== 'AIMING') {
      return;
    }

    const aiGroup = groupsRef.current[oppSide];
    const shot = pickBestAiShot(ballsRef.current, aiGroup);
    aimAngleRef.current = shot.angle;
    powerRef.current = shot.power;
    aiPreviewRef.current = true;

    aiTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current === 'AIMING' && turnRef.current === oppSide) {
        executeShot(shot.angle, shot.power, false);
      }
    }, 780);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [executeShot, isLiveMultiplayer, oppSide, phase, turn, winner]);

  // Main 60Hz Physics + Crisp Pixel-Art Canvas Render Loop
  useEffect(() => {
    let rafId = 0;
    const SUBSTEPS = 4;

    const tickPhysics = () => {
      if (phaseRef.current !== 'MOVING') return;
      const balls = ballsRef.current;
      const dt = 1 / SUBSTEPS;

      for (let step = 0; step < SUBSTEPS; step++) {
        // Integrate positions & rail collisions
        for (const b of balls) {
          if (b.potted) continue;
          b.u += b.vu * dt;
          b.v += b.vv * dt;

          // Check pocket captures first
          let captured = false;
          for (const pocket of POCKETS) {
            const d = Math.hypot(b.u - pocket.u, b.v - pocket.v);
            if (d < pocket.r) {
              b.potted = true;
              b.vu = 0;
              b.vv = 0;
              if (!shotPottedRef.current.includes(b.id)) {
                shotPottedRef.current.push(b.id);
              }
              if (b.id !== 0) {
                playPoolPocketDrop();
              }
              captured = true;
              break;
            }
          }
          if (captured) continue;

          // Rail bounce (only outside pocket jaws)
          const nearSidePocketU = Math.abs(b.u - 100) < 5.2;
          const nearCornerU = b.u < 7.2 || b.u > TABLE_W - 7.2;
          const nearCornerV = b.v < 7.2 || b.v > TABLE_H - 7.2;

          if (b.u < BALL_R && !nearCornerV) {
            b.u = BALL_R;
            b.vu = Math.abs(b.vu) * 0.8;
            playPoolRailBounce(Math.abs(b.vu) / MAX_SHOT_SPEED);
          } else if (b.u > TABLE_W - BALL_R && !nearCornerV) {
            b.u = TABLE_W - BALL_R;
            b.vu = -Math.abs(b.vu) * 0.8;
            playPoolRailBounce(Math.abs(b.vu) / MAX_SHOT_SPEED);
          }

          if (b.v < BALL_R && !nearCornerU && !nearSidePocketU) {
            b.v = BALL_R;
            b.vv = Math.abs(b.vv) * 0.8;
            playPoolRailBounce(Math.abs(b.vv) / MAX_SHOT_SPEED);
          } else if (b.v > TABLE_H - BALL_R && !nearCornerU && !nearSidePocketU) {
            b.v = TABLE_H - BALL_R;
            b.vv = -Math.abs(b.vv) * 0.8;
            playPoolRailBounce(Math.abs(b.vv) / MAX_SHOT_SPEED);
          }

          // Safety clamp if ball hits deep jaw
          b.u = Math.max(0.5, Math.min(TABLE_W - 0.5, b.u));
          b.v = Math.max(0.5, Math.min(TABLE_H - 0.5, b.v));
        }

        // Elastic ball-to-ball collisions
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          if (a.potted) continue;
          for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j];
            if (b.potted) continue;
            const dx = b.u - a.u;
            const dy = b.v - a.v;
            const distSq = dx * dx + dy * dy;
            const minDist = BALL_R * 2;
            if (distSq < minDist * minDist && distSq > 0.00001) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;

              // Separate overlapping balls cleanly
              const overlap = (minDist - dist) * 0.51;
              a.u -= nx * overlap;
              a.v -= ny * overlap;
              b.u += nx * overlap;
              b.v += ny * overlap;

              const rvx = b.vu - a.vu;
              const rvy = b.vv - a.vv;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const restitution = 0.94;
                const impulse = (-(1 + restitution) * velAlongNormal) * 0.5;
                a.vu -= impulse * nx;
                a.vv -= impulse * ny;
                b.vu += impulse * nx;
                b.vv += impulse * ny;
                playPoolBallClack(Math.min(1, Math.abs(velAlongNormal) / 4.2));
              }
            }
          }
        }
      }

      // Rolling felt friction + settle detection
      let anyMoving = false;
      for (const b of balls) {
        if (b.potted) continue;
        b.vu *= 0.985;
        b.vv *= 0.985;
        const spd = Math.hypot(b.vu, b.vv);
        if (spd < 0.052) {
          b.vu = 0;
          b.vv = 0;
        } else {
          anyMoving = true;
        }
      }

      if (!anyMoving) {
        const wasShooterMe = turnRef.current === mySide;
        resolveShotEnd();
        if (wasShooterMe) {
          broadcastSettledState();
        }
      }
    };

    const frame = () => {
      tickPhysics();
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderPoolScene(ctx, ballsRef.current, {
            phase: phaseRef.current,
            canAim: phaseRef.current === 'AIMING' && turnRef.current === mySide,
            aimAngle: aimAngleRef.current,
            power: powerRef.current,
            pullBackPx: pullBackPxRef.current,
            hoverCuePos: hoverCueRef.current,
            aiPreviewing: aiPreviewRef.current,
          });
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [broadcastSettledState, mySide, resolveShotEnd]);

  // Convert DOM pointer event to 320x216 pixel canvas coords
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W;
    const sy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H;
    return { sx, sy };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getCanvasCoords(e);
    const world = unprojectToWorld(sx, sy);

    if (phaseRef.current === 'BALL_IN_HAND' && turnRef.current === mySide) {
      hoverCueRef.current = findFreeCueSpot(ballsRef.current, world.u, world.v);
      return;
    }

    if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) return;

    const cue = ballsRef.current.find((b) => b.id === 0);
    if (!cue || cue.potted) return;

    if (draggingRef.current.active) {
      // Pull-back drag along opposite aim direction charges cue stick power smoothly
      const dragDx = sx - draggingRef.current.startX;
      const dragDy = sy - draggingRef.current.startY;
      const backScreenX = -Math.cos(aimAngleRef.current);
      const backScreenY = -Math.sin(aimAngleRef.current);
      const pull = Math.max(0, Math.min(72, dragDx * backScreenX + dragDy * backScreenY));
      pullBackPxRef.current = pull;
      const nextPower = Math.max(0.18, Math.min(1, 0.18 + (pull / 72) * 0.82));
      powerRef.current = nextPower;
      setPowerUi(Math.round(nextPower * 100));
      return;
    }

    // Live cursor aiming toward pointer world position
    const du = world.u - cue.u;
    const dv = world.v - cue.v;
    if (Math.hypot(du, dv) > 1.5) {
      aimAngleRef.current = Math.atan2(dv, du);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getCanvasCoords(e);
    const world = unprojectToWorld(sx, sy);

    if (phaseRef.current === 'BALL_IN_HAND' && turnRef.current === mySide) {
      const spot = findFreeCueSpot(ballsRef.current, world.u, world.v);
      const cue = ballsRef.current.find((b) => b.id === 0);
      if (cue) {
        cue.u = spot.u;
        cue.v = spot.v;
        cue.potted = false;
      }
      hoverCueRef.current = null;
      phaseRef.current = 'AIMING';
      setPhase('AIMING');
      playSelectBlip(720);
      flashBanner('CUE BALL PLACED — AIM!', 'player');
      return;
    }

    if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) return;

    const cue = ballsRef.current.find((b) => b.id === 0);
    if (cue && !cue.potted) {
      const du = world.u - cue.u;
      const dv = world.v - cue.v;
      if (Math.hypot(du, dv) > 1.5) {
        aimAngleRef.current = Math.atan2(dv, du);
      }
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { active: true, startX: sx, startY: sy };
    pullBackPxRef.current = 0;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current.active) return;
    draggingRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }

    if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) {
      pullBackPxRef.current = 0;
      return;
    }

    // If user pulled back meaningfully (>= 10px), fire immediately; otherwise keep aim locked for fine adjustment or STRIKE button
    if (pullBackPxRef.current >= 10) {
      executeShot(aimAngleRef.current, powerRef.current, true);
    } else {
      pullBackPxRef.current = 0;
    }
  };

  const handleStrikeButton = () => {
    if (!canPlayerAim) return;
    executeShot(aimAngleRef.current, powerRef.current, true);
  };

  const handleNudgeAim = (deltaRad: number) => {
    if (!canPlayerAim) return;
    aimAngleRef.current += deltaRad;
    playSelectBlip(540);
  };

  const handlePlayAgain = () => {
    if (isLiveMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'pool_rematch',
        payload: {},
      });
    }
    resetTable();
  };

  const myGroup = groups[mySide];
  const oppGroup = groups[oppSide];

  const renderGroupRack = (group: BallGroup | null) => {
    const ids =
      group === 'solids'
        ? [1, 2, 3, 4, 5, 6, 7]
        : group === 'stripes'
          ? [9, 10, 11, 12, 13, 14, 15]
          : [];
    if (ids.length === 0) {
      return <span className="font-mono text-[8.5px] text-slate-500">OPEN TABLE</span>;
    }
    return (
      <div className="flex items-center justify-center gap-0.5 mt-1">
        {ids.map((id) => {
          const isPotted = pottedIds.includes(id);
          const pal = BALL_PALETTE[id];
          return (
            <span
              key={id}
              title={`Ball ${id}${isPotted ? ' (Potted)' : ''}`}
              className={`w-2.5 h-2.5 inline-block border ${
                isPotted ? 'opacity-20 border-slate-600' : 'border-white/40'
              }`}
              style={{
                background: pal.stripe
                  ? `linear-gradient(180deg, #F8FAFC 25%, ${pal.main} 25%, ${pal.main} 75%, #F8FAFC 75%)`
                  : pal.main,
              }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative space-y-2.5 select-none">
      {/* Animated Turn / Foul Pop-Up Banner */}
      {turnBanner && winner === null && (
        <div className="pointer-events-none absolute inset-x-3 top-14 z-20 flex justify-center">
          <div
            className={`animate-pixel-banner px-3 py-1.5 border-2 font-pixel text-[8px] shadow-xl ${
              turnBanner.tone === 'warn'
                ? 'bg-[#221012]/95 border-red-500 text-red-300'
                : turnBanner.tone === 'player'
                  ? 'bg-[#121622]/95 border-[#FF6B00] text-[#FF8C3A]'
                  : 'bg-[#0B1722]/95 border-cyan-400 text-cyan-300'
            }`}
          >
            {turnBanner.text}
          </div>
        </div>
      )}

      {/* Scoreboard & Solids/Stripes Rack HUD */}
      <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#090F1B] border-2 border-emerald-500/40 text-center">
        <div
          className={`p-1.5 bg-[#121928] border ${
            turn === mySide && winner === null
              ? 'border-[#FF6B00]'
              : 'border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-1 px-0.5">
            <span className="font-pixel text-[6.5px] text-[#FF8C3A] truncate">
              YOU {myGroup ? `(${myGroup.toUpperCase()})` : ''}
            </span>
            <span className="font-pixel text-[9px] text-white tabular-nums">
              {sessionScore.me}
            </span>
          </div>
          {renderGroupRack(myGroup)}
        </div>

        <div
          className={`p-1.5 bg-[#121928] border ${
            turn === oppSide && winner === null
              ? 'border-cyan-400'
              : 'border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-1 px-0.5">
            <span className="font-pixel text-[6.5px] text-cyan-300 truncate">
              {mode === 'friend' && friend ? friend.display_name : 'ISAC AI'}{' '}
              {oppGroup ? `(${oppGroup.toUpperCase()})` : ''}
            </span>
            <span className="font-pixel text-[9px] text-white tabular-nums">
              {sessionScore.opp}
            </span>
          </div>
          {renderGroupRack(oppGroup)}
        </div>
      </div>

      {/* Turn Status Line */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-[#0E1422] border border-white/10 text-[9.5px]">
        <span className="font-pixel text-[7.5px] text-slate-100">
          {winner !== null
            ? winner === mySide
              ? 'VICTORY!'
              : 'DEFEAT!'
            : phase === 'BALL_IN_HAND' && isMyTurn
              ? 'CLICK FELT TO PLACE CUE BALL'
              : phase === 'MOVING'
                ? 'BALLS IN MOTION...'
                : isMyTurn
                  ? 'AIM & PULL BACK (OR CLICK STRIKE)'
                  : `WAITING FOR ${
                      mode === 'friend' && friend ? friend.display_name.toUpperCase() : 'AI'
                    }...`}
        </span>
        <span className="font-mono text-[9px] text-emerald-300 shrink-0">
          {isLiveMultiplayer ? 'Live 2P' : '8-Ball AI'}
        </span>
      </div>

      {/* ===== 3D PERSPECTIVE PIXEL-ART POOL TABLE CANVAS ===== */}
      <div className="relative w-full bg-[#060910] border-2 border-emerald-500/45 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full h-auto block pixel-art touch-none ${
            canPlayerAim || (phase === 'BALL_IN_HAND' && isMyTurn)
              ? 'cursor-crosshair'
              : 'cursor-default'
          }`}
        />
      </div>

      {/* ===== CUE POWER METER & PRECISION AIM CONTROLS ===== */}
      <div className="p-2 bg-[#0B111E] border border-white/12 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-pixel text-[7px] text-amber-300">
            POWER {powerUi}%
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canPlayerAim}
              onClick={() => handleNudgeAim(-0.025)}
              title="Fine aim counter-clockwise"
              className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 font-pixel text-[7px] text-white"
            >
              ◀ AIM
            </button>
            <button
              type="button"
              disabled={!canPlayerAim}
              onClick={() => handleNudgeAim(0.025)}
              title="Fine aim clockwise"
              className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 font-pixel text-[7px] text-white"
            >
              AIM ▶
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="range"
            min={20}
            max={100}
            step={2}
            disabled={!canPlayerAim}
            value={powerUi}
            onChange={(e) => {
              const val = Number(e.target.value);
              setPowerUi(val);
              powerRef.current = val / 100;
            }}
            aria-label="Cue shot power"
            className="flex-1 h-2 accent-[#FF6B00] cursor-pointer disabled:opacity-40"
          />
          <button
            type="button"
            disabled={!canPlayerAim}
            onClick={handleStrikeButton}
            className="pixel-btn px-3 py-1.5 bg-[#FF6B00] hover:bg-[#ff7f24] disabled:bg-slate-700 disabled:text-slate-400 text-[#0A0E17] font-pixel text-[8px] whitespace-nowrap"
          >
            STRIKE!
          </button>
        </div>

        <div className="text-[9px] text-slate-400 font-mono leading-tight">
          Tip: Move mouse over the felt to aim, drag back &amp; release to shoot — or set power and hit STRIKE!
        </div>
      </div>

      {/* ===== 8-BIT WINNER / LOSER MODAL POP-UP ===== */}
      {winner !== null && (
        <div className="absolute inset-0 z-30 bg-[#050810]/85 flex items-center justify-center p-4">
          <div
            className={`animate-pixel-banner w-full max-w-[285px] p-4 bg-[#0D1321] border-2 text-center space-y-3 ${
              winner === mySide ? 'border-[#FF6B00] pixel-frame' : 'border-red-500'
            }`}
          >
            <div className="flex justify-center">
              {winner === mySide ? <PixelTrophySprite /> : <PixelDefeatSprite />}
            </div>

            <div className="space-y-1">
              <div
                className={`font-pixel text-sm ${
                  winner === mySide ? 'text-[#FF8C3A]' : 'text-red-400'
                }`}
              >
                {winner === mySide ? 'YOU WIN!' : 'YOU LOSE!'}
              </div>
              <div className="font-pixel text-[7.5px] text-amber-200">
                {winReason}
              </div>
              <div className="font-pixel text-[8px] text-emerald-400">
                {mode === 'friend'
                  ? winner === mySide
                    ? '+1 W RECORDED'
                    : '+1 L RECORDED'
                  : winner === mySide
                    ? 'TABLE CLEARED VS AI'
                    : 'OUTPLAYED BY AI'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="pixel-btn py-2 px-2 bg-[#FF6B00] hover:bg-[#ff7f24] text-[#0A0E17] font-pixel text-[8px] whitespace-nowrap"
              >
                PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={onExit}
                className="pixel-btn py-2 px-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-pixel text-[8px] whitespace-nowrap"
              >
                ARCADE MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
