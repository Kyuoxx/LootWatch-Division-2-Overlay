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
import {
  ARCADE_ACK_RETRY_MS,
  POOL_FRAME_THROTTLE_MS,
  POOL_SHOT_WATCHDOG_MS,
  createReliableTurnSender,
  getArcadeRoomChannelName,
  shouldApplyIncomingTurn,
  type AckTurnPayload,
  type PoolFrameBall,
  type PoolShotFramePayload,
  type ReliableTurnSender,
  type ResyncRequestPayload,
  type StateSyncPayload,
} from '../lib/arcadeSync';
import type { AgentProfile, ArcadeGameType, FriendRecord } from '../types/lootwatch';

// =========================================================================
// TOP-DOWN 2:1 REGULATION 8-BALL POOL CONSTANTS & ORTHOGRAPHIC CAMERA
// =========================================================================

const CANVAS_W = 480;
const CANVAS_H = 264;

// World felt space: u in [0, 200] (length), v in [0, 100] (width) — exact 2:1 regulation ratio
const TABLE_W = 200;
const TABLE_H = 100;
const BALL_R = 3.85;
const MAX_SHOT_SPEED = 6.9;

// Pure 90° overhead table layout (exact 2:1 scale: 1 world unit = 2 canvas px)
const FELT_SCALE = 2;
const FELT_W = TABLE_W * FELT_SCALE; // 400
const FELT_H = TABLE_H * FELT_SCALE; // 200
const FELT_X = (CANVAS_W - FELT_W) / 2; // 40
const FELT_Y = (CANVAS_H - FELT_H) / 2; // 32
const MAX_PULL_PX = 120;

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
  0: { main: '#F8FAFC', dark: '#CBD5E1', light: '#FFFFFF', stripe: false },
  1: { main: '#FACC15', dark: '#B45309', light: '#FEF08A', stripe: false },
  2: { main: '#2563EB', dark: '#1E3A8A', light: '#60A5FA', stripe: false },
  3: { main: '#EF4444', dark: '#991B1B', light: '#FCA5A5', stripe: false },
  4: { main: '#9333EA', dark: '#581C87', light: '#D8B4FE', stripe: false },
  5: { main: '#FF6B00', dark: '#9A3412', light: '#FDBA74', stripe: false },
  6: { main: '#16A34A', dark: '#14532D', light: '#86EFAC', stripe: false },
  7: { main: '#B91C1C', dark: '#450A0A', light: '#F87171', stripe: false },
  8: { main: '#111827', dark: '#020617', light: '#475569', stripe: false },
  9: { main: '#FACC15', dark: '#B45309', light: '#FEF08A', stripe: true },
  10: { main: '#2563EB', dark: '#1E3A8A', light: '#60A5FA', stripe: true },
  11: { main: '#EF4444', dark: '#991B1B', light: '#FCA5A5', stripe: true },
  12: { main: '#9333EA', dark: '#581C87', light: '#D8B4FE', stripe: true },
  13: { main: '#FF6B00', dark: '#9A3412', light: '#FDBA74', stripe: true },
  14: { main: '#16A34A', dark: '#14532D', light: '#86EFAC', stripe: true },
  15: { main: '#B91C1C', dark: '#450A0A', light: '#F87171', stripe: true },
};

function projectToScreen(u: number, v: number): { x: number; y: number; scale: number } {
  return {
    x: FELT_X + u * FELT_SCALE,
    y: FELT_Y + v * FELT_SCALE,
    scale: 1,
  };
}

function unprojectToWorld(sx: number, sy: number): { u: number; v: number } {
  return {
    u: (sx - FELT_X) / FELT_SCALE,
    v: (sy - FELT_Y) / FELT_SCALE,
  };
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
// SMOOTH TOP-DOWN 2:1 TABLE & ANTI-ALIASED ROUND BALL RENDERER
// =========================================================================

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.72, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.72, y);
  ctx.closePath();
  ctx.fill();
}

function drawRoundBall(
  ctx: CanvasRenderingContext2D,
  ball: PoolBall,
  ghost = false
) {
  const proj = projectToScreen(ball.u, ball.v);
  const cx = proj.x;
  const cy = proj.y;
  const r = BALL_R * FELT_SCALE; // 7.7px — truly round overhead circle
  const pal = BALL_PALETTE[ball.id] ?? BALL_PALETTE[0];

  ctx.save();
  if (ghost) ctx.globalAlpha = 0.55;

  // Soft circular contact drop shadow
  ctx.fillStyle = 'rgba(2, 16, 9, 0.48)';
  ctx.beginPath();
  ctx.arc(cx + 1.8, cy + 2.4, r * 0.98, 0, Math.PI * 2);
  ctx.fill();

  // Clip all shading, stripes & highlight to a crisp anti-aliased circle
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();

  if (pal.stripe) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    const bandH = r * 1.05;
    ctx.fillStyle = pal.main;
    ctx.fillRect(cx - r, cy - bandH / 2, r * 2, bandH);
  } else {
    ctx.fillStyle = pal.main;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Smooth spherical overhead lighting gradient (stays perfectly round)
  const shade = ctx.createRadialGradient(
    cx - r * 0.32,
    cy - r * 0.34,
    r * 0.1,
    cx,
    cy,
    r * 1.06
  );
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  shade.addColorStop(0.55, 'rgba(255, 255, 255, 0.0)');
  shade.addColorStop(0.84, 'rgba(0, 0, 0, 0.18)');
  shade.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Number medallion & crisp legible digit on all object balls (1–15)
  if (ball.id > 0) {
    const badgeR = ball.id === 8 ? r * 0.52 : r * 0.48;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090D16';
    ctx.font = `700 ${ball.id >= 10 ? 5.6 : 6.4}px ui-monospace, SFMono-Regular, Menlo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(ball.id), cx, cy + 0.4);
  }

  // Glossy top-left specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.34, cy - r * 0.38, r * 0.28, r * 0.17, -0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Crisp hairline rim stroke
  ctx.strokeStyle = ball.id === 8 ? 'rgba(226, 232, 240, 0.35)' : 'rgba(0, 0, 0, 0.32)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 0.25, 0, Math.PI * 2);
  ctx.stroke();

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
    isDragging: boolean;
    hoverCuePos: { u: number; v: number } | null;
    aiPreviewing: boolean;
  }
) {
  ctx.imageSmoothingEnabled = true;

  // 1. Dark tactical slate backdrop
  ctx.fillStyle = '#070B14';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < CANVAS_W; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, CANVAS_H);
    ctx.stroke();
  }
  for (let gy = 0; gy < CANVAS_H; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(CANVAS_W, gy);
    ctx.stroke();
  }

  // 2. Outer beveled mahogany wooden rails (strictly symmetric around 2:1 felt)
  const railPad = 21;
  const frameX = FELT_X - railPad;
  const frameY = FELT_Y - railPad;
  const frameW = FELT_W + railPad * 2;
  const frameH = FELT_H + railPad * 2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  drawRoundRect(ctx, frameX + 2, frameY + 5, frameW, frameH, 16);
  ctx.fill();

  const railGrad = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
  railGrad.addColorStop(0, '#8B4519');
  railGrad.addColorStop(0.5, '#6B310F');
  railGrad.addColorStop(1, '#4B210A');
  ctx.fillStyle = railGrad;
  drawRoundRect(ctx, frameX, frameY, frameW, frameH, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 230, 138, 0.24)';
  ctx.lineWidth = 1.25;
  drawRoundRect(ctx, frameX + 1.5, frameY + 1.5, frameW - 3, frameH - 3, 13);
  ctx.stroke();

  // Brass corner brackets
  ctx.fillStyle = '#D97706';
  const cSize = 18;
  drawRoundRect(ctx, frameX + 1, frameY + 1, cSize, cSize, 9);
  ctx.fill();
  drawRoundRect(ctx, frameX + frameW - cSize - 1, frameY + 1, cSize, cSize, 9);
  ctx.fill();
  drawRoundRect(ctx, frameX + 1, frameY + frameH - cSize - 1, cSize, cSize, 9);
  ctx.fill();
  drawRoundRect(ctx, frameX + frameW - cSize - 1, frameY + frameH - cSize - 1, cSize, cSize, 9);
  ctx.fill();

  // Inner dark green rubber cushions
  const cushPad = 5.5;
  ctx.fillStyle = '#0B3E26';
  drawRoundRect(
    ctx,
    FELT_X - cushPad,
    FELT_Y - cushPad,
    FELT_W + cushPad * 2,
    FELT_H + cushPad * 2,
    6
  );
  ctx.fill();

  // 3. Pure 2:1 tournament emerald felt with overhead lighting sheen
  const feltGrad = ctx.createRadialGradient(
    FELT_X + FELT_W * 0.5,
    FELT_Y + FELT_H * 0.45,
    24,
    FELT_X + FELT_W * 0.5,
    FELT_Y + FELT_H * 0.5,
    FELT_W * 0.62
  );
  feltGrad.addColorStop(0, '#1D9A5F');
  feltGrad.addColorStop(0.58, '#147247');
  feltGrad.addColorStop(1, '#0E5233');
  ctx.fillStyle = feltGrad;
  ctx.fillRect(FELT_X, FELT_Y, FELT_W, FELT_H);

  ctx.strokeStyle = 'rgba(2, 20, 12, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(FELT_X + 1, FELT_Y + 1, FELT_W - 2, FELT_H - 2);

  // Regulation headstring line & spots
  const hs = projectToScreen(50, 0);
  ctx.strokeStyle = 'rgba(236, 253, 245, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(hs.x, FELT_Y + 3);
  ctx.lineTo(hs.x, FELT_Y + FELT_H - 3);
  ctx.stroke();

  const breakSpot = projectToScreen(50, 50);
  const footSpot = projectToScreen(144, 50);
  ctx.fillStyle = 'rgba(236, 253, 245, 0.4)';
  ctx.beginPath();
  ctx.arc(breakSpot.x, breakSpot.y, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(footSpot.x, footSpot.y, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Ivory diamond sights along all 4 rails
  ctx.fillStyle = '#FEF3C7';
  const railMidTop = frameY + (railPad - cushPad) / 2;
  const railMidBot = FELT_Y + FELT_H + cushPad + (railPad - cushPad) / 2;
  const railMidLeft = frameX + (railPad - cushPad) / 2;
  const railMidRight = FELT_X + FELT_W + cushPad + (railPad - cushPad) / 2;

  for (const frac of [0.125, 0.25, 0.375, 0.625, 0.75, 0.875]) {
    const x = FELT_X + FELT_W * frac;
    drawDiamond(ctx, x, railMidTop, 2.8);
    drawDiamond(ctx, x, railMidBot, 2.8);
  }
  for (const frac of [0.25, 0.5, 0.75]) {
    const y = FELT_Y + FELT_H * frac;
    drawDiamond(ctx, railMidLeft, y, 2.8);
    drawDiamond(ctx, railMidRight, y, 2.8);
  }

  // 4. Six crisp round recessed pockets (4 corner + 2 side)
  for (const p of POCKETS) {
    const sp = projectToScreen(p.u, p.v);
    const pr = p.r * 1.92;
    ctx.fillStyle = '#1E1109';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, pr + 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#030508';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Accurate overhead aiming trajectory + ghost ball contact + target & tangent lines
  const cue = balls.find((b) => b.id === 0);
  if ((opts.canAim || opts.aiPreviewing) && cue && !cue.potted) {
    const preview = computeAimPreview(balls, opts.aimAngle);
    const startP = projectToScreen(cue.u, cue.v);
    const hitP = projectToScreen(preview.hitU, preview.hitV);

    ctx.save();
    ctx.strokeStyle = opts.aiPreviewing
      ? 'rgba(34, 211, 238, 0.72)'
      : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(startP.x, startP.y);
    ctx.lineTo(hitP.x, hitP.y);
    ctx.stroke();

    if (preview.deflectU !== undefined && preview.deflectV !== undefined) {
      const hitObj = balls.find((b) => b.id === preview.targetBallId);
      if (hitObj) {
        const objP = projectToScreen(hitObj.u, hitObj.v);
        const defP = projectToScreen(preview.deflectU, preview.deflectV);
        ctx.strokeStyle = opts.aiPreviewing
          ? 'rgba(34, 211, 238, 0.6)'
          : 'rgba(255, 107, 0, 0.95)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(objP.x, objP.y);
        ctx.lineTo(defP.x, defP.y);
        ctx.stroke();

        // Cue ball 90° tangent guide line
        const tx = -(defP.y - objP.y);
        const ty = defP.x - objP.x;
        const tLen = Math.hypot(tx, ty) || 1;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(hitP.x, hitP.y);
        ctx.lineTo(hitP.x + (tx / tLen) * 24, hitP.y + (ty / tLen) * 24);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    const gr = BALL_R * FELT_SCALE;
    ctx.strokeStyle = opts.aiPreviewing ? '#22D3EE' : '#FDE047';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(hitP.x, hitP.y, gr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = opts.aiPreviewing
      ? 'rgba(34, 211, 238, 0.14)'
      : 'rgba(253, 224, 71, 0.14)';
    ctx.fill();
    ctx.restore();
  }

  // 6. Draw all 16 smooth round balls
  for (const b of balls) {
    if (!b.potted) drawRoundBall(ctx, b, false);
  }

  // Ball-in-hand placement preview ghost
  if (opts.phase === 'BALL_IN_HAND' && opts.hoverCuePos) {
    drawRoundBall(
      ctx,
      { id: 0, u: opts.hoverCuePos.u, v: opts.hoverCuePos.v, vu: 0, vv: 0, potted: false },
      true
    );
  }

  // 7. Overhead wooden cue stick drawing straight back behind cue ball
  if ((opts.canAim || opts.aiPreviewing) && cue && !cue.potted) {
    const drawOffsetPx = 11 + opts.pullBackPx * 0.45 + (opts.isDragging ? 0 : opts.power * 18);
    const stickLenPx = 128;
    const backDx = -Math.cos(opts.aimAngle);
    const backDy = -Math.sin(opts.aimAngle);
    const cueP = projectToScreen(cue.u, cue.v);

    const tipX = cueP.x + backDx * drawOffsetPx;
    const tipY = cueP.y + backDy * drawOffsetPx;
    const ferruleX = cueP.x + backDx * (drawOffsetPx + 5);
    const ferruleY = cueP.y + backDy * (drawOffsetPx + 5);
    const midX = cueP.x + backDx * (drawOffsetPx + stickLenPx * 0.46);
    const midY = cueP.y + backDy * (drawOffsetPx + stickLenPx * 0.46);
    const buttX = cueP.x + backDx * (drawOffsetPx + stickLenPx);
    const buttY = cueP.y + backDy * (drawOffsetPx + stickLenPx);

    ctx.save();
    ctx.lineCap = 'round';

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(tipX + 1.5, tipY + 2.5);
    ctx.lineTo(buttX + 1.5, buttY + 2.5);
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(ferruleX, ferruleY);
    ctx.stroke();

    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ferruleX, ferruleY);
    ctx.lineTo(midX, midY);
    ctx.stroke();

    ctx.strokeStyle = opts.aiPreviewing ? '#0891B2' : '#7C2D12';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(buttX, buttY);
    ctx.stroke();

    const bandX = cueP.x + backDx * (drawOffsetPx + stickLenPx * 0.56);
    const bandY = cueP.y + backDy * (drawOffsetPx + stickLenPx * 0.56);
    ctx.strokeStyle = opts.aiPreviewing ? '#22D3EE' : '#FF6B00';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(bandX, bandY);
    ctx.stroke();

    // Floating pull-back power & distance badge while dragging
    if (opts.isDragging && opts.pullBackPx >= 2) {
      const pct = Math.round(opts.power * 100);
      const barW = 64;
      const barH = 6;
      const bx = Math.max(8, Math.min(CANVAS_W - barW - 8, cueP.x - barW / 2));
      const by = cueP.y > CANVAS_H * 0.5 ? cueP.y - 30 : cueP.y + 18;
      ctx.fillStyle = 'rgba(7, 11, 20, 0.9)';
      drawRoundRect(ctx, bx - 4, by - 12, barW + 8, 22, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 107, 0, 0.68)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 7px ui-monospace, SFMono-Regular, Menlo, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${pct}% · ${Math.round(opts.pullBackPx)}px`, bx + barW / 2, by - 5.5);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(bx, by + 1, barW, barH);
      ctx.fillStyle = pct >= 85 ? '#EF4444' : pct >= 55 ? '#FF6B00' : '#10B981';
      ctx.fillRect(bx, by + 1, (barW * pct) / 100, barH);
    }

    ctx.restore();
  }
}

// =========================================================================
// MAIN 3D PIXEL-ART 8-BALL POOL COMPONENT
// =========================================================================

interface PoolSyncState {
  balls: PoolFrameBall[];
  turnSide: PlayerSide;
  phase: TablePhase;
  groups: { P1: BallGroup | null; P2: BallGroup | null };
  pottedIds: number[];
  winner: PlayerSide | null;
  winReason: string;
  scratched?: boolean;
  assignedNow?: boolean;
}

interface ShotEndSnapshot {
  nextPhase: TablePhase;
  nextTurn: PlayerSide;
  nextGroups: { P1: BallGroup | null; P2: BallGroup | null };
  nextPottedIds: number[];
  nextWinner: PlayerSide | null;
  nextWinReason: string;
  scratched: boolean;
  assignedNow: boolean;
}

export interface ArcadePoolGameProps {
  mode: 'ai' | 'friend';
  friend: FriendRecord | null;
  roomId: string | null;
  isHost: boolean;
  profile: AgentProfile;
  isLoggedIn: boolean;
  resyncNonce?: number;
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
  resyncNonce = 0,
  onMatchComplete,
  onExit,
}: ArcadePoolGameProps) {
  const mySide: PlayerSide = mode === 'ai' ? 'P1' : isHost ? 'P1' : 'P2';
  const oppSide: PlayerSide = mySide === 'P1' ? 'P2' : 'P1';
  const opponentId = friend?.friend_user_id ?? '';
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
  const winnerRef = useRef<PlayerSide | null>(null);
  const winReasonRef = useRef<string>('');
  const reportedRef = useRef<boolean>(false);
  const aiTimerRef = useRef<number | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);
  const turnNumberRef = useRef<number>(1);
  const lastAppliedTurnRef = useRef<number>(isHost ? 1 : 0);
  const shotStartedAtRef = useRef<number>(0);
  const lastFrameSentAtRef = useRef<number>(0);
  const frameSeqRef = useRef<number>(0);
  const lastRemoteFrameSeqRef = useRef<number>(0);
  const lastRemoteFrameTurnRef = useRef<number>(0);
  const turnSenderRef = useRef<ReliableTurnSender<PoolSyncState> | null>(null);

  const sideToUserId = useCallback(
    (side: PlayerSide): string => (side === mySide ? profile.id : opponentId),
    [mySide, opponentId, profile.id]
  );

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

  const serializeBalls = useCallback((): PoolFrameBall[] => {
    return ballsRef.current.map((b) => ({
      id: b.id,
      u: Math.round(b.u * 100) / 100,
      v: Math.round(b.v * 100) / 100,
      potted: b.potted,
    }));
  }, []);

  const broadcastShotFrame = useCallback(
    (shotStarted: boolean, power?: number) => {
      if (!isLiveMultiplayer || !roomId || !channelRef.current) return;
      frameSeqRef.current += 1;
      const frame: PoolShotFramePayload = {
        matchId: roomId,
        turnNumber: turnNumberRef.current,
        senderId: profile.id,
        seq: frameSeqRef.current,
        balls: serializeBalls(),
        shotStarted,
        power,
      };
      void channelRef.current.send({
        type: 'broadcast',
        event: 'SHOT_FRAME',
        payload: frame,
      });
    },
    [isLiveMultiplayer, profile.id, roomId, serializeBalls]
  );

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
      shotStartedAtRef.current = performance.now();
      lastFrameSentAtRef.current = shotStartedAtRef.current;
      frameSeqRef.current = 0;
      phaseRef.current = 'MOVING';
      aiPreviewRef.current = false;
      pullBackPxRef.current = 0;
      setPhase('MOVING');
      playPoolCueStrike(clampedPower);

      if (broadcast && isLiveMultiplayer) {
        // Single-authority shooter notifies spectator immediately via SHOT_FRAME
        broadcastShotFrame(true, clampedPower);
      }
    },
    [broadcastShotFrame, isLiveMultiplayer]
  );

  const sendAuthoritativeState = useCallback(
    (state: PoolSyncState) => {
      if (!isLiveMultiplayer || !roomId) return;
      const nextTurnNumber = turnNumberRef.current + 1;
      turnNumberRef.current = nextTurnNumber;
      lastAppliedTurnRef.current = nextTurnNumber;
      const nextActivePlayerId = state.winner ? '' : sideToUserId(state.turnSide);
      turnSenderRef.current?.send({
        matchId: roomId,
        turnNumber: nextTurnNumber,
        nextActivePlayerId,
        senderId: profile.id,
        fullState: state,
      });
    },
    [isLiveMultiplayer, profile.id, roomId, sideToUserId]
  );

  const buildInitialSyncState = useCallback((): PoolSyncState => {
    return {
      balls: serializeBalls(),
      turnSide: 'P1',
      phase: 'AIMING',
      groups: { P1: null, P2: null },
      pottedIds: [],
      winner: null,
      winReason: '',
    };
  }, [serializeBalls]);

  const resetTable = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    turnSenderRef.current?.cancel();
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
    winnerRef.current = null;
    winReasonRef.current = '';
    reportedRef.current = false;
    shotStartedAtRef.current = 0;
    lastFrameSentAtRef.current = 0;
    frameSeqRef.current = 0;
    lastRemoteFrameSeqRef.current = 0;
    lastRemoteFrameTurnRef.current = 0;
    turnNumberRef.current = 1;
    lastAppliedTurnRef.current = isHost ? 1 : 0;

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

    if (isLiveMultiplayer && isHost && roomId) {
      turnSenderRef.current?.send({
        matchId: roomId,
        turnNumber: 1,
        nextActivePlayerId: sideToUserId('P1'),
        senderId: profile.id,
        fullState: buildInitialSyncState(),
      });
    }
  }, [buildInitialSyncState, flashBanner, isHost, isLiveMultiplayer, mySide, profile.id, roomId, sideToUserId]);

  // Evaluate 8-ball turn rules once all balls stop rolling (or 12s watchdog fires)
  const resolveShotEnd = useCallback((): ShotEndSnapshot => {
    const balls = ballsRef.current;
    const pottedThisShot = [...shotPottedRef.current];
    const shooter = turnRef.current;
    const other: PlayerSide = shooter === 'P1' ? 'P2' : 'P1';

    const scratched = pottedThisShot.includes(0);
    const eightPotted = pottedThisShot.includes(8);
    const objectPotted = pottedThisShot.filter((id) => id !== 0 && id !== 8);

    // Snap exact ball coordinates & zero any residual velocity
    for (const b of balls) {
      b.u = Math.round(b.u * 100) / 100;
      b.v = Math.round(b.v * 100) / 100;
      b.vu = 0;
      b.vv = 0;
    }
    shotStartedAtRef.current = 0;

    const nextPottedIds = balls.filter((b) => b.potted && b.id !== 0).map((b) => b.id);
    setPottedIds(nextPottedIds);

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
      winnerRef.current = matchWinner;
      winReasonRef.current = reason;
      setPhase('GAME_OVER');
      setWinner(matchWinner);
      setWinReason(reason);
      return {
        nextPhase: 'GAME_OVER',
        nextTurn: shooter,
        nextGroups: curGroups,
        nextPottedIds,
        nextWinner: matchWinner,
        nextWinReason: reason,
        scratched,
        assignedNow: false,
      };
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
        cue.u = Math.round(spot.u * 100) / 100;
        cue.v = Math.round(spot.v * 100) / 100;
        cue.vu = 0;
        cue.vv = 0;
        cue.potted = false;
      }
      turnRef.current = other;
      setTurn(other);

      // In authoritative sync, BALL_IN_HAND belongs to the incoming player
      const nextPhase: TablePhase = 'BALL_IN_HAND';
      if (other === mySide) {
        phaseRef.current = 'BALL_IN_HAND';
        setPhase('BALL_IN_HAND');
        flashBanner('SCRATCH! PLACE CUE BALL', 'warn');
      } else {
        phaseRef.current = 'AIMING';
        setPhase('AIMING');
        flashBanner('SCRATCH — OPPONENT TURN', 'enemy');
      }
      return {
        nextPhase,
        nextTurn: other,
        nextGroups: curGroups,
        nextPottedIds,
        nextWinner: null,
        nextWinReason: '',
        scratched: true,
        assignedNow,
      };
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
      return {
        nextPhase: 'AIMING',
        nextTurn: shooter,
        nextGroups: curGroups,
        nextPottedIds,
        nextWinner: null,
        nextWinReason: '',
        scratched: false,
        assignedNow,
      };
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
    return {
      nextPhase: 'AIMING',
      nextTurn: other,
      nextGroups: curGroups,
      nextPottedIds,
      nextWinner: null,
      nextWinReason: '',
      scratched: false,
      assignedNow: false,
    };
  }, [flashBanner, mySide]);

  // Live 2P Supabase Realtime Broadcast channel (`arcade-room:<matchId>`)
  useEffect(() => {
    if (!isLiveMultiplayer || !supabase || !roomId) return;
    const client = supabase;
    const ch = client.channel(getArcadeRoomChannelName(roomId), {
      config: { broadcast: { self: false } },
    });

    const sendStateSync = (payload: StateSyncPayload<PoolSyncState>) => {
      void ch.send({
        type: 'broadcast',
        event: 'STATE_SYNC',
        payload,
      });
    };

    const sendAck = (turnNumber: number) => {
      const ack: AckTurnPayload = {
        matchId: roomId,
        turnNumber,
        senderId: profile.id,
      };
      void ch.send({
        type: 'broadcast',
        event: 'ACK_TURN',
        payload: ack,
      });
    };

    turnSenderRef.current = createReliableTurnSender<PoolSyncState>(
      sendStateSync,
      ARCADE_ACK_RETRY_MS
    );

    ch.on('broadcast', { event: 'SHOT_FRAME' }, ({ payload }) => {
      const p = payload as PoolShotFramePayload | undefined;
      if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
      if (!Array.isArray(p.balls)) return;

      // Ignore stale frames from an already-settled turn or older sequence
      if (p.turnNumber < turnNumberRef.current) return;
      if (
        p.turnNumber === lastRemoteFrameTurnRef.current &&
        p.seq <= lastRemoteFrameSeqRef.current
      ) {
        return;
      }
      lastRemoteFrameTurnRef.current = p.turnNumber;
      lastRemoteFrameSeqRef.current = p.seq;

      if (p.shotStarted) {
        playPoolCueStrike(Math.max(0.18, Math.min(1, p.power ?? 0.7)));
      }

      // Passive spectator renders shooter's exact ball frames without local physics
      for (const remote of p.balls) {
        const local = ballsRef.current.find((b) => b.id === remote.id);
        if (!local) continue;
        if (!local.potted && remote.potted && remote.id !== 0) {
          playPoolPocketDrop();
        }
        local.u = remote.u;
        local.v = remote.v;
        local.vu = 0;
        local.vv = 0;
        local.potted = remote.potted;
      }
      setPottedIds(ballsRef.current.filter((b) => b.potted && b.id !== 0).map((b) => b.id));
      if (phaseRef.current !== 'MOVING' && phaseRef.current !== 'GAME_OVER') {
        phaseRef.current = 'MOVING';
        setPhase('MOVING');
      }
    })
      .on('broadcast', { event: 'STATE_SYNC' }, ({ payload }) => {
        const p = payload as StateSyncPayload<PoolSyncState> | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;

        if (Number.isFinite(p.turnNumber) && p.turnNumber >= 1) {
          sendAck(p.turnNumber);
        }
        if (!shouldApplyIncomingTurn(p.turnNumber, lastAppliedTurnRef.current)) {
          return;
        }

        const state = p.fullState;
        if (!state || !Array.isArray(state.balls)) return;

        turnSenderRef.current?.ack(p.turnNumber);
        turnSenderRef.current?.rememberState(p);

        lastAppliedTurnRef.current = p.turnNumber;
        turnNumberRef.current = p.turnNumber;
        lastRemoteFrameSeqRef.current = 0;
        lastRemoteFrameTurnRef.current = p.turnNumber;
        shotStartedAtRef.current = 0;

        for (const remote of state.balls) {
          const local = ballsRef.current.find((b) => b.id === remote.id);
          if (!local) continue;
          local.u = remote.u;
          local.v = remote.v;
          local.vu = 0;
          local.vv = 0;
          local.potted = remote.potted;
        }

        groupsRef.current = state.groups;
        setGroups(state.groups);
        setPottedIds(state.pottedIds);
        turnRef.current = state.turnSide;
        setTurn(state.turnSide);

        if (state.phase === 'GAME_OVER' && state.winner) {
          phaseRef.current = 'GAME_OVER';
          winnerRef.current = state.winner;
          winReasonRef.current = state.winReason;
          setPhase('GAME_OVER');
          setWinner(state.winner);
          setWinReason(state.winReason);
          return;
        }

        const isNowMyTurn = state.turnSide === mySide;
        const effectivePhase: TablePhase =
          state.phase === 'BALL_IN_HAND' && !isNowMyTurn ? 'AIMING' : state.phase;
        phaseRef.current = effectivePhase;
        setPhase(effectivePhase);

        if (state.scratched) {
          playPoolScratch();
          flashBanner(
            isNowMyTurn ? 'SCRATCH! PLACE CUE BALL' : 'SCRATCH — OPPONENT TURN',
            isNowMyTurn ? 'warn' : 'enemy'
          );
        } else if (state.assignedNow && state.groups[mySide]) {
          flashBanner(`YOU ARE ${state.groups[mySide]!.toUpperCase()}!`, 'player');
        } else if (state.phase === 'BALL_IN_HAND' && isNowMyTurn) {
          flashBanner('SCRATCH! PLACE CUE BALL', 'warn');
        } else {
          flashBanner(
            isNowMyTurn ? 'YOUR TURN' : "OPPONENT'S TURN",
            isNowMyTurn ? 'player' : 'enemy'
          );
        }
      })
      .on('broadcast', { event: 'ACK_TURN' }, ({ payload }) => {
        const p = payload as AckTurnPayload | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
        turnSenderRef.current?.ack(p.turnNumber);
      })
      .on('broadcast', { event: 'RESYNC_REQUEST' }, ({ payload }) => {
        const p = payload as ResyncRequestPayload | undefined;
        if (!p || p.matchId !== roomId || p.senderId === profile.id) return;
        turnSenderRef.current?.resendCurrent();
      })
      .on('broadcast', { event: 'pool_rematch' }, () => {
        resetTable();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED' && isHost) {
          turnSenderRef.current?.rememberState({
            matchId: roomId,
            turnNumber: 1,
            nextActivePlayerId: sideToUserId('P1'),
            senderId: profile.id,
            fullState: buildInitialSyncState(),
          });
        }
      });

    channelRef.current = ch;
    return () => {
      turnSenderRef.current?.cancel();
      turnSenderRef.current = null;
      channelRef.current = null;
      void client.removeChannel(ch);
    };
  }, [
    buildInitialSyncState,
    flashBanner,
    isHost,
    isLiveMultiplayer,
    mySide,
    profile.id,
    resetTable,
    roomId,
    sideToUserId,
  ]);

  // Manual "Resync Match" button from Arcade header
  useEffect(() => {
    if (!isLiveMultiplayer || !roomId || resyncNonce <= 0) return;
    const ch = channelRef.current;
    if (!ch) return;

    turnSenderRef.current?.resendCurrent();
    const req: ResyncRequestPayload = {
      matchId: roomId,
      senderId: profile.id,
      knownTurnNumber: turnNumberRef.current,
    };
    void ch.send({
      type: 'broadcast',
      event: 'RESYNC_REQUEST',
      payload: req,
    });
    flashBanner('RESYNCING MATCH...', 'player');
  }, [flashBanner, isLiveMultiplayer, profile.id, resyncNonce, roomId]);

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
      // Single-authority physics: in live multiplayer, only the active shooter simulates collisions
      if (isLiveMultiplayer && turnRef.current !== mySide) return;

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

      // Rolling felt friction + 12-second turn watchdog + settle detection
      const nowMs = performance.now();
      const watchdogExpired =
        shotStartedAtRef.current > 0 &&
        nowMs - shotStartedAtRef.current >= POOL_SHOT_WATCHDOG_MS;

      let anyMoving = false;
      for (const b of balls) {
        if (b.potted) continue;
        if (watchdogExpired) {
          b.vu = 0;
          b.vv = 0;
          continue;
        }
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
        const snapshot = resolveShotEnd();
        if (isLiveMultiplayer && turnRef.current === snapshot.nextTurn && roomId) {
          sendAuthoritativeState({
            balls: serializeBalls(),
            turnSide: snapshot.nextTurn,
            phase: snapshot.nextPhase,
            groups: snapshot.nextGroups,
            pottedIds: snapshot.nextPottedIds,
            winner: snapshot.nextWinner,
            winReason: snapshot.nextWinReason,
            scratched: snapshot.scratched,
            assignedNow: snapshot.assignedNow,
          });
        }
      } else if (
        isLiveMultiplayer &&
        nowMs - lastFrameSentAtRef.current >= POOL_FRAME_THROTTLE_MS
      ) {
        lastFrameSentAtRef.current = nowMs;
        broadcastShotFrame(false);
      }
    };

    let disposed = false;

    const frame = () => {
      if (disposed || document.hidden) {
        rafId = 0;
        return;
      }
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
            isDragging: draggingRef.current.active,
            hoverCuePos: hoverCueRef.current,
            aiPreviewing: aiPreviewRef.current,
          });
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !disposed && rafId === 0) {
        rafId = window.requestAnimationFrame(frame);
      } else if (document.hidden && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(frame);
    }
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    broadcastShotFrame,
    isLiveMultiplayer,
    mySide,
    resolveShotEnd,
    roomId,
    sendAuthoritativeState,
    serializeBalls,
  ]);

  // Track pull-back drag state for clean UI readout
  const [pullDistUi, setPullDistUi] = useState<number>(0);

  const cancelDragShot = useCallback(() => {
    if (!draggingRef.current.active) return;
    draggingRef.current.active = false;
    pullBackPxRef.current = 0;
    setPullDistUi(0);
    playSelectBlip(300);
    flashBanner('SHOT CANCELLED', 'warn');
  }, [flashBanner]);

  // Esc key cancels an in-progress pull-back shot cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && draggingRef.current.active) {
        e.preventDefault();
        cancelDragShot();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelDragShot]);

  // Non-passive mouse wheel listener for precision fine-aim rotation (even while pulling back power!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) return;
      e.preventDefault();
      const step = e.shiftKey ? 0.0025 : 0.0085;
      const dir = e.deltaY > 0 ? 1 : -1;
      aimAngleRef.current += dir * step;
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [mySide]);

  // Convert DOM pointer event to 480x264 top-down canvas coords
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
      const dragDx = sx - draggingRef.current.startX;
      const dragDy = sy - draggingRef.current.startY;
      const backX = -Math.cos(aimAngleRef.current);
      const backY = -Math.sin(aimAngleRef.current);
      const perpX = -Math.sin(aimAngleRef.current);
      const perpY = Math.cos(aimAngleRef.current);

      // Pull distance along cue axis controls power smoothly (0%–100%)
      const pull = Math.max(0, Math.min(MAX_PULL_PX, dragDx * backX + dragDy * backY));
      pullBackPxRef.current = pull;
      setPullDistUi(Math.round(pull));
      const nextPower = Math.max(0.05, Math.min(1, pull / MAX_PULL_PX));
      powerRef.current = Math.max(0.18, nextPower);
      setPowerUi(Math.round(nextPower * 100));

      // Subtle lateral drag steering allows adjusting aim angle smoothly before release
      const lateral = dragDx * perpX + dragDy * perpY;
      if (Math.abs(lateral) > 1.2) {
        aimAngleRef.current += lateral * -0.0012;
        // Re-anchor lateral baseline gently so aim tracks continuously without spinning
        draggingRef.current.startX += perpX * lateral * 0.45;
        draggingRef.current.startY += perpY * lateral * 0.45;
      }
      return;
    }

    // Live cursor aiming directly toward pointer world position on the 2:1 felt
    const du = world.u - cue.u;
    const dv = world.v - cue.v;
    if (Math.hypot(du, dv) > 1.2) {
      aimAngleRef.current = Math.atan2(dv, du);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Right-click cancels an active pull-back shot cleanly
    if (e.button === 2) {
      e.preventDefault();
      cancelDragShot();
      return;
    }

    const { sx, sy } = getCanvasCoords(e);
    const world = unprojectToWorld(sx, sy);

    if (phaseRef.current === 'BALL_IN_HAND' && turnRef.current === mySide) {
      const spot = findFreeCueSpot(ballsRef.current, world.u, world.v);
      const cue = ballsRef.current.find((b) => b.id === 0);
      if (cue) {
        cue.u = Math.round(spot.u * 100) / 100;
        cue.v = Math.round(spot.v * 100) / 100;
        cue.vu = 0;
        cue.vv = 0;
        cue.potted = false;
      }
      hoverCueRef.current = null;
      phaseRef.current = 'AIMING';
      setPhase('AIMING');
      playSelectBlip(720);
      flashBanner('CUE BALL PLACED — AIM!', 'player');

      if (isLiveMultiplayer && roomId) {
        sendAuthoritativeState({
          balls: serializeBalls(),
          turnSide: mySide,
          phase: 'AIMING',
          groups: groupsRef.current,
          pottedIds: ballsRef.current.filter((b) => b.potted && b.id !== 0).map((b) => b.id),
          winner: winnerRef.current,
          winReason: winReasonRef.current,
        });
      }
      return;
    }

    if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) return;

    const cue = ballsRef.current.find((b) => b.id === 0);
    if (cue && !cue.potted) {
      const du = world.u - cue.u;
      const dv = world.v - cue.v;
      if (Math.hypot(du, dv) > 1.2) {
        aimAngleRef.current = Math.atan2(dv, du);
      }
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { active: true, startX: sx, startY: sy };
    pullBackPxRef.current = 0;
    setPullDistUi(0);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current.active) return;
    draggingRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }

    const pulled = pullBackPxRef.current;
    pullBackPxRef.current = 0;
    setPullDistUi(0);

    if (phaseRef.current !== 'AIMING' || turnRef.current !== mySide) {
      return;
    }

    // Fire when pulled back >= 8px; tiny taps keep aim locked without accidental shots
    if (pulled >= 8) {
      executeShot(aimAngleRef.current, powerRef.current, true);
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

      {/* ===== PURE TOP-DOWN 2:1 REGULATION POOL TABLE CANVAS ===== */}
      <div className="relative w-full bg-[#060910] border-2 border-emerald-500/45 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={cancelDragShot}
          onContextMenu={(e) => {
            e.preventDefault();
            cancelDragShot();
          }}
          className={`w-full h-auto block touch-none ${
            canPlayerAim || (phase === 'BALL_IN_HAND' && isMyTurn)
              ? 'cursor-crosshair'
              : 'cursor-default'
          }`}
        />
      </div>

      {/* ===== CUE POWER METER & PRECISION AIM CONTROLS ===== */}
      <div className="p-2 bg-[#0B111E] border border-white/12 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-pixel text-[7px] text-amber-300 tabular-nums">
              POWER {powerUi}%
            </span>
            {pullDistUi > 0 && (
              <span className="font-mono text-[9px] text-cyan-300 tabular-nums">
                Pull {pullDistUi}px
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canPlayerAim}
              onClick={() => handleNudgeAim(-0.015)}
              title="Fine aim counter-clockwise"
              className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 font-pixel text-[7px] text-white"
            >
              ◀ AIM
            </button>
            <button
              type="button"
              disabled={!canPlayerAim}
              onClick={() => handleNudgeAim(0.015)}
              title="Fine aim clockwise"
              className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 font-pixel text-[7px] text-white"
            >
              AIM ▶
            </button>
          </div>
        </div>

        {/* Live 0%–100% power bar visual + slider */}
        <div className="h-1.5 w-full bg-white/10 rounded-xs overflow-hidden">
          <div
            className={`h-full transition-all duration-75 ${
              powerUi >= 85 ? 'bg-red-500' : powerUi >= 55 ? 'bg-[#FF6B00]' : 'bg-emerald-400'
            }`}
            style={{ width: `${powerUi}%` }}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="range"
            min={5}
            max={100}
            step={1}
            disabled={!canPlayerAim}
            value={powerUi}
            onChange={(e) => {
              const val = Number(e.target.value);
              setPowerUi(val);
              powerRef.current = Math.max(0.18, val / 100);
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
          Move cursor to aim · Scroll wheel for micro-aim (Shift=ultra-fine) · Click &amp; pull back for power · Right-click/Esc cancels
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
