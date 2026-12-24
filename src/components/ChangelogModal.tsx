import { X, ScrollText } from 'lucide-react';
import { CHANGELOG_RELEASES } from '../data';

interface ChangelogModalProps {
  onClose: () => void;
}

export function ChangelogModal({ onClose }: ChangelogModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
      className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-3.5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[390px] max-h-[84%] rounded-md bg-[#11141D] border border-white/15 shadow-2xl flex flex-col overflow-hidden animate-modal-in">
        <div className="h-[2px] w-full bg-[var(--accent-color)] shrink-0" />
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-[var(--accent-color)]" />
            <h2
              id="changelog-modal-title"
              className="text-sm font-bold text-white tracking-wide"
            >
              What&apos;s New in LootWatch
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close changelog"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hud-scroll p-4 space-y-4">
          {CHANGELOG_RELEASES.map((rel) => (
            <section key={rel.version} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[var(--accent-color)]">
                  {rel.version}
                </h3>
                <span className="font-mono text-[10px] text-slate-400">
                  {rel.date}
                </span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed list-disc pl-4">
                {rel.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="px-4 py-2.5 border-t border-white/10 bg-black/30 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded bg-[var(--accent-color)] text-black text-xs font-bold hover:brightness-110 transition-all"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
