import { invoke } from '@tauri-apps/api/core';
import { readAfkMinutes } from '../lib/uiCustomization';

interface LocalOcrPresenceResult {
  top_bar: string;
  center_bottom: string;
  all_text: string;
  frame_hash: number;
  idle_ms?: number;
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
let confirmedMode = 'Free Roaming';
let confirmedDetail = '';
let confirmedDifficulty = '';
let pendingDifficulty = '';
let pendingDifficultyCount = 0;
let lastDebugSnapshot: OcrDebugSnapshot | null = null;

export interface KnownSquadMember {
  id: string;
  names: string[];
}

function detectSquadStatus(text: string, knownMembers: KnownSquadMember[]): string {
  // 1. Count distinct accepted friends visible on screen (deduped by friend ID so
  //    a friend whose Ubisoft Connect & Discord names differ is never double-counted)
  const matchedIds = new Set<string>();
  for (const member of knownMembers) {
    for (const rawName of member.names) {
      const clean = rawName.trim().toLowerCase();
      if (clean.length >= 3 && text.includes(clean)) {
        matchedIds.add(member.id);
        break;
      }
    }
  }
  if (matchedIds.size > 0) {
    const total = Math.min(4, 1 + matchedIds.size);
    return `In Squad (${total}/4)`;
  }
  // 2. Fallback: explicit co-op / group HUD text (menu screens are already frozen)
  const hasGroupCue =
    /\b(leave group|kick from group|promote to leader|call for backup|group leader|agent down|ally down|reviving agent|squad member)\b/.test(
      text
    );
  return hasGroupCue ? 'In Squad' : 'Solo';
}

let confirmedSquad = 'Solo';
let pendingSquad = '';
let pendingSquadCount = 0;

function detectDifficulty(text: string): string {
  // Match difficulty either with a HUD/objective context cue OR on its own short line
  const hasCtx = /\b(difficulty|global|directive|directives|world|mission|incursion|raid|summit|countdown|bounty|control point|stronghold|guardians|neutralize|hunt|objective)\b/.test(text);
  const hasStandalone = /(?:^|\n)\s*[v^<>•·\-]*\s*(legendary|heroic|challenging|hard|normal)\s*(?:\n|$)/i.test(text);
  if (!hasCtx && !hasStandalone) return '';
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

// Built-in lookup lists — maps raw HUD names to clean Activity Types (never displays raw names)
const STRONGHOLD_NAMES = [
  'district union arena',
  'roosevelt island',
  'capitol building',
  'manning national zoo',
  'tidal basin',
];

const MISSION_NAMES = [
  // Washington, D.C.
  'grand washington hotel',
  'jefferson trade center',
  'viewpoint museum',
  'american history museum',
  'air & space museum',
  'air and space museum',
  'space administration hq',
  'jefferson plaza',
  'bank headquarters',
  'dcd headquarters',
  'lincoln memorial',
  'potomac event center',
  'federal emergency bunker',
  'camp white oak',
  'the pentagon',
  'darpa research labs',
  // New York / Coney Island
  'coney island ballpark',
  'coney island amusement park',
  'liberty island',
  'pathway park',
  'stranded tanker',
  'wall street',
  'the tombs',
  // Echoes of Central Park DLC
  'one columbus circle',
  'natural history museum',
];

const CONTROL_POINT_NAMES = [
  // Washington, D.C.
  'overgrowth',
  'ivy tunnel',
  'fallen cranes',
  'the vault',
  'sleeping giant',
  'no hope hotel',
  'sinkhole',
  'solar farm',
  'crash site',
  'navy plaza',
  'the choke',
  'metro ruins',
  'flooded levee',
  'washington monument',
  'the nest',
  'taxi graveyard',
  'the mast',
  'new venice',
  'cinderblock',
  'mlk library',
  'red dragon',
  'navy hill',
  'riverside gas station',
  'the shop',
  'demolition site',
  'haunted house',
  'the fallen',
  'the library',
  'the attic',
  // New York
  'celebration hotel',
  'brooklyn bridge',
  'the gate',
  'city hall',
  'the archive',
  'food bank',
  // Echoes of Central Park DLC (Dakota District & Lincoln Square)
  'the addington',
  'sleeping point',
  'the handle',
  "bird's nest",
  'birds nest',
  // Brooklyn / DLC Control Points
  'waterfront',
];

function classifyHudZones(
  res: LocalOcrPresenceResult
): { kind: 'main_menu' | 'menu_freeze' | 'mode' | 'open_world'; status: string; detail: string } {
  const topBar = (res.top_bar || '').toLowerCase();
  const centerBottom = (res.center_bottom || '').toLowerCase();
  const allText = (res.all_text || '').toLowerCase();

  // 1. Title / character select / main menu screen (never logs to Recent Activities)
  if (
    centerBottom.includes('press any key') ||
    centerBottom.includes('press space') ||
    (centerBottom.includes('continue') && centerBottom.includes('characters')) ||
    centerBottom.includes('character select') ||
    (centerBottom.includes('connecting') && centerBottom.includes('ubisoft')) ||
    (allText.includes('quit game') && (allText.includes('patch notes') || allText.includes('continue') || allText.includes('store'))) ||
    (allText.includes('time played') && allText.includes('online friends')) ||
    (allText.includes('boosted character') && allText.includes('crossplay'))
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
  // Echoes of Central Park DLC signature endgame activity ("Hunt the Guardians")
  if (
    allText.includes('hunt the guardians') ||
    allText.includes('neutralize the guardians') ||
    (allText.includes('guardians') && allText.includes('threat'))
  ) {
    return { kind: 'mode', status: 'Guardians Hunt', detail: '' };
  }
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

  // 4. Activity type lookup (Stronghold / Mission / Control Point / Bounty)
  //    Maps exact HUD names (including Echoes of Central Park DLC) to clean activity types.
  if (STRONGHOLD_NAMES.some((n) => allText.includes(n))) {
    return { kind: 'mode', status: 'Stronghold', detail: '' };
  }
  if (
    allText.includes('eliminate the target') ||
    allText.includes('locate the target') ||
    allText.includes('neutralize the target') ||
    allText.includes('bounty target') ||
    allText.includes('bounty active') ||
    (allText.includes('bounty') &&
      (allText.includes('target') ||
        allText.includes('locate') ||
        allText.includes('eliminate') ||
        allText.includes('hostile') ||
        allText.includes('objective') ||
        allText.includes('tier') ||
        allText.includes('named')))
  ) {
    return { kind: 'mode', status: 'Bounty', detail: '' };
  }
  if (
    allText.includes('defend the control point') ||
    allText.includes('friendly takeover in progress') ||
    allText.includes('take over the control point') ||
    allText.includes('secure the control point') ||
    allText.includes('control point captured') ||
    allText.includes('supply room') ||
    CONTROL_POINT_NAMES.some((n) => allText.includes(n))
  ) {
    return { kind: 'mode', status: 'Control Point', detail: '' };
  }
  if (MISSION_NAMES.some((n) => allText.includes(n))) {
    return { kind: 'mode', status: 'Mission', detail: '' };
  }

  return { kind: 'open_world', status: 'Free Roaming', detail: '' };
}

/**
 * 100% local, free, unlimited Windows OCR activity scanner.
 * - Tracks ONLY real playable modes (Escalation, Incursion, Raid, Dark Zone, Countdown,
 *   The Summit, Descent, Conflict, Open World).
 * - Freezes current mode while inside Inventory / Map / Projects menus.
 * - Shows live "AFK" when screen is unchanged for 5+ min (never logged to Recent Activities).
 */
export async function scanAndUpdateLivePresence(
  knownMembers: KnownSquadMember[] = []
): Promise<{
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

    // Prefer true Windows keyboard/mouse idle time (GetLastInputInfo) — immune to rain/wind/camera sway.
    const idleMs =
      typeof res.idle_ms === 'number' && Number.isFinite(res.idle_ms)
        ? res.idle_ms
        : now - lastFrameChangedAt;
    const afkMinutes = readAfkMinutes();
    const isAfk = afkMinutes > 0 && idleMs >= afkMinutes * 60_000;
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

      const segmentedDetail = [confirmedDetail, confirmedDifficulty]
        .filter(Boolean)
        .join(' • ');

      const classified = classifyHudZones(res);
      if (classified.kind === 'main_menu') {
        pendingKey = null;
        pendingCount = 0;
        displayStatus = 'In Main Menu';
        displayDetail = '';
      } else if (classified.kind === 'menu_freeze') {
        // Keep whatever real mode you were playing — never overwrite with "In Menus"
        displayStatus = confirmedMode;
        displayDetail = segmentedDetail;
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

        displayStatus = confirmedMode;
        displayDetail = [confirmedDetail, confirmedDifficulty]
          .filter(Boolean)
          .join(' • ');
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

    // Update Line 2 (Solo / In Squad (X/4)) cleanly with 2-scan confirmation while in-game
    if (!isAfk && displayStatus !== 'In Main Menu') {
      const detectedSquad = detectSquadStatus(
        (res.all_text || '').toLowerCase(),
        knownMembers
      );
      if (detectedSquad === confirmedSquad) {
        pendingSquad = '';
        pendingSquadCount = 0;
      } else if (pendingSquad === detectedSquad) {
        pendingSquadCount += 1;
        if (pendingSquadCount >= 2) {
          confirmedSquad = detectedSquad;
          pendingSquad = '';
          pendingSquadCount = 0;
        }
      } else {
        pendingSquad = detectedSquad;
        pendingSquadCount = 1;
      }
    }

    const squadLine = displayStatus === 'In Main Menu' ? '' : confirmedSquad;
    await invoke('set_discord_rpc_activity', { activity: label, detail: squadLine });
    return { ok: true, label, status: displayStatus, detail: displayDetail };
  } catch {
    return { ok: false, label: '' };
  }
}
