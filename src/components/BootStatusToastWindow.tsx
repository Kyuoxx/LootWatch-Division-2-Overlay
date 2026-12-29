import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { isTauriRuntime } from '../lib/tauriOverlay';

interface BootStatusToastWindowProps {
  version?: string;
  toggleHotkey?: string;
  fullViewport?: boolean;
}

/**
 * Sleek 340×64 ReShade-style borderless, always-on-top, click-through top-left
 * notification banner (`label: 'reshade-banner'`) displayed at (x: 16, y: 16)
 * once The Division 2's main game window reaches its menu phase.
 * Slides in smoothly, stays visible for 6s, then slides/fades out before Rust destroys it.
 */
export function BootStatusToastWindow({
  version = '1.0.3',
  toggleHotkey = 'F9',
  fullViewport = false,
}: BootStatusToastWindowProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    void listen<boolean>('reshade-banner-exit', () => {
      if (!disposed) {
        setExiting(true);
      }
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  const cleanVersion = version.trim().replace(/^v/i, '') || '1.0.3';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullViewport ? 'w-screen h-screen' : 'w-[390px] h-[78px]'
      } relative bg-[#0B0D12]/97 border border-white/15 border-l-[4px] border-l-[#FF6B00] rounded-r-md px-4 flex items-center gap-3.5 select-none overflow-hidden shadow-2xl ${
        exiting ? 'animate-reshade-out' : 'animate-reshade-in'
      }`}
    >
      {/* Subtle SHD orange top-left accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#FF6B00]/22 to-transparent"
      />

      {/* Crisp SHD Emblem + Glowing Green Active Dot */}
      <div className="relative shrink-0 flex items-center justify-center w-10 h-10 rounded-md bg-white/[0.05] border border-white/12">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="#FF6B00"
            strokeWidth="2.3"
            strokeDasharray="42 14"
          />
          <circle cx="12" cy="12" r="3.2" fill="#FF6B00" />
        </svg>
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5"
        >
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)] ring-2 ring-[#0B0D12]" />
        </span>
      </div>

      {/* ReShade-style Two-Line Readout */}
      <div className="relative min-w-0 flex-1 leading-tight space-y-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)] shrink-0"
          />
          <div
            className="text-[15px] font-bold tracking-wide text-white truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            LootWatch v{cleanVersion} is Active
          </div>
        </div>
        <div className="text-[11px] font-medium text-slate-300 truncate">
          Press{' '}
          <span className="font-mono font-semibold text-[#FF8C3A]">
            {toggleHotkey}
          </span>{' '}
          to open overlay{' '}
          <span className="text-slate-500 mx-0.5" aria-hidden="true">
            •
          </span>{' '}
          <span className="font-mono font-semibold text-sky-300">Alt+K</span>{' '}
          for HUD mode
        </div>
      </div>
    </div>
  );
}
