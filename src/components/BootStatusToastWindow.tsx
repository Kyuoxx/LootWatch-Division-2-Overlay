import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { isTauriRuntime } from '../lib/tauriOverlay';

interface BootStatusToastWindowProps {
  version?: string;
  toggleHotkey?: string;
  fullViewport?: boolean;
  autoFadeMs?: number;
  accentColor?: string;
  secondaryAccentColor?: string;
  baseColor?: string;
  scale?: number;
}

/**
 * Minimal top-left notification banner styled with the active LootWatch theme,
 * festive holiday dual-tone glow, and Scenesa logo font.
 */
export function BootStatusToastWindow({
  toggleHotkey = 'F9',
  fullViewport = false,
  autoFadeMs = 4500,
  accentColor,
  secondaryAccentColor,
  baseColor,
  scale = 1,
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
  const secondary = secondaryAccentColor || accent;
  const base = baseColor || '#0B0D12';

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        borderLeftColor: accent,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top left',
        background: `linear-gradient(125deg, color-mix(in srgb, ${accent} 18%, ${base}) 0%, ${base} 56%, color-mix(in srgb, ${secondary} 14%, ${base}) 100%)`,
        boxShadow: `0 12px 32px rgba(0,0,0,0.65), -2px 0 18px ${accent}44, inset 0 1px 0 ${secondary}33`,
      }}
      className={`${
        fullViewport ? 'w-screen h-screen' : 'w-[420px] h-[78px]'
      } relative border border-white/15 border-l-[4px] rounded-r-lg px-5 flex flex-col justify-center gap-1 select-none overflow-hidden ${
        exiting ? 'animate-reshade-out' : 'animate-reshade-in'
      }`}
    >
      <div className="text-[18px] font-bold text-white truncate tracking-wide">
        <span className="lw-brand-font">LOOTWATCH</span> Active
      </div>
      <div className="text-[11.5px] font-medium text-slate-300 truncate">
        Press{' '}
        <span className="font-mono font-bold" style={{ color: accent }}>
          {toggleHotkey}
        </span>{' '}
        for overlay{' '}
        <span className="text-slate-500 mx-1.5" aria-hidden="true">
          ·
        </span>{' '}
        <span className="font-mono font-bold text-slate-100">Alt+K</span>{' '}
        for HUD mode
      </div>
    </div>
  );
}
