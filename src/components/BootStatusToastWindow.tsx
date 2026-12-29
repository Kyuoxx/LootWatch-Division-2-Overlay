import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { isTauriRuntime } from '../lib/tauriOverlay';

interface BootStatusToastWindowProps {
  version?: string;
  toggleHotkey?: string;
  fullViewport?: boolean;
  autoFadeMs?: number;
}

/**
 * Minimal ReShade-style borderless top-left notification banner.
 * No logos, no version clutter — fades out automatically after a few seconds.
 */
export function BootStatusToastWindow({
  toggleHotkey = 'F9',
  fullViewport = false,
  autoFadeMs = 4500,
}: BootStatusToastWindowProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setExiting(true), autoFadeMs);
    if (!isTauriRuntime()) {
      return () => window.clearTimeout(fadeTimer);
    }
    let disposed = false;
    let unlistenExit: (() => void) | undefined;
    let unlistenShow: (() => void) | undefined;
    void listen<boolean>('reshade-banner-exit', () => {
      if (!disposed) {
        setExiting(true);
      }
    }).then((fn) => {
      if (disposed) fn();
      else unlistenExit = fn;
    });
    void listen<boolean>('reshade-banner-show', () => {
      if (!disposed) {
        setExiting(false);
      }
    }).then((fn) => {
      if (disposed) fn();
      else unlistenShow = fn;
    });
    return () => {
      disposed = true;
      window.clearTimeout(fadeTimer);
      unlistenExit?.();
      unlistenShow?.();
    };
  }, [autoFadeMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullViewport ? 'w-screen h-screen' : 'w-[340px] h-[64px]'
      } relative bg-[#0B0D12]/96 border border-white/15 border-l-[3px] border-l-[#FF6B00] rounded-r-md px-4 flex flex-col justify-center gap-0.5 select-none overflow-hidden shadow-2xl ${
        exiting ? 'animate-reshade-out' : 'animate-reshade-in'
      }`}
    >
      <div
        className="text-[14px] font-bold tracking-wide text-white truncate"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        LootWatch Active
      </div>
      <div className="text-[10.5px] font-medium text-slate-300 truncate">
        Press{' '}
        <span className="font-mono font-semibold text-[#FF8C3A]">
          {toggleHotkey}
        </span>{' '}
        for overlay{' '}
        <span className="text-slate-500 mx-1" aria-hidden="true">
          ·
        </span>{' '}
        <span className="font-mono font-semibold text-sky-300">Alt+K</span>{' '}
        for HUD mode
      </div>
    </div>
  );
}
