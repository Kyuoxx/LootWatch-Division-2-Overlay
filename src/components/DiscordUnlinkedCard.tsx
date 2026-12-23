import { Cloud, UserCheck, Share2, X } from 'lucide-react';

interface DiscordUnlinkedCardProps {
  onLinkDiscord: () => void;
  loading?: boolean;
  error?: string | null;
}

const DISCORD_PERKS = [
  {
    icon: Cloud,
    title: 'Cross-device Wishlist & Build sync',
    detail: 'Two-way Supabase Realtime sync across Android, Web, and Windows Overlay.',
  },
  {
    icon: UserCheck,
    title: 'Customize Agent Profile showcase',
    detail: 'Set your Favorite Activity, Showcased Builds, and up to 4 Featured Items.',
  },
  {
    icon: Share2,
    title: 'Friend build sharing',
    detail: 'Add SHD squadmates and send loadouts directly via shared_builds.',
  },
];

export function DiscordLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
    </svg>
  );
}

/**
 * Exact Link Discord CTA + Unlinked Perks Info Card directly underneath whenever logged out.
 */
export function DiscordUnlinkedCard({
  onLinkDiscord,
  loading = false,
  error,
}: DiscordUnlinkedCardProps) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onLinkDiscord}
        disabled={loading}
        className="w-full py-2 px-3 rounded text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <DiscordLogoIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{loading ? 'Opening Discord OAuth...' : 'Link Discord'}</span>
      </button>

      {/* Unlinked Perks Info Card directly underneath Link Discord button */}
      <div className="p-2.5 rounded bg-[#141724] border border-[#5865F2]/30 space-y-2">
        <div className="text-[11px] font-semibold text-indigo-200">
          Why link your Discord account?
        </div>
        <div className="space-y-1.5">
          {DISCORD_PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div key={perk.title} className="flex items-start gap-2">
                <Icon
                  className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-white leading-tight">
                    {perk.title}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-snug">
                    {perk.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {error && (
          <p className="text-[10.5px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-2 py-1.5 leading-snug">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

interface DiscordStartupPromptModalProps {
  onLinkDiscord: () => void;
  onDismiss: () => void;
  loading?: boolean;
  error?: string | null;
}

/**
 * First-startup "Link Discord" recommendation pop-up inside the HUD.
 */
export function DiscordStartupPromptModal({
  onLinkDiscord,
  onDismiss,
  loading = false,
  error,
}: DiscordStartupPromptModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-discord-popup-title"
      className="absolute inset-0 z-40 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[360px] rounded-md bg-[#11141D] border border-white/15 shadow-2xl overflow-hidden animate-modal-in">
        <div className="h-[2px] w-full bg-[#5865F2]" />
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <DiscordLogoIcon className="w-4 h-4 text-[#5865F2]" />
            <h2
              id="link-discord-popup-title"
              className="text-sm font-bold text-white"
            >
              Link Discord Recommended
            </h2>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss Discord prompt"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            Sign in with Discord to unlock live two-way sync between your LootWatch
            Android app, Web app, and Windows Desktop Overlay.
          </p>

          <DiscordUnlinkedCard
            onLinkDiscord={onLinkDiscord}
            loading={loading}
            error={error}
          />

          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-1.5 text-[11px] font-medium text-slate-400 hover:text-white transition-colors"
          >
            Continue Offline for Now
          </button>
        </div>
      </div>
    </div>
  );
}
