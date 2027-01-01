import { getVersion } from '@tauri-apps/api/app';
import { check, type DownloadEvent, type Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { isTauriRuntime } from './tauriOverlay';

export const APP_FALLBACK_VERSION = '0.1.0-alpha.10';

export type AppUpdatePhase =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'available'
  | 'downloading'
  | 'ready-to-restart'
  | 'installing'
  | 'error';

export interface AppUpdateState {
  phase: AppUpdatePhase;
  currentVersion: string;
  availableVersion: string | null;
  releaseNotes: string | null;
  releaseDate: string | null;
  downloadProgress: number;
  downloadedBytes: number;
  totalBytes: number | null;
  errorMessage: string | null;
  lastCheckedAt: string | null;
}

export const INITIAL_APP_UPDATE_STATE: AppUpdateState = {
  phase: 'idle',
  currentVersion: APP_FALLBACK_VERSION,
  availableVersion: null,
  releaseNotes: null,
  releaseDate: null,
  downloadProgress: 0,
  downloadedBytes: 0,
  totalBytes: null,
  errorMessage: null,
  lastCheckedAt: null,
};

export function formatVersionTag(version: string): string {
  const cleaned = version.trim();
  if (!cleaned) return `v${APP_FALLBACK_VERSION}`;
  return cleaned.startsWith('v') || cleaned.startsWith('V')
    ? `v${cleaned.slice(1)}`
    : `v${cleaned}`;
}

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

/**
 * Reads the compiled Tauri application version (from tauri.conf.json),
 * falling back to APP_FALLBACK_VERSION outside the desktop runtime.
 */
export async function getInstalledAppVersion(): Promise<string> {
  if (!isTauriRuntime()) {
    return APP_FALLBACK_VERSION;
  }
  try {
    const version = await getVersion();
    return version?.trim() || APP_FALLBACK_VERSION;
  } catch {
    return APP_FALLBACK_VERSION;
  }
}

/**
 * Queries the configured GitHub Releases manifest via Tauri v2's official updater plugin.
 */
export async function checkForAppUpdate(): Promise<Update | null> {
  if (!isTauriRuntime()) {
    throw new Error('TAURI_RUNTIME_UNAVAILABLE');
  }
  return check();
}

/**
 * Downloads the signed update artifact with live 0%–100% progress callbacks,
 * installs it, and restarts LootWatch via @tauri-apps/plugin-process.
 */
export async function downloadAndInstallAppUpdate(
  update: Update,
  onProgress: (progress: {
    percent: number;
    downloadedBytes: number;
    totalBytes: number | null;
    finished: boolean;
  }) => void
): Promise<void> {
  let totalBytes: number | null = null;
  let downloadedBytes = 0;

  await update.downloadAndInstall((event: DownloadEvent) => {
    switch (event.event) {
      case 'Started': {
        totalBytes =
          typeof event.data.contentLength === 'number' &&
          event.data.contentLength > 0
            ? event.data.contentLength
            : null;
        downloadedBytes = 0;
        onProgress({
          percent: 0,
          downloadedBytes: 0,
          totalBytes,
          finished: false,
        });
        break;
      }
      case 'Progress': {
        downloadedBytes += event.data.chunkLength;
        const percent = totalBytes
          ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100))
          : Math.min(95, Math.round(downloadedBytes / 102400));
        onProgress({
          percent,
          downloadedBytes,
          totalBytes,
          finished: false,
        });
        break;
      }
      case 'Finished': {
        onProgress({
          percent: 100,
          downloadedBytes: totalBytes ?? downloadedBytes,
          totalBytes,
          finished: true,
        });
        break;
      }
    }
  });

  await relaunch();
}

/**
 * Silently downloads & installs the signed update package in the background
 * without restarting the app until the user clicks "Restart to Apply Update".
 */
export async function downloadAppUpdateInBackground(
  update: Update,
  onProgress: (progress: {
    percent: number;
    downloadedBytes: number;
    totalBytes: number | null;
    finished: boolean;
  }) => void
): Promise<void> {
  let totalBytes: number | null = null;
  let downloadedBytes = 0;

  await update.downloadAndInstall((event: DownloadEvent) => {
    switch (event.event) {
      case 'Started': {
        totalBytes =
          typeof event.data.contentLength === 'number' &&
          event.data.contentLength > 0
            ? event.data.contentLength
            : null;
        downloadedBytes = 0;
        onProgress({ percent: 0, downloadedBytes: 0, totalBytes, finished: false });
        break;
      }
      case 'Progress': {
        downloadedBytes += event.data.chunkLength;
        const percent = totalBytes
          ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100))
          : Math.min(95, Math.round(downloadedBytes / 102400));
        onProgress({ percent, downloadedBytes, totalBytes, finished: false });
        break;
      }
      case 'Finished': {
        onProgress({
          percent: 100,
          downloadedBytes: totalBytes ?? downloadedBytes,
          totalBytes,
          finished: true,
        });
        break;
      }
    }
  });
}

export async function relaunchAppNow(): Promise<void> {
  await relaunch();
}

export async function closePendingUpdate(update: Update | null): Promise<void> {
  if (!update) return;
  try {
    await update.close();
  } catch {
    // Ignore already-closed resource errors
  }
}

export type { Update };
