import { invoke } from '@tauri-apps/api/core';
import { supabase } from './supabase';

async function bmpToSmallJpeg(bmpDataUrl: string): Promise<string> {
  const img = new Image();
  img.src = bmpDataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Image decode failed'));
  });
  const maxW = 640;
  const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.65);
}

/**
 * Takes a silent low-res 640px capture of The Division 2 window and asks the free-tier
 * Supabase `detect-presence` Edge Function for { status, detail } (e.g. "In Main Menu",
 * "In Menus", "In Dark Zone • DZ East", "In Free Roam • New York City").
 */
export async function scanAndUpdateLivePresence(): Promise<{
  ok: boolean;
  label: string;
  status?: string;
  detail?: string;
}> {
  if (!supabase) return { ok: false, label: '' };
  try {
    const rawBmp = await invoke<string>('capture_game_screenshot');
    const jpegDataUrl = await bmpToSmallJpeg(rawBmp);
    const match = jpegDataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return { ok: false, label: '' };
    const [, mimeType, imageBase64] = match;

    const { data, error } = await supabase.functions.invoke('detect-presence', {
      body: { imageBase64, mimeType },
    });
    if (error) return { ok: false, label: '' };

    const status = typeof data?.status === 'string' ? data.status.trim() : '';
    const detail = typeof data?.detail === 'string' ? data.detail.trim() : '';
    if (!status) return { ok: false, label: '' };

    const label = detail ? `${status} • ${detail}` : status;
    await invoke('set_discord_rpc_activity', { activity: status, detail });
    return { ok: true, label, status, detail };
  } catch {
    return { ok: false, label: '' };
  }
}
