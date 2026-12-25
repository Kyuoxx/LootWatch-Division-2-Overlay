import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Pin,
  PinOff,
  Minus,
  X,
  Clock,
  Users,
  Trophy,
  CheckSquare,
  Square,
  ShieldAlert,
  Wrench,
  Eye,
  Compass,
  KeyRound,
  MapPin,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  setCurrentWindowAlwaysOnTop,
  setWindowOpacity,
  startWindowDragging,
} from '../lib/tauriOverlay';
import { resolveThemeAccent } from '../lib/themeAccents';
import { getShortSectionLabel, type WalkthroughGuide } from '../data/walkthroughs';
import { findWalkthroughHeroImage } from '../data/walkthroughHeroImages';
import { findHunterGuideImages } from '../data/hunterGuideImages';
import type { ThemeAccentId } from '../types/lootwatch';

interface WalkthroughPopoutWindowProps {
  guide: WalkthroughGuide;
  completedIds: Set<string>;
  onToggleCompleted: (id: string) => void;
  embedded?: boolean;
  fullViewport?: boolean;
  initialOpacity?: number;
  themeAccent?: ThemeAccentId;
  customThemeColor?: string;
  isPinnedOverride?: boolean;
  onTogglePinOverride?: () => void;
  onOpacityChange?: (opacity: number) => void;
  onPullOutMiniWalkthrough?: (
    guide: WalkthroughGuide,
    sectionId?: string,
    stepId?: string
  ) => void;
  onMinimize?: () => void;
  onClose: () => void;
  onMouseDownDrag?: (e: React.MouseEvent<HTMLElement>) => void;
  onPinStateChange?: (pinned: boolean) => void;
}

export function WalkthroughPopoutWindow({
  guide,
  completedIds,
  onToggleCompleted,
  embedded = false,
  fullViewport = false,
  initialOpacity = 0.92,
  themeAccent = 'shd-orange',
  customThemeColor,
  isPinnedOverride,
  onTogglePinOverride,
  onOpacityChange,
  onPullOutMiniWalkthrough,
  onMinimize,
  onClose,
  onMouseDownDrag,
  onPinStateChange,
}: WalkthroughPopoutWindowProps) {
  const [localPinned, setLocalPinned] = useState(true);
  const [opacity, setOpacity] = useState(() =>
    Math.min(1, Math.max(0.4, initialOpacity))
  );
  const [focusedSectionId, setFocusedSectionId] = useState<string>('all');
  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);

  useEffect(() => {
    setFocusedSectionId('all');
    setFocusedStepId(null);
  }, [guide.id]);

  const isPinned = isPinnedOverride ?? localPinned;

  // Apply OS-level layered window opacity (SetLayeredWindowAttributes) when standalone
  useEffect(() => {
    if (!fullViewport || embedded) return;
    void setWindowOpacity(opacity);
  }, [embedded, fullViewport, opacity]);

  const resolvedTheme = resolveThemeAccent(themeAccent, customThemeColor);
  const accentColor = resolvedTheme.hex;

  const handleTogglePin = async () => {
    if (onTogglePinOverride) {
      onTogglePinOverride();
      return;
    }
    const nextPinned = !localPinned;
    setLocalPinned(nextPinned);
    onPinStateChange?.(nextPinned);
    await setCurrentWindowAlwaysOnTop(nextPinned);
  };

  const isHunterGuide = guide.category === 'hunter';

  const totalChecklist = isHunterGuide ? guide.checklistItems.length : 0;
  const doneChecklist = isHunterGuide
    ? guide.checklistItems.filter((item) => completedIds.has(item.id)).length
    : 0;

  const allStepIds = isHunterGuide
    ? guide.sections.flatMap((s) => s.steps.map((st) => st.id))
    : [];
  const doneSteps = isHunterGuide
    ? allStepIds.filter((id) => completedIds.has(id)).length
    : 0;

  const categoryLabel =
    guide.category === 'incursion'
      ? 'Incursion Guide'
      : guide.category === 'raid'
        ? '8-Player Raid Guide'
        : 'Secret Hunter Guide';

  return (
    <div
      className={`flex flex-col overflow-hidden transition-colors ${
        embedded
          ? 'w-full h-full'
          : fullViewport
            ? 'w-screen h-screen rounded-none border box-border'
            : 'w-[760px] max-w-[calc(100vw-24px)] h-[680px] max-h-[calc(100vh-24px)] rounded-md border shadow-2xl'
      } ${!embedded && !isPinned ? 'border-white/15' : ''}`}
      style={
        embedded
          ? ({
              ...resolvedTheme.cssVars,
              backgroundColor: '#0D0F14',
            } as React.CSSProperties)
          : ({
              ...resolvedTheme.cssVars,
              ...(isPinned ? { borderColor: resolvedTheme.borderColor } : {}),
              backgroundColor: fullViewport
                ? '#0D0F14'
                : `rgba(13, 15, 20, ${opacity})`,
            } as React.CSSProperties)
      }
    >
      {/* Top 2px Tactical Accent Edge (when standalone) */}
      {!embedded && (
        <div
          className="h-[2px] w-full shrink-0 transition-colors"
          style={{ backgroundColor: isPinned ? accentColor : 'rgba(148,163,184,0.35)' }}
        />
      )}

      {/* Header — clean matching bar when embedded; full draggable controls when popped out */}
      <header
        data-tauri-drag-region={!embedded ? '' : undefined}
        onMouseDown={
          embedded
            ? undefined
            : (e) => {
                const target = e.target as HTMLElement;
                if (target.closest('button') || target.closest('input')) return;
                if (onMouseDownDrag) {
                  onMouseDownDrag(e);
                } else {
                  void startWindowDragging();
                }
              }
        }
        className={`flex items-center justify-between gap-2 px-3 py-2 bg-[#11141E] border-b border-white/10 select-none shrink-0 ${
          embedded ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Compass
            className="w-4 h-4 text-[var(--accent-color)] shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[12px] font-bold text-white truncate">
              {guide.title}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {categoryLabel} · {guide.area}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!embedded && (
            <>
              {/* Always-on-Top Pin Toggle */}
              <button
                type="button"
                onClick={() => void handleTogglePin()}
                title={
                  isPinned
                    ? 'Pinned Always on Top above The Division 2 — click to unpin'
                    : 'Unpinned (Normal Auto-Hide) — click to pin above game'
                }
                aria-pressed={isPinned}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                  isPinned
                    ? 'bg-[#FF6B00]/20 text-[#FF8C3A] border-[#FF6B00]/65 hover:bg-[#FF6B00]/30'
                    : 'bg-white/[0.05] text-slate-400 border-white/12 hover:text-white hover:bg-white/10'
                }`}
              >
                {isPinned ? (
                  <>
                    <Pin className="w-3 h-3 text-[#FF6B00] shrink-0" aria-hidden="true" />
                    <span>Pinned</span>
                  </>
                ) : (
                  <>
                    <PinOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Pin</span>
                  </>
                )}
              </button>

              {onMinimize && (
                <button
                  type="button"
                  onClick={onMinimize}
                  aria-label="Minimize guide"
                  className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                title="Back to Walkthroughs and restore overlay width"
                aria-label="Back to Walkthroughs"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-white/25 bg-white/[0.08] hover:bg-white/15 text-[11px] font-semibold text-slate-100 whitespace-nowrap transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Back</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            title="Close Walkthrough Guide"
            aria-label="Close Walkthrough Guide"
            className={
              embedded
                ? 'p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer'
                : 'inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-400/75 bg-rose-500/25 hover:bg-rose-500 text-rose-100 hover:text-white text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer'
            }
          >
            <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {!embedded && <span>Close</span>}
          </button>
        </div>
      </header>

      {/* Compact Opacity Control (standalone only) & Live Progress Strip */}
      <div className="px-3 py-1.5 bg-[#0E1118]/90 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        {!embedded ? (
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="walkthrough-opacity-slider" className="text-[10px] text-slate-400 shrink-0">
              Opacity
            </label>
            <input
              id="walkthrough-opacity-slider"
              type="range"
              min={40}
              max={100}
              step={2}
              value={Math.round(opacity * 100)}
              onChange={(e) => {
                const nextOp = Number(e.target.value) / 100;
                setOpacity(nextOp);
                onOpacityChange?.(nextOp);
              }}
              className="w-24 accent-[#FF6B00] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-[10px] text-slate-200 w-8">
              {Math.round(opacity * 100)}%
            </span>
          </div>
        ) : (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
            {categoryLabel}
          </span>
        )}

        {isHunterGuide ? (
          <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-slate-300 shrink-0">
            <span className={doneChecklist === totalChecklist ? 'text-emerald-400 font-semibold' : ''}>
              {doneChecklist}/{totalChecklist} Masks
            </span>
            <span className="text-slate-600">·</span>
            <span>
              {doneSteps}/{allStepIds.length} Steps
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
            <span>{guide.playerCount}</span>
            <span className="text-slate-600">·</span>
            <span>{guide.sections.length} Encounters</span>
          </div>
        )}
      </div>

        {/* Sticky Segmented Encounter / Step Bar */}
        {guide.sections.length > 0 && (
          <div className="px-3.5 py-1.5 bg-[#0B0E15]/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1 min-w-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 mr-1">
                <Layers className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                <span>{guide.sections.length > 1 ? 'Encounter:' : 'Step:'}</span>
              </span>

              {guide.sections.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedSectionId('all');
                      setFocusedStepId(null);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                      focusedSectionId === 'all'
                        ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)]'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                    }`}
                  >
                    All ({guide.sections.length})
                  </button>
                  {guide.sections.map((sec, idx) => {
                    const active = focusedSectionId === sec.id;
                    return (
                      <button
                        key={`${sec.id}-tab`}
                        type="button"
                        onClick={() => {
                          setFocusedSectionId(sec.id);
                          setFocusedStepId(null);
                        }}
                        title={sec.title}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                          active
                            ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/65'
                            : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {getShortSectionLabel(sec, idx)}
                      </button>
                    );
                  })}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setFocusedStepId(null)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                      !focusedStepId
                        ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)]'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                    }`}
                  >
                    All ({guide.sections[0].steps.length})
                  </button>
                  {guide.sections[0].steps.map((st, sIdx) => {
                    const active = focusedStepId === st.id;
                    const done = isHunterGuide && completedIds.has(st.id);
                    return (
                      <button
                        key={`${st.id}-tab`}
                        type="button"
                        onClick={() =>
                          setFocusedStepId((prev) => (prev === st.id ? null : st.id))
                        }
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
                          active
                            ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/65'
                            : done
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {sIdx + 1}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {onPullOutMiniWalkthrough && (
              <button
                type="button"
                onClick={() => {
                  const targetSectionId =
                    focusedSectionId !== 'all'
                      ? focusedSectionId
                      : guide.sections.length === 1
                        ? guide.sections[0].id
                        : undefined;
                  onPullOutMiniWalkthrough(
                    guide,
                    targetSectionId,
                    focusedStepId ?? undefined
                  );
                }}
                title="Open focused encounter or step in floating mini overlay"
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-[10px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  {focusedStepId
                    ? 'Overlay Step'
                    : focusedSectionId !== 'all'
                      ? 'Overlay Encounter'
                      : 'Overlay Guide'}
                </span>
              </button>
            )}
          </div>
        )}

      {/* Scrollable Guide Body */}
      <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3.5 space-y-4 text-xs">
        {/* Briefing Header & Requirements */}
        <section className="space-y-2 pb-3 border-b border-white/10">
          <p className="text-[11.5px] text-slate-300 leading-relaxed">
            {guide.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{guide.playerCount}</span>
            </span>
            <span className="text-slate-600">·</span>
            <span
              className={`inline-flex items-center gap-1 ${
                guide.timeWindow.toLowerCase().includes('night')
                  ? 'text-amber-300 font-semibold'
                  : 'text-slate-300'
              }`}
            >
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{guide.timeWindow}</span>
            </span>
          </div>

          <div className="flex items-start gap-1.5 text-[10.5px] text-emerald-200 bg-emerald-950/35 border border-emerald-500/25 rounded px-2.5 py-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{guide.rewardSummary}</span>
          </div>
        </section>

        {/* Mask & Key Collection Checklist — Secret Hunters ONLY */}
        {isHunterGuide && guide.checklistItems.length > 0 && (
          <section className="space-y-1.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold text-slate-200">
                Mask &amp; Key Checklist
              </h3>
              <span className="text-[10px] text-slate-400">Synced to profile</span>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {guide.checklistItems.map((item) => {
                const checked = completedIds.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleCompleted(item.id)}
                    className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded border transition-colors ${
                      checked
                        ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-200'
                        : 'bg-[#131722] border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {checked ? (
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`text-[11.5px] font-semibold truncate ${
                          checked ? 'line-through text-emerald-200/80' : ''
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono shrink-0 text-slate-400">
                      {checked ? 'Collected' : 'Pending'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Recommended Builds & Roles (if explicitly provided at guide level) */}
        {guide.recommendedBuilds && guide.recommendedBuilds.length > 0 && (
          <section className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
              <Wrench className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" aria-hidden="true" />
              <span>Recommended Builds &amp; Roles</span>
            </div>
            <div className="divide-y divide-white/[0.07] rounded bg-[#121620] border border-white/10">
              {guide.recommendedBuilds.map((rec, idx) => (
                <div key={`${guide.id}-rec-${idx}`} className="px-2.5 py-2 space-y-0.5">
                  <div className="text-[10.5px] font-semibold text-[#FF8C3A]">
                    {rec.role}
                  </div>
                  <div className="text-[11px] text-slate-200 leading-snug">
                    {rec.loadout}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step-by-Step Encounter / Secret Hunter 5-Field Walkthroughs */}
        <section className="space-y-3">
          {guide.sections
            .filter(
              (sec) => focusedSectionId === 'all' || focusedSectionId === sec.id
            )
            .map((section) => {
            const secDoneCount = isHunterGuide
              ? section.steps.filter((s) => completedIds.has(s.id)).length
              : 0;
            const hasTipsOrComp =
              !isHunterGuide &&
              (Boolean(section.recommendedTeamComp) ||
                Boolean(section.tips && section.tips.length > 0));
            const hasFocusedStepInSection =
              Boolean(focusedStepId) &&
              section.steps.some((st) => st.id === focusedStepId);

            return (
              <div
                key={section.id}
                className="rounded bg-[#121620] border border-white/10 p-3 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/[0.08]">
                  <div className="min-w-0">
                    <h4 className="text-[12.5px] font-bold text-white leading-snug">
                      {section.title}
                    </h4>
                    {section.subtitle && (
                      <div className="text-[10.5px] text-slate-400 mt-0.5">
                        {section.subtitle}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isHunterGuide && (
                      <span className="font-mono tabular-nums text-[10px] text-slate-400">
                        {secDoneCount}/{section.steps.length}
                      </span>
                    )}
                    {onPullOutMiniWalkthrough && (
                      <button
                        type="button"
                        onClick={() =>
                          onPullOutMiniWalkthrough(
                            guide,
                            section.id,
                            hasFocusedStepInSection ? focusedStepId ?? undefined : undefined
                          )
                        }
                        title={`Overlay "${section.title}"`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[10px] font-semibold text-cyan-200 whitespace-nowrap transition-colors"
                      >
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span>
                          {hasFocusedStepInSection ? 'Overlay Step' : 'Overlay'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Structured Hunter Metadata Fields (Mask/Key, Exact Landmark, Time Window) */}
                {isHunterGuide && (
                  <div className="grid grid-cols-1 gap-1.5 p-2.5 rounded bg-[#0D1018] border border-white/[0.08] text-[10.5px]">
                    <div className="flex items-start gap-2">
                      <KeyRound className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <span className="text-slate-400 font-medium">Mask &amp; Key Reward: </span>
                        <span className="font-semibold text-emerald-300">
                          {section.maskReward ?? guide.rewardSummary}
                        </span>
                      </div>
                    </div>

                    {section.districtLandmark && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="text-slate-400 font-medium">District &amp; Exact Landmark: </span>
                          <span className="text-slate-100">{section.districtLandmark}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2">
                      <Clock
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          (section.timeRequirement ?? guide.timeWindow)
                            .toLowerCase()
                            .includes('night')
                            ? 'text-amber-300'
                            : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <span className="text-slate-400 font-medium">Time Requirement: </span>
                        <span
                          className={
                            (section.timeRequirement ?? guide.timeWindow)
                              .toLowerCase()
                              .includes('night')
                              ? 'font-semibold text-amber-300'
                              : 'text-slate-100'
                          }
                        >
                          {section.timeRequirement ?? guide.timeWindow}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Part A — Step-by-Step Mechanics (Incursions & Raids) or Exact Spawn Puzzle (Hunters) */}
                <div className="space-y-2">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300">
                    {isHunterGuide ? 'Exact Step-by-Step Spawn Puzzle' : 'Step-by-Step Mechanics'}
                  </div>

                  <p className="text-[11.5px] text-slate-200 leading-relaxed">
                    {section.summary}
                  </p>

                  {(() => {
                    const hunterSet = isHunterGuide
                      ? findHunterGuideImages(
                          section.maskReward,
                          section.title,
                          guide.title
                        )
                      : null;
                    const heroUrl =
                      section.heroImageUrl ||
                      findWalkthroughHeroImage(
                        section.id,
                        section.title,
                        section.maskReward
                      ) ||
                      findWalkthroughHeroImage(guide.id, guide.title);
                    const gallery = hunterSet?.images ?? [];
                    if (!heroUrl && gallery.length === 0) return null;
                    return (
                      <div className="space-y-1.5">
                        {heroUrl && (
                          <div className="rounded border border-white/12 bg-black/45 overflow-hidden">
                            <img
                              src={heroUrl}
                              alt={section.title}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="w-full max-h-40 object-contain"
                            />
                          </div>
                        )}
                        {gallery.length > 0 && (
                          <div className="grid grid-cols-3 gap-1">
                            {gallery.map((imgUrl, gIdx) => (
                              <a
                                key={`${section.id}-pop-himg-${gIdx}`}
                                href={imgUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded border border-white/12 bg-black/50 overflow-hidden aspect-video hover:border-amber-400/70 transition-colors block"
                                title={`Open full screenshot ${gIdx + 1}`}
                              >
                                <img
                                  src={imgUrl}
                                  alt={`${section.title} screenshot ${gIdx + 1}`}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Checkable Steps for Secret Hunters ONLY; Clean Numbered Steps (NO Checkboxes) for Incursions & Raids */}
                  {isHunterGuide ? (
                    <div className="space-y-1.5">
                      {section.steps.map((step, sIdx) => {
                        const checked = completedIds.has(step.id);
                        const isStepFocused = focusedStepId === step.id;
                        return (
                          <div
                            key={step.id}
                            className={`w-full flex items-start gap-2 px-2.5 py-1.5 rounded border transition-colors ${
                              isStepFocused
                                ? 'bg-cyan-500/15 border-cyan-400/65 text-white'
                                : checked
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-400'
                                  : 'bg-black/25 border-white/[0.06] text-slate-200 hover:border-white/20'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onToggleCompleted(step.id)}
                              title={checked ? 'Mark step incomplete' : 'Mark step complete'}
                              className="shrink-0 mt-0.5"
                            >
                              {checked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFocusedStepId((prev) =>
                                  prev === step.id ? null : step.id
                                )
                              }
                              className={`flex-1 min-w-0 text-left text-[11px] leading-snug ${
                                checked && !isStepFocused
                                  ? 'line-through text-slate-500'
                                  : 'text-slate-100'
                              }`}
                            >
                              <span
                                className={`font-mono tabular-nums text-[10px] font-semibold mr-1.5 ${
                                  isStepFocused ? 'text-cyan-300' : 'text-[#FF8C3A]'
                                }`}
                              >
                                Step {sIdx + 1}:
                              </span>
                              {step.text}
                              {step.detail && (
                                <span className="block text-[10px] text-slate-400 font-normal leading-snug mt-0.5">
                                  {step.detail}
                                </span>
                              )}
                              {step.imageUrl && (
                                <span className="block mt-1.5 rounded border border-white/10 bg-black/40 overflow-hidden">
                                  <img
                                    src={step.imageUrl}
                                    alt={step.imageCaption || step.text}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                    className="w-full max-h-44 object-cover"
                                  />
                                  {step.imageCaption && (
                                    <span className="block px-2 py-0.5 text-[9.5px] text-slate-400 bg-black/50">
                                      {step.imageCaption}
                                    </span>
                                  )}
                                </span>
                              )}
                            </button>
                            {onPullOutMiniWalkthrough && (
                              <button
                                type="button"
                                onClick={() =>
                                  onPullOutMiniWalkthrough(guide, section.id, step.id)
                                }
                                title={`Overlay Step ${sIdx + 1}`}
                                aria-label={`Overlay Step ${sIdx + 1}`}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-semibold border shrink-0 transition-colors ${
                                  isStepFocused
                                    ? 'bg-cyan-500/25 border-cyan-400/70 text-cyan-100'
                                    : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-cyan-200 hover:border-cyan-400/45'
                                }`}
                              >
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                {isStepFocused && <span>Pin</span>}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <ol className="space-y-1.5">
                      {section.steps.map((step, sIdx) => {
                        const isStepFocused = focusedStepId === step.id;
                        return (
                          <li
                            key={step.id}
                            className={`flex items-start gap-2 px-2.5 py-1.5 rounded border text-[11px] leading-snug transition-colors ${
                              isStepFocused
                                ? 'bg-cyan-500/15 border-cyan-400/65 text-white'
                                : 'bg-black/25 border-white/[0.06] text-slate-100 hover:border-white/20'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setFocusedStepId((prev) =>
                                  prev === step.id ? null : step.id
                                )
                              }
                              className="flex items-start gap-2 flex-1 min-w-0 text-left"
                            >
                              <span
                                className={`font-mono tabular-nums text-[10px] font-semibold shrink-0 mt-0.5 ${
                                  isStepFocused ? 'text-cyan-300' : 'text-[#FF8C3A]'
                                }`}
                              >
                                {sIdx + 1}.
                              </span>
                              <span>
                                {step.text}
                                {step.detail && (
                                  <span className="block text-[10px] text-slate-400 font-normal leading-snug mt-0.5">
                                    {step.detail}
                                  </span>
                                )}
                                {step.imageUrl && (
                                  <span className="block mt-1.5 rounded border border-white/10 bg-black/40 overflow-hidden">
                                    <img
                                      src={step.imageUrl}
                                      alt={step.imageCaption || step.text}
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                      className="w-full max-h-44 object-cover"
                                    />
                                    {step.imageCaption && (
                                      <span className="block px-2 py-0.5 text-[9.5px] text-slate-400 bg-black/50">
                                        {step.imageCaption}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </span>
                            </button>
                            {onPullOutMiniWalkthrough && (
                              <button
                                type="button"
                                onClick={() =>
                                  onPullOutMiniWalkthrough(guide, section.id, step.id)
                                }
                                title={`Overlay Step ${sIdx + 1}`}
                                aria-label={`Overlay Step ${sIdx + 1}`}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-semibold border shrink-0 transition-colors ${
                                  isStepFocused
                                    ? 'bg-cyan-500/25 border-cyan-400/70 text-cyan-100'
                                    : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-cyan-200 hover:border-cyan-400/45'
                                }`}
                              >
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                {isStepFocused && <span>Pin</span>}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}

                  {/* Field 5 — Combat Warning Callout (Secret Hunters ONLY) */}
                  {isHunterGuide && (section.combatWarning || section.calloutTip) && (
                    <div className="rounded bg-rose-950/35 border border-rose-500/40 p-2.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-rose-300">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Combat Warning</span>
                      </div>
                      <p className="text-[11px] text-rose-100/95 leading-snug">
                        {section.combatWarning ?? section.calloutTip}
                      </p>
                    </div>
                  )}
                </div>

                {/* Part B — Separate "Tips & Recommended Team Comp" Callout Box Below Mechanics (Incursions & Raids ONLY) */}
                {hasTipsOrComp && (
                  <div className="rounded bg-[#171C28] border border-[#FF6B00]/30 p-2.5 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FF8C3A]">
                      <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Tips &amp; Recommended Team Comp</span>
                    </div>

                    {section.recommendedTeamComp && (
                      <div className="text-[11px] text-white leading-snug">
                        <span className="text-slate-400 font-medium">Recommended Comp: </span>
                        <span className="font-semibold text-amber-100">
                          {section.recommendedTeamComp}
                        </span>
                      </div>
                    )}

                    {section.tips && section.tips.length > 0 && (
                      <ul className="space-y-1 pt-1 border-t border-white/[0.08]">
                        {section.tips.map((tip, tIdx) => (
                          <li
                            key={`${section.id}-tip-${tIdx}`}
                            className="flex items-start gap-1.5 text-[10.5px] text-slate-200 leading-snug"
                          >
                            <span className="text-[#FF8C3A] shrink-0 mt-0.5" aria-hidden="true">
                              •
                            </span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
