import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { isTauriRuntime } from '../lib/tauriOverlay';

interface BootStatusToastWindowProps {
  version?: string;
  toggleHotkey?: string;
  fullViewport?: boolean;
  autoFadeMs?: number;
  accentColor?: string;
}

/**
 * Minimal top-left notification banner styled with the active LootWatch theme
 * and Scenesa logo font. No icons, no version clutter — fades out automatically.
 */
export function BootStatusToastWindow({
  toggleHotkey = 'F9',
  fullViewport = false,
  autoFadeMs = 4500,
  accentColor,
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

  const accent = accentColor || 'var(--accent-color, #FF6B00)';

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ borderLeftColor: accent }}
      className={`${
        fullViewport ? 'w-screen h-screen' : 'w-[340px] h-[64px]'
      } relative bg-[#0B0D12]/96 border border-white/15 border-l-[3px] rounded-r-md px-4 flex flex-col justify-center gap-0.5 select-none overflow-hidden shadow-2xl ${
        exiting ? 'animate-reshade-out' : 'animate-reshade-in'
      }`}
    >
      <div className="text-[14px] font-bold text-white truncate">
        <span className="lw-brand-font">LOOTWATCH</span> Active
      </div>
      <div className="text-[10.5px] font-medium text-slate-300 truncate">
        Press{' '}
        <span className="font-mono font-semibold" style={{ color: accent }}>
          {toggleHotkey}
        </span>{' '}
        for overlay{' '}
        <span className="text-slate-500 mx-1" aria-hidden="true">
          ·
        </span>{' '}
        <span className="font-mono font-semibold text-slate-100">Alt+K</span>{' '}
        for HUD mode
      </div>
    </div>
  );
}
