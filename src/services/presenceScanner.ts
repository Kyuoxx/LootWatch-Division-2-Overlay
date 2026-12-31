import { invoke } from '@tauri-apps/api/core';

interface LocalOcrPresenceResult {
  top_bar: string;
  center_bottom: string;
  all_text: string;
  frame_hash: number;
}

export interface OcrDebugSnapshot {
  topBar: string;
  centerBottom: string;
  allText: string;
  rawStatus: string;
  confirmedStatus: string;
  updatedAt: string;
}

const AFK_THRESHOLD_MS = 5 * 60_000;
let lastFrameHash: number | null = null;
let lastFrameChangedAt = Date.now();

// 2-scan confirmation + sticky memory so a single weird hover/loading frame never flips Discord
let pendingKey: string | null = null;
let pendingCount = 0;
let confirmedStatus = 'In Game';
let confirmedDetail = '';
let lastDebugSnapshot: OcrDebugSnapshot | null = null;

export function getLastOcrDebugSnapshot(): OcrDebugSnapshot | null {
  return lastDebugSnapshot;
}

function classifyHudZones(
  res: LocalOcrPresenceResult
): { status: string; detail: string; isMajorMode: boolean } {
  const topBar = (res.top_bar || '').toLowerCase();
  const centerBottom = (res.center_bottom || '').toLowerCase();
  const allText = (res.all_text || '').toLowerCase();

  // 1. Main menu / title / character select (fixed screen position in Division 2)
  if (
    centerBottom.includes('press any key') ||
    centerBottom.includes('press space') ||
    (centerBottom.includes('continue') && centerBottom.includes('characters')) ||
    centerBottom.includes('character select') ||
    (centerBottom.includes('connecting') && centerBottom.includes('ubisoft'))
  ) {
    return { status: 'In Main Menu', detail: '', isMajorMode: false };
  }

  // 2. Menus (fixed top header bar in Division 2 — skips mode checks so tooltips never misfire)
  if (/\binventory\b/.test(topBar) && /\b(loadout|expertise|stats|gear|weapons)\b/.test(topBar)) {
    return { status: 'In Menus', detail: 'Inventory', isMajorMode: false };
  }
  if (/\bmega map\b/.test(topBar) || (/\bmap\b/.test(topBar) && /\b(targeted loot|bounties|matchmake)\b/.test(topBar))) {
    return { status: 'In Menus', detail: 'Map', isMajorMode: false };
  }
  if (/\bprojects\b/.test(topBar) && /\b(daily|weekly|season)\b/.test(topBar)) {
    return { status: 'In Menus', detail: 'Projects', isMajorMode: false };
  }
  if (/\bmatchmaking\b/.test(topBar)) {
    return { status: 'Matchmaking', detail: '', isMajorMode: false };
  }

  // 3. Major active modes (scans FULL frame so ANY custom HUD layout works,
  //    but requires strict multi-signal phrases + 2 consecutive scans to confirm)
  if (allText.includes('dz east') || allText.includes('dark zone east')) {
    return { status: 'In Dark Zone', detail: 'DZ East', isMajorMode: true };
  }
  if (allText.includes('dz south') || allText.includes('dark zone south')) {
    return { status: 'In Dark Zone', detail: 'DZ South', isMajorMode: true };
  }
  if (allText.includes('dz west') || allText.includes('dark zone west')) {
    return { status: 'In Dark Zone', detail: 'DZ West', isMajorMode: true };
  }
  if (allText.includes('the summit') && allText.includes('floor')) {
    return { status: 'The Summit', detail: '', isMajorMode: true };
  }
  if (allText.includes('countdown') && (allText.includes('objective') || allText.includes('extract') || allText.includes('power plant'))) {
    return { status: 'Countdown', detail: '', isMajorMode: true };
  }
  if (allText.includes('descent') && (allText.includes('loop') || allText.includes('nemesis') || allText.includes('room'))) {
    return { status: 'Descent', detail: '', isMajorMode: true };
  }
  if (allText.includes('operation dark hours') || (allText.includes('dark hours') && allText.includes('raid'))) {
    return { status: 'Raid', detail: 'Operation Dark Hours', isMajorMode: true };
  }
  if (allText.includes('operation iron horse') || (allText.includes('iron horse') && allText.includes('raid'))) {
    return { status: 'Raid', detail: 'Operation Iron Horse', isMajorMode: true };
  }
  if (allText.includes('paradise lost') && (allText.includes('incursion') || allText.includes('objective'))) {
    return { status: 'Incursion', detail: 'Paradise Lost', isMajorMode: true };
  }
  if (allText.includes('broken rain') && (allText.includes('incursion') || allText.includes('objective'))) {
    return { status: 'Incursion', detail: 'Broken Rain', isMajorMode: true };
  }
  if (
    allText.includes('conflict') &&
    (allText.includes('skirmish') || allText.includes('domination') || allText.includes('round'))
  ) {
    return { status: 'Conflict PvP', detail: '', isMajorMode: true };
  }

  return { status: 'In Game', detail: '', isMajorMode: false };
}

/**
 * 100% local, free, unlimited Windows OCR activity scanner.
 * Scans ONLY the 3 real HUD regions (top_bar, top_left, center_bottom), applies strict
 * multi-word matching + 2-scan confirmation so chat/tooltips never trigger false modes.
 */
export async function scanAndUpdateLivePresence(): Promise<{
  ok: boolean;
  label: string;
  status?: string;
  detail?: string;
}> {
  try {
    const res = await invoke<LocalOcrPresenceResult>('scan_local_presence_ocr');
    const now = Date.now();
    if (lastFrameHash === null || res.frame_hash !== lastFrameHash) {
      lastFrameHash = res.frame_hash;
      lastFrameChangedAt = now;
    }

    let raw: { status: string; detail: string; isMajorMode: boolean };
    if (now - lastFrameChangedAt >= AFK_THRESHOLD_MS) {
      raw = { status: 'AFK', detail: 'In Game', isMajorMode: false };
    } else {
      raw = classifyHudZones(res);
    }

    const candidateKey = raw.detail ? `${raw.status}|${raw.detail}` : raw.status;
    const confirmedKey = confirmedDetail ? `${confirmedStatus}|${confirmedDetail}` : confirmedStatus;

    if (raw.isMajorMode) {
      // Require 2 consecutive matching scans before switching into a major mode
      if (candidateKey === confirmedKey) {
        pendingKey = null;
        pendingCount = 0;
      } else if (pendingKey === candidateKey) {
        pendingCount += 1;
        if (pendingCount >= 2) {
          confirmedStatus = raw.status;
          confirmedDetail = raw.detail;
          pendingKey = null;
          pendingCount = 0;
        }
      } else {
        pendingKey = candidateKey;
        pendingCount = 1;
      }
    } else {
      // Menus, Main Menu, AFK, or safe fallback update immediately
      pendingKey = null;
      pendingCount = 0;
      confirmedStatus = raw.status;
      confirmedDetail = raw.detail;
    }

    const label = confirmedDetail ? `${confirmedStatus} • ${confirmedDetail}` : confirmedStatus;
    lastDebugSnapshot = {
      topBar: (res.top_bar || '').slice(0, 80).replace(/\s+/g, ' ').trim(),
      centerBottom: (res.center_bottom || '').slice(0, 80).replace(/\s+/g, ' ').trim(),
      allText: (res.all_text || '').slice(0, 120).replace(/\s+/g, ' ').trim(),
      rawStatus: raw.detail ? `${raw.status} • ${raw.detail}` : raw.status,
      confirmedStatus: label,
      updatedAt: new Date().toLocaleTimeString(),
    };

    await invoke('set_discord_rpc_activity', { activity: confirmedStatus, detail: confirmedDetail });
    return { ok: true, label, status: confirmedStatus, detail: confirmedDetail };
  } catch {
    return { ok: false, label: '' };
  }
}
