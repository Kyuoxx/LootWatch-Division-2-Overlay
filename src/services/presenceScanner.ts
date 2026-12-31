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

// 2-scan confirmation + sticky mode memory so menus/tooltips never overwrite what you're playing
let pendingKey: string | null = null;
let pendingCount = 0;
let confirmedMode = 'In Open World';
let confirmedDetail = '';
let confirmedDifficulty = '';
let pendingDifficulty = '';
let pendingDifficultyCount = 0;
let lastDebugSnapshot: OcrDebugSnapshot | null = null;

function detectDifficulty(text: string): string {
  // Match explicit difficulty keywords paired with a HUD context cue to avoid stray tooltip/chat text
  const hasCtx = /\b(difficulty|global|directive|directives|world|mission|incursion|raid|summit|countdown)\b/.test(text);
  if (!hasCtx) return '';
  if (/\blegendary\b/.test(text)) return 'Legendary';
  if (/\bheroic\b/.test(text)) return 'Heroic';
  if (/\bchallenging\b/.test(text)) return 'Challenging';
  if (/\bhard\b/.test(text)) return 'Hard';
  if (/\bnormal\b/.test(text)) return 'Normal';
  return '';
}

export function getLastOcrDebugSnapshot(): OcrDebugSnapshot | null {
  return lastDebugSnapshot;
}

function classifyHudZones(
  res: LocalOcrPresenceResult
): { kind: 'main_menu' | 'menu_freeze' | 'mode' | 'open_world'; status: string; detail: string } {
  const topBar = (res.top_bar || '').toLowerCase();
  const centerBottom = (res.center_bottom || '').toLowerCase();
  const allText = (res.all_text || '').toLowerCase();

  // 1. Title / character select screen (never logs to Recent Activities)
  if (
    centerBottom.includes('press any key') ||
    centerBottom.includes('press space') ||
    (centerBottom.includes('continue') && centerBottom.includes('characters')) ||
    centerBottom.includes('character select') ||
    (centerBottom.includes('connecting') && centerBottom.includes('ubisoft'))
  ) {
    return { kind: 'main_menu', status: 'In Main Menu', detail: '' };
  }

  // 2. Full-screen menus: FREEZE current activity (don't spam "In Menus" or trigger false modes)
  if (
    (/\binventory\b/.test(topBar) && /\b(loadout|expertise|stats|gear|weapons)\b/.test(topBar)) ||
    /\bmega map\b/.test(topBar) ||
    (/\bmap\b/.test(topBar) && /\b(targeted loot|bounties|matchmake)\b/.test(topBar)) ||
    (/\bprojects\b/.test(topBar) && /\b(daily|weekly|season)\b/.test(topBar))
  ) {
    return { kind: 'menu_freeze', status: confirmedMode, detail: confirmedDetail };
  }

  // 3. Distinctive active modes (full-frame so ANY custom HUD layout works;
  //    strict multi-word phrases + 2 consecutive scans required to confirm)
  if (allText.includes('escalation') && (allText.includes('mission') || allText.includes('objective') || allText.includes('target loot') || allText.includes('targeted loot'))) {
    return { kind: 'mode', status: 'Escalation', detail: '' };
  }
  if (allText.includes('paradise lost') && (allText.includes('incursion') || allText.includes('objective') || allText.includes('boss'))) {
    return { kind: 'mode', status: 'Incursion', detail: 'Paradise Lost' };
  }
  if (allText.includes('broken rain') && (allText.includes('incursion') || allText.includes('objective') || allText.includes('boss'))) {
    return { kind: 'mode', status: 'Incursion', detail: 'Broken Rain' };
  }
  if (allText.includes('operation dark hours') || (allText.includes('dark hours') && allText.includes('raid'))) {
    return { kind: 'mode', status: 'Raid', detail: 'Operation Dark Hours' };
  }
  if (allText.includes('operation iron horse') || (allText.includes('iron horse') && allText.includes('raid'))) {
    return { kind: 'mode', status: 'Raid', detail: 'Operation Iron Horse' };
  }
  if (allText.includes('dz east') || allText.includes('dark zone east')) {
    return { kind: 'mode', status: 'Dark Zone', detail: 'DZ East' };
  }
  if (allText.includes('dz south') || allText.includes('dark zone south')) {
    return { kind: 'mode', status: 'Dark Zone', detail: 'DZ South' };
  }
  if (allText.includes('dz west') || allText.includes('dark zone west')) {
    return { kind: 'mode', status: 'Dark Zone', detail: 'DZ West' };
  }
  if (allText.includes('the summit') && allText.includes('floor')) {
    return { kind: 'mode', status: 'The Summit', detail: '' };
  }
  if (allText.includes('countdown') && (allText.includes('objective') || allText.includes('extract') || allText.includes('power plant'))) {
    return { kind: 'mode', status: 'Countdown', detail: '' };
  }
  if (allText.includes('descent') && (allText.includes('loop') || allText.includes('nemesis') || allText.includes('room'))) {
    return { kind: 'mode', status: 'Descent', detail: '' };
  }
  if (
    allText.includes('conflict') &&
    (allText.includes('skirmish') || allText.includes('domination') || allText.includes('round'))
  ) {
    return { kind: 'mode', status: 'Conflict', detail: '' };
  }

  return { kind: 'open_world', status: 'In Open World', detail: '' };
}

/**
 * 100% local, free, unlimited Windows OCR activity scanner.
 * - Tracks ONLY real playable modes (Escalation, Incursion, Raid, Dark Zone, Countdown,
 *   The Summit, Descent, Conflict, Open World).
 * - Freezes current mode while inside Inventory / Map / Projects menus.
 * - Shows live "AFK" when screen is unchanged for 5+ min (never logged to Recent Activities).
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

    const isAfk = now - lastFrameChangedAt >= AFK_THRESHOLD_MS;
    let displayStatus: string;
    let displayDetail: string;

    if (isAfk) {
      // Live AFK indicator for Discord & Friends online dot (snaps back on movement)
      displayStatus = 'AFK';
      displayDetail = confirmedMode;
    } else {
      // Update sticky difficulty when strongly detected (2 consecutive scans)
      const detectedDiff = detectDifficulty(`${res.top_bar || ''} ${res.all_text || ''}`.toLowerCase());
      if (detectedDiff) {
        if (detectedDiff === confirmedDifficulty) {
          pendingDifficulty = '';
          pendingDifficultyCount = 0;
        } else if (pendingDifficulty === detectedDiff) {
          pendingDifficultyCount += 1;
          if (pendingDifficultyCount >= 2) {
            confirmedDifficulty = detectedDiff;
            pendingDifficulty = '';
            pendingDifficultyCount = 0;
          }
        } else {
          pendingDifficulty = detectedDiff;
          pendingDifficultyCount = 1;
        }
      }

      const modeWithDiff = confirmedDifficulty
        ? `${confirmedDifficulty} ${confirmedMode}`
        : confirmedMode;

      const classified = classifyHudZones(res);
      if (classified.kind === 'main_menu') {
        pendingKey = null;
        pendingCount = 0;
        displayStatus = 'In Main Menu';
        displayDetail = '';
      } else if (classified.kind === 'menu_freeze') {
        // Keep whatever real mode you were playing — never overwrite with "In Menus"
        displayStatus = modeWithDiff;
        displayDetail = confirmedDetail;
      } else {
        const candidateKey = classified.detail
          ? `${classified.status}|${classified.detail}`
          : classified.status;
        const confirmedKey = confirmedDetail
          ? `${confirmedMode}|${confirmedDetail}`
          : confirmedMode;

        if (candidateKey === confirmedKey) {
          pendingKey = null;
          pendingCount = 0;
        } else if (pendingKey === candidateKey) {
          pendingCount += 1;
          // Require 2 consecutive matching scans before switching modes
          if (pendingCount >= 2) {
            confirmedMode = classified.status;
            confirmedDetail = classified.detail;
            pendingKey = null;
            pendingCount = 0;
          }
        } else {
          pendingKey = candidateKey;
          pendingCount = 1;
        }

        displayStatus = confirmedDifficulty
          ? `${confirmedDifficulty} ${confirmedMode}`
          : confirmedMode;
        displayDetail = confirmedDetail;
      }
    }

    const label = displayDetail ? `${displayStatus} • ${displayDetail}` : displayStatus;
    lastDebugSnapshot = {
      topBar: (res.top_bar || '').slice(0, 80).replace(/\s+/g, ' ').trim(),
      centerBottom: (res.center_bottom || '').slice(0, 80).replace(/\s+/g, ' ').trim(),
      allText: (res.all_text || '').slice(0, 120).replace(/\s+/g, ' ').trim(),
      rawStatus: isAfk ? 'AFK' : `${confirmedMode}${confirmedDetail ? ` • ${confirmedDetail}` : ''}`,
      confirmedStatus: label,
      updatedAt: new Date().toLocaleTimeString(),
    };

    await invoke('set_discord_rpc_activity', { activity: displayStatus, detail: displayDetail });
    return { ok: true, label, status: displayStatus, detail: displayDetail };
  } catch {
    return { ok: false, label: '' };
  }
}
