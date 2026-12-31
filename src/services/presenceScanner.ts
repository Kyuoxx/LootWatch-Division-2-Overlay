import { invoke } from '@tauri-apps/api/core';

interface LocalOcrPresenceResult {
  text: string;
  frame_hash: number;
}

const AFK_THRESHOLD_MS = 5 * 60_000;
let lastFrameHash: number | null = null;
let lastFrameChangedAt = Date.now();

function classifyDivision2OcrText(rawText: string): { status: string; detail: string } {
  const t = rawText.toLowerCase();

  // Main menu / title / character select screens
  if (
    t.includes('press any key') ||
    t.includes('press space') ||
    t.includes('start game') ||
    t.includes('continue') && t.includes('characters') ||
    t.includes('character select') ||
    t.includes('connecting') && t.includes('ubisoft')
  ) {
    return { status: 'In Main Menu', detail: '' };
  }

  // Dark Zone detection
  if (t.includes('dz east') || t.includes('dark zone east')) {
    return { status: 'In Dark Zone', detail: 'DZ East' };
  }
  if (t.includes('dz south') || t.includes('dark zone south')) {
    return { status: 'In Dark Zone', detail: 'DZ South' };
  }
  if (t.includes('dz west') || t.includes('dark zone west')) {
    return { status: 'In Dark Zone', detail: 'DZ West' };
  }
  if (t.includes('dark zone') || t.includes('contaminated') || t.includes('rogue')) {
    return { status: 'In Dark Zone', detail: '' };
  }

  // Endgame modes
  if (t.includes('the summit') || (t.includes('floor') && t.includes('summit'))) {
    return { status: 'The Summit', detail: '' };
  }
  if (t.includes('countdown')) {
    return { status: 'Countdown', detail: '' };
  }
  if (t.includes('descent')) {
    return { status: 'Descent', detail: '' };
  }
  if (t.includes('dark hours')) {
    return { status: 'Raid', detail: 'Operation Dark Hours' };
  }
  if (t.includes('iron horse')) {
    return { status: 'Raid', detail: 'Operation Iron Horse' };
  }
  if (t.includes('paradise lost')) {
    return { status: 'Incursion', detail: 'Paradise Lost' };
  }
  if (t.includes('broken rain')) {
    return { status: 'Incursion', detail: 'Broken Rain' };
  }
  if (t.includes('conflict') || t.includes('skirmish') || t.includes('domination')) {
    return { status: 'Conflict PvP', detail: '' };
  }

  // Menus
  if (t.includes('inventory') && (t.includes('loadout') || t.includes('armor') || t.includes('weapon') || t.includes('expertise'))) {
    return { status: 'In Menus', detail: 'Inventory' };
  }
  if (t.includes('mega map') || (t.includes('fast travel') && t.includes('targeted loot'))) {
    return { status: 'In Menus', detail: 'Map' };
  }
  if (t.includes('projects') && (t.includes('daily') || t.includes('weekly'))) {
    return { status: 'In Menus', detail: 'Projects' };
  }
  if (t.includes('matchmaking')) {
    return { status: 'Matchmaking', detail: '' };
  }

  // Regions / Free Roam
  if (t.includes('central park')) {
    return { status: 'Free Roam', detail: 'Central Park' };
  }
  if (t.includes('brooklyn')) {
    return { status: 'Free Roam', detail: 'Brooklyn' };
  }
  if (t.includes('lower manhattan') || t.includes('manhattan') || t.includes('new york')) {
    return { status: 'Free Roam', detail: 'New York City' };
  }
  if (
    t.includes('white house') ||
    t.includes('downtown') ||
    t.includes('foggy bottom') ||
    t.includes('federal triangle') ||
    t.includes('judiciary square') ||
    t.includes('constitution hall') ||
    t.includes('southwest') ||
    t.includes('west end') ||
    t.includes('west potomac') ||
    t.includes('east mall') ||
    t.includes('washington')
  ) {
    return { status: 'Free Roam', detail: 'Washington, D.C.' };
  }

  return { status: 'In Game', detail: '' };
}

/**
 * 100% local, free, unlimited Windows OCR activity scanner.
 * Runs built-in Windows 10/11 OCR entirely inside Rust on the player's own PC —
 * zero Gemini API calls, zero Supabase Edge Function quota, zero screenshots uploaded.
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

    let status: string;
    let detail: string;
    if (now - lastFrameChangedAt >= AFK_THRESHOLD_MS) {
      status = 'AFK';
      detail = 'In Game';
    } else {
      const classified = classifyDivision2OcrText(res.text || '');
      status = classified.status;
      detail = classified.detail;
    }

    const label = detail ? `${status} • ${detail}` : status;
    await invoke('set_discord_rpc_activity', { activity: status, detail });
    return { ok: true, label, status, detail };
  } catch {
    return { ok: false, label: '' };
  }
}
