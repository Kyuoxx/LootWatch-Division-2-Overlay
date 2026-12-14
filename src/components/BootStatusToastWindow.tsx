interface BootStatusToastWindowProps {
  toggleHotkey?: string;
  fullViewport?: boolean;
}

/**
 * Sleek 240x54 frameless always-on-top click-through boot notification shown at the
 * top-left corner of the primary monitor (x: 20, y: 20) whenever TheDivision2.exe boots.
 */
export function BootStatusToastWindow({
  toggleHotkey = 'F9',
  fullViewport = false,
}: BootStatusToastWindowProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullViewport ? 'w-screen h-screen' : 'w-[240px] h-[54px]'
      } bg-[#0D0F14] border border-white/12 border-l-[3px] border-l-[#FF6B00] rounded-r px-3 flex items-center gap-2.5 select-none overflow-hidden shadow-2xl`}
    >
      {/* Pulsing Online Status Dot */}
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
      </span>

      {/* Crisp SHD Emblem */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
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

      {/* Online Status Copy */}
      <div className="min-w-0 leading-tight">
        <div
          className="text-[12.5px] font-bold tracking-wide text-white truncate"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          LootWatch is Online
        </div>
        <div className="text-[10px] font-medium text-slate-400 truncate mt-0.5">
          Press{' '}
          <span className="font-mono font-semibold text-[#FF8C3A]">
            {toggleHotkey}
          </span>{' '}
          to toggle
        </div>
      </div>
    </div>
  );
}
