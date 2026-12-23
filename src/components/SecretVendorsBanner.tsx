import { useEffect, useState } from 'react';
import { Store, MapPin, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { Division2AutoIcon } from './Division2AutoIcon';
import { getSecretVendorsState } from '../lib/secretVendors';
import type { CatalogCategory, VendorEntry, VendorItem } from '../types/lootwatch';

interface SecretVendorsBannerProps {
  vendors: VendorEntry[];
  vendorUsedFallback: boolean;
  compact: boolean;
  isOverlayVisible?: boolean;
}

function inferVendorIconCategory(item: VendorItem): CatalogCategory {
  if (item.rarity === 'Exotic') return 'exotic';
  if (item.rarity === 'Gear Set') return 'gear_set';
  if (item.rarity === 'Mod') return 'gear_mod';
  if (item.slot.toLowerCase().includes('cache')) return 'cache';
  if (
    item.slot.toLowerCase().includes('rifle') ||
    item.slot.toLowerCase().includes('smg') ||
    item.slot.toLowerCase().includes('shotgun') ||
    item.slot.toLowerCase().includes('lmg') ||
    item.slot.toLowerCase().includes('pistol')
  ) {
    return 'weapon';
  }
  if (item.rarity === 'Named') return 'named_gear';
  return 'brand';
}

export function SecretVendorsBanner({
  vendors,
  vendorUsedFallback,
  compact,
  isOverlayVisible = true,
}: SecretVendorsBannerProps) {
  const [now, setNow] = useState(() => new Date());
  const [docVisible, setDocVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const [activeVendor, setActiveVendor] = useState<'cassie' | 'danny'>('cassie');
  const [isExpanded, setIsExpanded] = useState(false);
  const [previewClosedStock, setPreviewClosedStock] = useState(false);

  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState === 'visible';
      setDocVisible(visible);
      if (visible) setNow(new Date());
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const isRunning = isOverlayVisible && docVisible;

  useEffect(() => {
    if (!isRunning) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const state = getSecretVendorsState(now, vendors, vendorUsedFallback);
  const selectedItems =
    activeVendor === 'cassie' ? state.cassieItems : state.dannyItems;
  const selectedLocation =
    activeVendor === 'cassie' ? state.cassieLocation : state.dannyLocation;

  // COMPACT CLOSED STATE (with optional expandable stock preview)
  if (!state.isOpen) {
    return (
      <section
        aria-label="Secret Vendors Countdown"
        className="rounded bg-[#131722] border border-white/10 overflow-hidden"
      >
        <div className="px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Store className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-white truncate">
                  Cassie Mendoza &amp; Danny Weaver
                </span>
                <span className="px-1.5 py-0.5 rounded bg-rose-500/18 border border-rose-500/40 text-[9px] font-mono font-bold uppercase tracking-wider text-rose-300 shrink-0">
                  CLOSED
                </span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                Restocking · {state.windowLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/12 border border-amber-500/35 text-[10.5px] font-mono tabular-nums text-amber-300">
              <Clock className="w-2.5 h-2.5" aria-hidden="true" />
              <span>{state.countdownFormatted}</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewClosedStock((v) => !v)}
              aria-label="Toggle upcoming vendor stock preview"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
            >
              {previewClosedStock ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {previewClosedStock && (
          <div className="px-2.5 pb-2.5 pt-1.5 border-t border-white/[0.07] space-y-1.5 text-[10px] text-slate-300 animate-accordion-in">
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3 h-3 text-[var(--accent-color)] shrink-0 mt-0.5" />
              <span>{state.snitchTip}</span>
            </div>
            <div className="text-slate-400">
              Next 24h open window starts automatically when the countdown reaches 00:00:00 (24h open / 32h closed cycle).
            </div>
          </div>
        )}
      </section>
    );
  }

  // HIGHLIGHTED ACTIVE BANNER WHEN CASSIE & DANNY ARE OPEN (COLLAPSIBLE, DEFAULT COLLAPSED)
  return (
    <section
      aria-label="Secret Vendors Active — Cassie Mendoza & Danny Weaver"
      className="rounded bg-gradient-to-br from-[#23180E] via-[#171622] to-[#111520] border border-[var(--accent-color)]/60 overflow-hidden"
    >
      {/* Top Active Header & Live Close Countdown (Click to expand/collapse) */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        aria-expanded={isExpanded}
        aria-label={
          isExpanded
            ? 'Collapse Secret Vendors Active details'
            : 'Expand Secret Vendors Active details'
        }
        className={`w-full text-left px-2.5 py-2 bg-[var(--accent-color)]/14 hover:bg-[var(--accent-color)]/20 transition-colors flex items-center justify-between gap-2 ${
          isExpanded ? 'border-b border-[var(--accent-color)]/30' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Store
            className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[11px] font-bold text-white truncate">
                Secret Vendors Active
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-[8.5px] font-mono font-bold uppercase tracking-wider text-emerald-300 shrink-0">
                OPEN
              </span>
            </div>
            {isExpanded && (
              <div className="text-[9.5px] text-amber-200/85 truncate mt-0.5">
                Cassie Mendoza &amp; Danny Weaver · {state.windowLabel}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono tabular-nums text-amber-200/90 whitespace-nowrap">
            Closes in{' '}
            <strong className="text-[var(--accent-color)] font-bold">
              {state.countdownFormatted}
            </strong>
          </span>
          <span className="p-0.5 rounded text-amber-200/80">
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </span>
        </div>
      </button>

      {isExpanded && (
        <div className="animate-accordion-in">
          {/* Vendor Switcher (Cassie Mendoza / Danny Weaver) */}
          <div className="px-2.5 pt-2 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveVendor('cassie')}
              className={`flex-1 py-1 px-2 rounded text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                activeVendor === 'cassie'
                  ? 'bg-[var(--accent-color)] text-[#0F1117]'
                  : 'bg-white/[0.06] text-slate-300 hover:text-white'
              }`}
            >
              Cassie Mendoza ({state.cassieItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveVendor('danny')}
              className={`flex-1 py-1 px-2 rounded text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                activeVendor === 'danny'
                  ? 'bg-[var(--accent-color)] text-[#0F1117]'
                  : 'bg-white/[0.06] text-slate-300 hover:text-white'
              }`}
            >
              Danny Weaver ({state.dannyItems.length})
            </button>
          </div>

          {/* Where They Are (D.C. Location + Snitch Tip) */}
          <div className="px-2.5 pt-2">
            <div className="p-2 rounded bg-black/35 border border-white/[0.08] space-y-1">
              <div className="flex items-start gap-1.5 text-[10.5px]">
                <MapPin
                  className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[9.5px] text-slate-400 font-medium">
                    Where They Are (Washington D.C.)
                  </div>
                  <div className="text-white font-medium leading-snug">
                    {selectedLocation}
                  </div>
                </div>
              </div>
              <div className="text-[9.5px] text-slate-400 pl-5 leading-snug">
                {state.snitchTip}
              </div>
            </div>
          </div>

          {/* What They Are Selling */}
          <div className="p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span className="font-semibold text-slate-200">
                What {activeVendor === 'cassie' ? 'Cassie' : 'Danny'} Is Selling
              </span>
              <span>
                {activeVendor === 'cassie' ? 'E-Credits' : 'Textiles'}
              </span>
            </div>

            <div className="space-y-1.5">
              {selectedItems.map((item) => (
                <div
                  key={item.id}
                  className={`${
                    compact ? 'p-1.5' : 'p-2'
                  } rounded bg-[#0E111A]/90 border border-white/[0.08] flex items-start gap-2`}
                >
                  <Division2AutoIcon
                    name={item.name}
                    category={inferVendorIconCategory(item)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-semibold truncate ${
                          item.rarity === 'Exotic'
                            ? 'text-orange-300'
                            : item.rarity === 'Named'
                            ? 'text-amber-300'
                            : item.rarity === 'Gear Set'
                            ? 'text-emerald-300'
                            : 'text-white'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="text-[9.5px] font-mono tabular-nums text-slate-300 shrink-0">
                        {item.price}
                      </span>
                    </div>
                    <div className="text-[9.5px] text-slate-400 truncate">
                      {item.rarity} · {item.slot}
                    </div>
                    <div className="text-[10px] text-slate-300 leading-snug mt-0.5">
                      {item.rolls}
                    </div>
                    {item.talent && (
                      <div className="text-[9.5px] text-sky-300 mt-0.5 truncate">
                        Talent: {item.talent}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
