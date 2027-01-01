import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
  Gamepad2,
  Minus,
  Moon,
  Palette,
  PanelLeft,
  PanelRight,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { getInstallPath, isTauriRuntime, startWindowDragging } from '../lib/tauriOverlay';
import {
  FACTION_THEME_PRESETS,
  isClassicDefaultTheme,
  resolveThemeAccent,
  setClassicDefaultTheme,
} from '../lib/themeAccents';
import {
  readDockWidth,
  readOverlayAnchor,
  saveOverlayAnchor,
  type OverlayAnchor,
} from '../lib/uiCustomization';
import { FactionAmbientLayer } from './FactionAmbientLayer';
import type { AgentProfile, OverlaySettings } from '../types/lootwatch';

export const SETUP_COMPLETED_STORAGE_KEY = 'lootwatch_setup_completed';
const UBI_NAME_STORAGE_KEY = 'lootwatch_ubisoft_connect_name_v1';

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

const DISCORD_SVG = (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4 fill-current shrink-0"
    aria-hidden="true"
  >
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028Z" />
  </svg>
);

const STEPS = [
  { id: 0, label: 'Account' },
  { id: 1, label: 'Location' },
  { id: 2, label: 'Position' },
  { id: 3, label: 'Theme' },
  { id: 4, label: 'Install' },
] as const;

export function SetupWizard({
  fullViewport = false,
  settings,
  isLoggedIn,
  authLoading,
  syncError,
  profile,
  onUpdateSettings,
  onLinkDiscord,
  onComplete,
  onMinimize,
  onClose,
  onMouseDownDrag,
}: SetupWizardProps) {
  const [step, setStep] = useState(0);
  const [anchor, setAnchor] = useState<OverlayAnchor>(() => readOverlayAnchor());
  const [classicMode, setClassicMode] = useState<boolean>(() => isClassicDefaultTheme());
  const [installPath, setInstallPath] = useState<string>('C:\\Program Files\\LootWatch');
  const [browsingFolder, setBrowsingFolder] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void getInstallPath().then((dir) => {
      if (active && dir) setInstallPath(dir);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleBrowseFolder = async () => {
    if (!isTauriRuntime()) return;
    setBrowsingFolder(true);
    setInstallError(null);
    try {
      const picked = await invoke<string | null>('browse_install_folder', {
        initialPath: installPath,
      });
      if (picked) {
        const finalPath = picked.toLowerCase().endsWith('lootwatch')
          ? picked
          : `${picked.replace(/[\\/]+$/, '')}\\LootWatch`;
        setInstallPath(finalPath);
      }
    } catch (err) {
      setInstallError(String(err));
    } finally {
      setBrowsingFolder(false);
    }
  };

  const handleInstallAndLaunch = async () => {
    if (!isTauriRuntime()) {
      onComplete();
      return;
    }
    setInstalling(true);
    setInstallError(null);
    try {
      await invoke<string>('install_lootwatch_to_dir', { targetDir: installPath });
      onComplete();
    } catch (err) {
      setInstallError(String(err));
    } finally {
      setInstalling(false);
    }
  };
  const [ubiName, setUbiName] = useState<string>(() => {
    try {
      return localStorage.getItem(UBI_NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const resolvedTheme = resolveThemeAccent(
    settings.themeAccent,
    settings.customThemeColor,
    false,
    null,
    settings.colorMode ?? 'dark'
  );
  const discordLabel = profile.display_name || profile.username || 'Discord Agent';
  const activeThemeLabel = classicMode
    ? 'Default (Classic Clean)'
    : FACTION_THEME_PRESETS.find((t) => t.id === settings.themeAccent)?.label || 'SHD Agent';

  const handleSelectAnchor = (next: OverlayAnchor) => {
    setAnchor(next);
    saveOverlayAnchor(next);
    if (isTauriRuntime()) {
      void invoke('snap_overlay_to_anchor', {
        anchor: next,
        widthOverride: readDockWidth(),
      }).catch(() => {});
    }
  };

  const handleSaveUbiName = (val: string) => {
    setUbiName(val);
    try {
      if (val.trim()) {
        localStorage.setItem(UBI_NAME_STORAGE_KEY, val.trim());
      } else {
        localStorage.removeItem(UBI_NAME_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  };

  const outerStyle: React.CSSProperties = fullViewport
    ? ({
        ...resolvedTheme.cssVars,
        borderColor: resolvedTheme.borderColor,
      } as React.CSSProperties)
    : ({
        ...resolvedTheme.cssVars,
        borderColor: resolvedTheme.borderColor,
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
        height: '620px',
        maxHeight: 'calc(100vh - 32px)',
      } as React.CSSProperties);

  return (
    <div
      data-faction={classicMode ? 'classic' : settings.themeAccent}
      style={outerStyle}
      className={`hud-theme-shell relative flex flex-col overflow-hidden border text-slate-100 select-none ${
        settings.colorMode === 'light' ? 'hud-light' : ''
      } ${fullViewport ? 'w-screen h-screen rounded-r-2xl rounded-l-none border-l-0' : 'rounded-xl shadow-2xl'}`}
    >
      <FactionAmbientLayer
        faction={classicMode ? 'classic' : settings.themeAccent}
        disabled={settings.colorMode === 'light' || classicMode}
      />

      {/* Top Draggable Bar */}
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
        className="relative z-10 flex items-center justify-between gap-2 px-4 py-3 cursor-grab active:cursor-grabbing shrink-0"
      >
        <div data-tauri-drag-region className="pointer-events-none leading-none">
          <div
            className="text-[28px] tracking-[0.06em] text-white"
            style={{
              fontFamily: '"Scenesa", var(--font-display), sans-serif',
              textShadow: '0 2px 6px rgba(0,0,0,0.85)',
            }}
          >
            LOOTWATCH
          </div>
          <div className="text-[9px] font-semibold tracking-[0.18em] uppercase text-[var(--accent-color)] mt-0.5">
            First-Time Setup
          </div>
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

      {/* Step Progress Bar */}
      <div className="relative z-10 px-5 py-2.5 border-b border-white/10 flex items-center gap-2 shrink-0 bg-black/20">
        {STEPS.map((s, idx) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex-1 flex items-center gap-1.5 text-[10.5px] font-semibold transition-colors ${
                active
                  ? 'text-[var(--accent-color)]'
                  : done
                    ? 'text-emerald-400'
                    : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[9.5px] font-bold border shrink-0 ${
                  active
                    ? 'bg-[var(--accent-color)] text-[#0D0F14] border-[var(--accent-color)]'
                    : done
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-black/40 text-slate-500 border-white/15'
                }`}
              >
                {done ? '✓' : idx + 1}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto hud-scroll px-5 py-5 flex flex-col justify-center">
        {/* STEP 1: Discord + Ubisoft Connect Name */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
                LINK YOUR AGENT IDENTITY
              </h2>
              <p className="text-[11px] text-slate-400">
                Sign in with Discord for cloud sync &amp; friends, and enter your Ubisoft Connect name for live squad tracking.
              </p>
            </div>

            {/* Discord Card with real #5865F2 SVG Logo */}
            <div className="p-3.5 rounded-lg bg-black/35 border border-white/12 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <span className="w-7 h-7 rounded-md bg-[#5865F2] text-white flex items-center justify-center shrink-0">
                    {DISCORD_SVG}
                  </span>
                  <span>Discord Account</span>
                </div>
                <span className="text-[10px] text-slate-400">Optional</span>
              </div>

              {isLoggedIn ? (
                <div className="p-2.5 rounded bg-emerald-500/12 border border-emerald-500/40 flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-emerald-300 truncate">
                      Connected as {discordLabel}
                    </div>
                    <div className="text-[10px] text-emerald-200/75">
                      Builds, wishlist, friends &amp; arcade synced.
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {syncError && (
                    <p className="text-[10.5px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-2.5 py-1.5">
                      {syncError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={onLinkDiscord}
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 rounded-md text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {DISCORD_SVG}
                    <span>{authLoading ? 'Opening Discord…' : 'Sign in with Discord'}</span>
                  </button>
                </>
              )}
            </div>

            {/* Ubisoft Connect Name */}
            <div className="p-3.5 rounded-lg bg-black/35 border border-white/12 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Gamepad2 className="w-4 h-4 text-[var(--accent-color)] shrink-0" />
                <span>Ubisoft Connect Name</span>
              </div>
              <input
                type="text"
                value={ubiName}
                onChange={(e) => handleSaveUbiName(e.target.value)}
                placeholder="Enter your exact in-game Ubisoft name"
                className="w-full px-3 py-2 rounded-md bg-[#0A0C12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
              />
              <p className="text-[10px] text-slate-400">
                Used to detect when friends join your squad on Discord. You can edit it anytime in Settings → Discord.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: Install Location Picker (Native Windows Browse Dialog) */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                <FolderOpen className="w-4 h-4 text-[var(--accent-color)]" />
                <span>CHOOSE INSTALL LOCATION</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Pick any drive or folder where LootWatch and the background game watcher should be installed.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-black/35 border border-white/12 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={installPath}
                  onChange={(e) => setInstallPath(e.target.value)}
                  placeholder="C:\Program Files\LootWatch"
                  className="flex-1 min-w-0 px-3 py-2 rounded-md bg-[#0A0C12] border border-white/15 font-mono text-[11px] text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
                <button
                  type="button"
                  disabled={browsingFolder}
                  onClick={() => void handleBrowseFolder()}
                  className="px-3.5 py-2 rounded-md bg-[var(--accent-color)] hover:brightness-110 text-[#0D0F14] text-xs font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>{browsingFolder ? 'Opening…' : 'Browse'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-slate-400">Quick Picks:</span>
                {['C:\\Program Files\\LootWatch', 'D:\\APPS\\LootWatch', 'D:\\Games\\LootWatch'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setInstallPath(preset)}
                    className={`px-2 py-1 rounded border font-mono text-[9.5px] transition-colors ${
                      installPath.toLowerCase() === preset.toLowerCase()
                        ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-white'
                        : 'bg-white/[0.04] border-white/12 text-slate-300 hover:text-white'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {installError && (
                <p className="text-[10.5px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded px-2.5 py-1.5">
                  {installError}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Overlay Position */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
                CHOOSE OVERLAY POSITION
              </h2>
              <p className="text-[11px] text-slate-400">
                Pick which edge of your screen LootWatch docks flush against. Clicking either option previews it live.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'top-left' as const, label: 'Left Dock', desc: 'Nav rail on the left edge, panels open right.', icon: PanelLeft },
                  { id: 'top-right' as const, label: 'Right Dock', desc: 'Nav rail mirrored right, panels open left.', icon: PanelRight },
                ]
              ).map((opt) => {
                const active = anchor === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectAnchor(opt.id)}
                    className={`p-4 rounded-lg border text-left space-y-2.5 transition-all ${
                      active
                        ? 'bg-[var(--accent-color)]/16 border-[var(--accent-color)] shadow-lg'
                        : 'bg-black/35 border-white/12 hover:border-white/30'
                    }`}
                  >
                    <div className="h-20 rounded bg-[#080A0F] border border-white/10 relative overflow-hidden">
                      <div
                        className={`absolute top-1 bottom-1 w-10 rounded-sm border transition-colors ${
                          opt.id === 'top-left' ? 'left-1' : 'right-1'
                        } ${
                          active
                            ? 'bg-[var(--accent-color)]/35 border-[var(--accent-color)]'
                            : 'bg-white/10 border-white/25'
                        }`}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Icon className="w-4 h-4 text-[var(--accent-color)]" />
                      <span>{opt.label}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Choose Your Theme */}
        {step === 3 && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-1.5" style={{ fontFamily: 'var(--font-display)' }}>
                  <Palette className="w-4 h-4 text-[var(--accent-color)]" />
                  <span>CHOOSE YOUR THEME</span>
                </h2>
                <p className="text-[11px] text-slate-400">
                  Preview each faction&apos;s gradient and ambient background live.
                </p>
              </div>
              <button
                type="button"
                aria-label="Toggle Dark or Light Mode"
                onClick={() =>
                  onUpdateSettings({
                    colorMode: settings.colorMode === 'light' ? 'dark' : 'light',
                  })
                }
                className="px-2 py-1.5 rounded border border-white/15 bg-black/35 hover:bg-white/10 flex items-center gap-1.5 shrink-0"
              >
                <Moon className={`w-3.5 h-3.5 ${(settings.colorMode ?? 'dark') === 'dark' ? 'text-[var(--accent-color)]' : 'text-slate-500'}`} />
                <Sun className={`w-3.5 h-3.5 ${settings.colorMode === 'light' ? 'text-amber-300' : 'text-slate-500'}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setClassicDefaultTheme(true);
                setClassicMode(true);
                window.dispatchEvent(new Event('lootwatch-ui-custom-changed'));
                onUpdateSettings({ themeAccent: 'shd-orange', festiveTheme: false });
              }}
              className={`w-full px-3 py-2 rounded-md border flex items-center justify-between text-xs font-semibold transition-colors ${
                classicMode
                  ? 'bg-[#0D0F14] border-[#FF6B00] text-white'
                  : 'bg-black/30 border-white/12 text-slate-300 hover:border-white/30'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-xs bg-[#0D0F14] border border-white/20 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />
                </span>
                <span>Default (Classic Clean)</span>
              </span>
              <span className="font-mono text-[9.5px] text-slate-400">No effects</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              {FACTION_THEME_PRESETS.map((theme) => {
                const active = !classicMode && settings.themeAccent === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setClassicDefaultTheme(false);
                      setClassicMode(false);
                      window.dispatchEvent(new Event('lootwatch-ui-custom-changed'));
                      onUpdateSettings({ themeAccent: theme.id, festiveTheme: false });
                    }}
                    className={`px-2.5 py-2 rounded-md border flex items-center gap-2 text-[11px] font-medium transition-colors text-left ${
                      active
                        ? 'bg-white/[0.1] border-[var(--accent-color)] text-white font-semibold'
                        : 'bg-black/30 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-xs shrink-0 border border-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${theme.hex} 0%, ${theme.secondaryHex} 55%, ${theme.baseHex} 100%)`,
                      }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Ready to Install & Launch */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="text-center space-y-1.5">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/45 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
                ALL SET, AGENT
              </h2>
              <p className="text-[11px] text-slate-400">
                LootWatch automatically opens when The Division 2 starts and closes cleanly when you exit.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-black/35 border border-white/12 divide-y divide-white/[0.08] text-xs">
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Discord</span>
                <span className="font-semibold text-white">
                  {isLoggedIn ? discordLabel : 'Skipped'}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Ubisoft Connect</span>
                <span className="font-semibold text-white">{ubiName.trim() || 'Not set'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Position</span>
                <span className="font-semibold text-white">
                  {anchor === 'top-right' ? 'Right Dock' : 'Left Dock'}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Theme</span>
                <span className="font-semibold text-[var(--accent-color)]">{activeThemeLabel}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Hotkeys</span>
                <span className="font-mono text-[11px] text-slate-200">
                  {settings.toggleHotkey} toggle · Alt+K lock
                </span>
              </div>
              <div className="py-2 space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Install Folder</span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[10px] font-semibold text-[var(--accent-color)] hover:underline"
                  >
                    Change
                  </button>
                </div>
                <div className="font-mono text-[10.5px] text-slate-200 truncate" title={installPath}>
                  {installPath}
                </div>
              </div>
              {installError && (
                <div className="py-2 text-[10.5px] text-rose-300">
                  {installError}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Step Navigation */}
      <div className="relative z-10 px-5 py-3 border-t border-white/10 bg-black/25 flex items-center justify-between gap-2 shrink-0">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="px-3.5 py-2 rounded-md text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="px-5 py-2 rounded-md text-xs font-bold bg-[var(--accent-color)] hover:brightness-110 text-[#0D0F14] transition flex items-center gap-1.5"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={installing}
            onClick={() => void handleInstallAndLaunch()}
            className="px-5 py-2 rounded-md text-xs font-bold bg-[var(--accent-color)] hover:brightness-110 text-[#0D0F14] transition flex items-center gap-1.5 disabled:opacity-60"
          >
            <span>{installing ? 'Installing…' : 'Install & Launch LootWatch'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
