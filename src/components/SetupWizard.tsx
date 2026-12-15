import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FolderCheck,
  Power,
  MonitorPlay,
  Cloud,
  Users,
  Gamepad2,
  ArrowRight,
  Minus,
  X,
} from 'lucide-react';
import { getInstallPath, startWindowDragging } from '../lib/tauriOverlay';
import { resolveThemeAccent } from '../lib/themeAccents';
import type { AgentProfile, OverlaySettings } from '../types/lootwatch';

export const SETUP_COMPLETED_STORAGE_KEY = 'lootwatch_setup_completed';

interface SetupWizardProps {
  fullViewport?: boolean;
  settings: OverlaySettings;
  isLoggedIn: boolean;
  authLoading: boolean;
  syncError: string | null;
  profile: AgentProfile;
  onUpdateSettings: (patch: Partial<OverlaySettings>) => void;
  onToggleStartWithWindows: (
    enabled: boolean
  ) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
  onLinkDiscord: () => void;
  onComplete: () => void;
  onMinimize?: () => void;
  onClose?: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLElement>) => void;
}

function WizardSwitch({
  checked,
  disabled,
  ariaLabel,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  ariaLabel: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded border transition-colors disabled:opacity-50 ${
        checked
          ? 'bg-[var(--accent-color)] border-[var(--accent-color)]'
          : 'bg-black/50 border-white/15 hover:border-white/30'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-[2px] transition-transform duration-150 ${
          checked
            ? 'translate-x-[18px] bg-[#0F1117]'
            : 'translate-x-[2px] bg-slate-400'
        }`}
      />
    </button>
  );
}

export function SetupWizard({
  fullViewport = false,
  settings,
  isLoggedIn,
  authLoading,
  syncError,
  profile,
  onUpdateSettings,
  onToggleStartWithWindows,
  onLinkDiscord,
  onComplete,
  onMinimize,
  onClose,
  onMouseDownDrag,
}: SetupWizardProps) {
  const [installPath, setInstallPath] = useState<string>(
    'C:\\Program Files\\LootWatch'
  );
  const [autostartBusy, setAutostartBusy] = useState(false);
  const [autostartError, setAutostartError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getInstallPath().then((dir) => {
      if (active && dir) setInstallPath(dir);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleStartWithWindows = async (next: boolean) => {
    setAutostartBusy(true);
    setAutostartError(null);
    const res = await onToggleStartWithWindows(next);
    setAutostartBusy(false);
    if (!res.ok && res.error) {
      setAutostartError(res.error);
    }
  };

  const resolvedTheme = resolveThemeAccent(
    settings.themeAccent,
    settings.customThemeColor
  );
  const accentColor = resolvedTheme.hex;
  const discordLabel =
    profile.display_name || profile.username || 'Discord Agent';

  const outerStyle: React.CSSProperties = fullViewport
    ? ({
        ...resolvedTheme.cssVars,
        backgroundColor: '#0D0F14',
      } as React.CSSProperties)
    : ({
        ...resolvedTheme.cssVars,
        backgroundColor: '#0D0F14',
        width: '440px',
        maxWidth: 'calc(100vw - 32px)',
        height: '760px',
        maxHeight: 'calc(100vh - 32px)',
      } as React.CSSProperties);

  return (
    <div
      style={outerStyle}
      className={`relative flex flex-col overflow-hidden border border-white/12 text-slate-100 select-none ${
        fullViewport ? 'w-screen h-screen rounded-md' : 'rounded-md shadow-2xl'
      }`}
    >
      {/* Top 2px SHD Accent Edge */}
      <div
        className="h-[2px] w-full shrink-0"
        style={{ backgroundColor: accentColor }}
      />

      {/* Minimal Draggable Window Bar */}
      <header
        data-tauri-drag-region
        onMouseDown={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('button')) return;
          if (onMouseDownDrag) {
            onMouseDownDrag(e);
          } else {
            void startWindowDragging();
          }
        }}
        className="flex items-center justify-between gap-2 px-3 py-2 bg-[#090B10] border-b border-white/10 cursor-grab active:cursor-grabbing shrink-0"
      >
        <div
          data-tauri-drag-region
          className="flex items-center gap-2 pointer-events-none"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeDasharray="42 14"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="3.2" fill={accentColor} />
          </svg>
          <span
            className="text-xs font-bold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            LOOTWATCH SETUP
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize setup window"
              className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup window"
              className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-red-500/80 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Centered SHD Tactical Setup Body */}
      <div className="flex-1 min-h-0 overflow-y-auto hud-scroll px-5 py-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Header */}
          <div className="text-center space-y-1.5 pt-1">
            <div className="mx-auto w-11 h-11 rounded-md bg-[#141824] border border-[var(--accent-color)]/45 flex items-center justify-center">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7"
                aria-hidden="true"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="11.5"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="2.6"
                  strokeDasharray="54 18"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="16" r="4.2" fill={accentColor} />
              </svg>
            </div>
            <h1
              className="text-2xl font-bold tracking-wide text-white leading-none"
              style={{
                fontFamily: 'var(--font-display)',
                textWrap: 'balance',
              }}
            >
              WELCOME TO LOOTWATCH
            </h1>
            <p className="text-xs text-slate-400">Quick Agent Setup</p>
          </div>

          {/* 1. Install Location Summary */}
          <section
            aria-label="Install Location Summary"
            className="p-3 rounded bg-[#141824] border border-white/10 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                <FolderCheck
                  className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
                  aria-hidden="true"
                />
                <span>Install Location</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Installed &amp; Ready</span>
              </span>
            </div>
            <div
              title={installPath}
              className="px-2.5 py-1.5 rounded bg-[#0A0C12] border border-white/[0.07] font-mono text-[10.5px] text-slate-300 truncate"
            >
              {installPath}
            </div>
          </section>

          {/* 2. Startup & Game Launch Toggles */}
          <section
            aria-label="Startup and Game Launch Preferences"
            className="p-3 rounded bg-[#141824] border border-white/10 divide-y divide-white/[0.08]"
          >
            {/* Start with Windows (Default: OFF) */}
            <div className="flex items-start justify-between gap-3 pb-3">
              <div className="flex items-start gap-2 min-w-0">
                <Power
                  className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-white">
                    Start with Windows
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-snug">
                    Launch LootWatch silently in the System Tray when you sign in.
                  </p>
                  {autostartError && (
                    <p className="text-[10px] text-amber-300 pt-0.5">
                      {autostartError}
                    </p>
                  )}
                </div>
              </div>
              <WizardSwitch
                checked={settings.startWithWindows}
                disabled={autostartBusy}
                ariaLabel="Start with Windows"
                onChange={(next) => void handleToggleStartWithWindows(next)}
              />
            </div>

            {/* Auto-Open When The Division 2 Starts (Default: ON) */}
            <div className="flex items-start justify-between gap-3 pt-3">
              <div className="flex items-start gap-2 min-w-0">
                <MonitorPlay
                  className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-white">
                    Auto-Open When The Division 2 Starts
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-snug">
                    Detects{' '}
                    <span className="font-mono text-slate-300">
                      TheDivision2
                    </span>{' '}
                    via Steam &amp; Ubisoft Connect and surfaces the overlay automatically. Press{' '}
                    <span className="font-mono text-slate-200">
                      {settings.toggleHotkey}
                    </span>{' '}
                    anytime to toggle.
                  </p>
                  <p className="text-[10px] text-amber-300/90 leading-snug pt-0.5">
                    Out of the box, LootWatch uses zero RAM until Steam or Ubisoft Connect starts The Division 2, then exits automatically 3s after you quit.
                  </p>
                </div>
              </div>
              <WizardSwitch
                checked={settings.autoOpenOnGameStart}
                ariaLabel="Auto-Open When The Division 2 Starts"
                onChange={(next) =>
                  onUpdateSettings({ autoOpenOnGameStart: next })
                }
              />
            </div>
          </section>

          {/* 3. Link Discord Account */}
          <section
            aria-label="Discord Account Sync"
            className="p-3.5 rounded bg-[#141824] border border-white/10 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-white">
                Link Discord Account
              </div>
              <span className="text-[10px] text-slate-400">Optional</span>
            </div>

            {isLoggedIn ? (
              <div className="p-2.5 rounded bg-emerald-500/12 border border-emerald-500/40 flex items-center gap-2.5">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={discordLabel}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded object-cover border border-emerald-400/40 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
                    {discordLabel.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      Connected as {discordLabel}
                    </span>
                  </div>
                  <div className="text-[10px] text-emerald-200/80">
                    Builds, Wishlist, Friends &amp; Arcade synced via Supabase.
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex items-center gap-2">
                    <Cloud
                      className="w-3.5 h-3.5 text-[#7289DA] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Two-way Supabase cloud sync for Builds &amp; Wishlist
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users
                      className="w-3.5 h-3.5 text-[#7289DA] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Friends roster, Friend Codes &amp; 1-click Build Sharing
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Gamepad2
                      className="w-3.5 h-3.5 text-[#7289DA] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Live 8-Bit Queue Arcade challenges &amp; W/L records
                    </span>
                  </div>
                </div>

                {syncError && (
                  <p className="text-[10.5px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-2.5 py-1.5 leading-snug">
                    {syncError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={onLinkDiscord}
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 rounded text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028Z" />
                  </svg>
                  <span>
                    {authLoading
                      ? 'Opening Discord Sign-In...'
                      : 'Sign in with Discord'}
                  </span>
                </button>
              </>
            )}
          </section>
        </div>

        {/* Bottom Continue / Skip Actions */}
        <div className="pt-3 border-t border-white/10 flex items-center gap-2 shrink-0">
          {!isLoggedIn && (
            <button
              type="button"
              onClick={onComplete}
              className="px-3.5 py-2.5 rounded text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors whitespace-nowrap"
            >
              Skip for Now
            </button>
          )}
          <button
            type="button"
            onClick={onComplete}
            className="flex-1 py-2.5 px-4 rounded text-xs font-bold bg-[var(--accent-color)] hover:brightness-110 text-[#0F1117] transition flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>Continue to LootWatch</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
