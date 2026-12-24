import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  GripHorizontal,
  MapPin,
  Pin,
  PinOff,
  ShieldAlert,
  Square,
  Users,
  X,
} from 'lucide-react';
import { getShortSectionLabel, WALKTHROUGH_GUIDES } from '../data/walkthroughs';
import {
  closeMiniPinWindow,
  emitWalkthroughProgressSync,
  getOverlayVisible,
  isTauriRuntime,
  loadMiniWindowPayload,
  saveMiniWindowPayload,
  setCurrentWindowAlwaysOnTop,
  setWindowOpacity,
  startWindowDragging,
  subscribeMiniWindowLoad,
  subscribeOverlayVisibilityChanged,
  subscribeWalkthroughProgressSync,
  type MiniWindowPayload,
} from '../lib/tauriOverlay';
import { MapsTab } from './MapsTab';

const WALKTHROUGH_PROGRESS_STORAGE_KEY = 'lootwatch_walkthrough_progress_v1';

function loadWalkthroughIds(): Set<string> {
  try {
    const raw = localStorage.getItem(WALKTHROUGH_PROGRESS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveWalkthroughIds(ids: Set<string>): void {
  try {
    localStorage.setItem(
      WALKTHROUGH_PROGRESS_STORAGE_KEY,
      JSON.stringify(Array.from(ids))
    );
  } catch {
    // ignore storage errors
  }
}

interface MiniPinWindowProps {
  /** Override payload when rendered as a floating preview inside the web browser. */
  initialPayload?: MiniWindowPayload | null;
  /** Optional close handler for browser preview mode. */
  onClosePreview?: () => void;
  /** Optional drag handler for browser preview mode. */
  previewMode?: boolean;
  /** Mirrors main overlay visibility in browser preview so controls auto-hide when F9 is off. */
  mainOverlayVisiblePreview?: boolean;
}

export function MiniPinWindow({
  initialPayload,
  onClosePreview,
  previewMode = false,
  mainOverlayVisiblePreview = true,
}: MiniPinWindowProps) {
  const inTauri = useMemo(() => isTauriRuntime(), []);
  const [payload, setPayload] = useState<MiniWindowPayload>(() => {
    return (
      initialPayload ??
      loadMiniWindowPayload() ?? {
        type: 'map',
        mapId: 'interactive-nyc',
      }
    );
  });
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);
  const [opacity, setOpacity] = useState(0.92);
  const [mainOverlayVisible, setMainOverlayVisible] = useState<boolean>(true);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() =>
    loadWalkthroughIds()
  );

  // Sync payload updates from browser preview prop or Tauri event
  useEffect(() => {
    if (initialPayload) {
      setPayload(initialPayload);
    }
  }, [initialPayload]);

  useEffect(() => {
    if (previewMode || !inTauri) return;
    let active = true;
    void getOverlayVisible().then((vis) => {
      if (active) setMainOverlayVisible(vis);
    });
    const unlistenVis = subscribeOverlayVisibilityChanged((vis) => {
      if (active) setMainOverlayVisible(vis);
    });
    const unlistenLoad = subscribeMiniWindowLoad((next) => {
      if (active) setPayload(next);
    });
    const unlistenProgress = subscribeWalkthroughProgressSync((ids) => {
      if (active) setCompletedIds(new Set(ids));
    });
    return () => {
      active = false;
      unlistenVis();
      unlistenLoad();
      unlistenProgress();
    };
  }, [inTauri, previewMode]);

  useEffect(() => {
    if (previewMode || !inTauri) return;
    void setWindowOpacity(opacity);
  }, [inTauri, opacity, previewMode]);

  const showControls = previewMode ? mainOverlayVisiblePreview : mainOverlayVisible;

  const handleTogglePin = useCallback(async () => {
    const next = !alwaysOnTop;
    setAlwaysOnTop(next);
    if (!previewMode && inTauri) {
      await setCurrentWindowAlwaysOnTop(next);
    }
  }, [alwaysOnTop, inTauri, previewMode]);

  const handleClose = useCallback(() => {
    if (onClosePreview) {
      onClosePreview();
      return;
    }
    void closeMiniPinWindow();
  }, [onClosePreview]);

  const handleToggleStep = useCallback((stepId: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      saveWalkthroughIds(next);
      void emitWalkthroughProgressSync(Array.from(next));
      return next;
    });
  }, []);

  const handleTitleBarMouseDown = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (previewMode || !inTauri) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, input, label')) return;
      void startWindowDragging();
    },
    [inTauri, previewMode]
  );

  const activeGuide = useMemo(() => {
    if (payload.type !== 'walkthrough') return null;
    return (
      WALKTHROUGH_GUIDES.find((g) => g.id === payload.guideId) ??
      WALKTHROUGH_GUIDES[0] ??
      null
    );
  }, [payload]);

  const selectedSections = useMemo(() => {
    if (!activeGuide) return [];
    if (payload.sectionId) {
      const match = activeGuide.sections.find((s) => s.id === payload.sectionId);
      if (match) return [match];
    }
    if (payload.stepId) {
      const owner = activeGuide.sections.find((s) =>
        s.steps.some((st) => st.id === payload.stepId)
      );
      if (owner) return [owner];
    }
    return activeGuide.sections;
  }, [activeGuide, payload.sectionId, payload.stepId]);

  const focusedSection = selectedSections.length === 1 ? selectedSections[0] : null;
  const focusedSectionIndex = useMemo(() => {
    if (!activeGuide || !focusedSection) return -1;
    return activeGuide.sections.findIndex((s) => s.id === focusedSection.id);
  }, [activeGuide, focusedSection]);

  const focusedStepIndex = useMemo(() => {
    if (!focusedSection || !payload.stepId) return -1;
    return focusedSection.steps.findIndex((st) => st.id === payload.stepId);
  }, [focusedSection, payload.stepId]);

  const focusedStep =
    focusedSection && focusedStepIndex >= 0
      ? focusedSection.steps[focusedStepIndex]
      : null;

  const updateWalkthroughFocus = useCallback(
    (nextSectionId?: string, nextStepId?: string) => {
      if (!activeGuide) return;
      const nextPayload: MiniWindowPayload = {
        type: 'walkthrough',
        guideId: activeGuide.id,
        sectionId: nextSectionId,
        stepId: nextStepId,
      };
      setPayload(nextPayload);
      saveMiniWindowPayload(nextPayload);
    },
    [activeGuide]
  );

  const headerTitle =
    payload.type === 'walkthrough'
      ? focusedStep && focusedSection
        ? `Step ${focusedStepIndex + 1}/${focusedSection.steps.length} · ${focusedSection.title}`
        : selectedSections.length === 1 && payload.sectionId
          ? selectedSections[0].title
          : activeGuide?.title || 'Encounter Notes'
      : payload.mapId === 'interactive-dc'
        ? 'Washington D.C.'
        : 'New York City';

  return (
    <div
      className="flex flex-col w-full h-screen box-border bg-[#0D0F14] text-slate-100 rounded-[8px] border border-cyan-400/60 overflow-hidden select-none"
      style={previewMode ? { opacity } : undefined}
    >
      {/* Compact Draggable Grip Bar & Opacity/Pin Controls — Automatically Hidden While Playing */}
      {showControls && (
        <header
          data-tauri-drag-region={!previewMode ? '' : undefined}
          onMouseDown={handleTitleBarMouseDown}
          className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#121621]/95 border-b border-cyan-400/30 shrink-0 cursor-move"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <GripHorizontal
              className="w-3.5 h-3.5 text-cyan-400/80 shrink-0"
              aria-hidden="true"
            />
            {payload.type === 'walkthrough' ? (
              <Compass className="w-3 h-3 text-cyan-300 shrink-0" aria-hidden="true" />
            ) : (
              <MapPin className="w-3 h-3 text-cyan-300 shrink-0" aria-hidden="true" />
            )}
            <span className="text-[10.5px] font-semibold text-white truncate">
              {headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label
              className="flex items-center gap-1 text-[9px] font-mono text-slate-400"
              title="Window opacity"
            >
              <input
                type="range"
                min={0.4}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                aria-label="Mini window opacity"
                className="w-12 accent-cyan-400 cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={() => void handleTogglePin()}
              title={alwaysOnTop ? 'Unpin Always-On-Top' : 'Pin Always-On-Top'}
              aria-label={alwaysOnTop ? 'Unpin Always-On-Top' : 'Pin Always-On-Top'}
              className={`p-1 rounded-lg border transition-colors ${
                alwaysOnTop
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-white/5 border-white/15 text-slate-400 hover:text-white'
              }`}
            >
              {alwaysOnTop ? (
                <Pin className="w-3 h-3" aria-hidden="true" />
              ) : (
                <PinOff className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              title="Close Mini Window"
              aria-label="Close Mini Window"
              className="p-1 rounded-lg border border-white/15 bg-white/5 text-slate-300 hover:bg-rose-500/20 hover:border-rose-400/50 hover:text-rose-200 transition-colors"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {/* Encounter / Step Focus Switcher Strip (auto-hides with controls) */}
      {showControls &&
        payload.type === 'walkthrough' &&
        activeGuide &&
        activeGuide.sections.length > 0 && (
          <div className="px-2.5 py-1.5 bg-[#0B0E15]/95 border-b border-cyan-400/20 flex flex-wrap items-center justify-between gap-1.5 shrink-0">
            {activeGuide.sections.length > 1 && (
              <div className="flex flex-wrap items-center gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() => updateWalkthroughFocus(undefined, undefined)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border transition-colors ${
                    !payload.sectionId && !payload.stepId
                      ? 'bg-cyan-500/30 text-cyan-100 border-cyan-400/70'
                      : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  All
                </button>
                {activeGuide.sections.map((sec, idx) => {
                  const active = focusedSection?.id === sec.id;
                  return (
                    <button
                      key={`${sec.id}-mini-pill`}
                      type="button"
                      title={sec.title}
                      onClick={() => updateWalkthroughFocus(sec.id, undefined)}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border transition-colors ${
                        active
                          ? 'bg-cyan-500/30 text-cyan-100 border-cyan-400/70'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      {getShortSectionLabel(sec, idx)}
                    </button>
                  );
                })}
              </div>
            )}

            {focusedSection && focusedSection.steps.length > 1 && (
              <div className="flex items-center gap-1 shrink-0 ml-auto">
                {focusedStep ? (
                  <>
                    <button
                      type="button"
                      disabled={focusedStepIndex <= 0}
                      onClick={() =>
                        updateWalkthroughFocus(
                          focusedSection.id,
                          focusedSection.steps[focusedStepIndex - 1]?.id
                        )
                      }
                      aria-label="Previous step"
                      className="p-0.5 rounded border border-white/15 bg-white/5 text-slate-200 hover:bg-cyan-500/20 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-[9px] text-cyan-200 px-1">
                      {focusedStepIndex + 1}/{focusedSection.steps.length}
                    </span>
                    <button
                      type="button"
                      disabled={focusedStepIndex >= focusedSection.steps.length - 1}
                      onClick={() =>
                        updateWalkthroughFocus(
                          focusedSection.id,
                          focusedSection.steps[focusedStepIndex + 1]?.id
                        )
                      }
                      aria-label="Next step"
                      className="p-0.5 rounded border border-white/15 bg-white/5 text-slate-200 hover:bg-cyan-500/20 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWalkthroughFocus(focusedSection.id, undefined)}
                      className="px-1.5 py-0.5 rounded border border-white/15 bg-white/5 text-[9px] font-semibold text-slate-200 hover:text-white transition-colors"
                    >
                      Full
                    </button>
                  </>
                ) : activeGuide.sections.length > 1 && focusedSectionIndex >= 0 ? (
                  <>
                    <button
                      type="button"
                      disabled={focusedSectionIndex <= 0}
                      onClick={() =>
                        updateWalkthroughFocus(
                          activeGuide.sections[focusedSectionIndex - 1]?.id,
                          undefined
                        )
                      }
                      aria-label="Previous encounter"
                      className="p-0.5 rounded border border-white/15 bg-white/5 text-slate-200 hover:bg-cyan-500/20 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={focusedSectionIndex >= activeGuide.sections.length - 1}
                      onClick={() =>
                        updateWalkthroughFocus(
                          activeGuide.sections[focusedSectionIndex + 1]?.id,
                          undefined
                        )
                      }
                      aria-label="Next encounter"
                      className="p-0.5 rounded border border-white/15 bg-white/5 text-slate-200 hover:bg-cyan-500/20 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>
            )}
          </div>
        )}

      {/* Pure Content-Only Surface (100% Map Canvas OR Specific Encounter Mechanics) */}
      <main
        className={`flex-1 min-h-0 bg-[#0D0F14] ${
          payload.type === 'map'
            ? 'overflow-hidden'
            : 'overflow-y-auto overflow-x-hidden p-3 pb-5 select-text'
        }`}
      >
        {payload.type === 'map' ? (
          <MapsTab
            isWide={false}
            onToggleWide={() => {}}
            initialMapId={payload.mapId ?? 'interactive-nyc'}
            miniMode
          />
        ) : activeGuide ? (
          <div className="space-y-3 break-words">
            {!payload.sectionId &&
              activeGuide.category === 'hunter' &&
              activeGuide.checklistItems.length > 0 && (
                <section className="space-y-1">
                  <div className="text-[9.5px] font-bold uppercase tracking-wider text-cyan-300">
                    Checklist (
                    {
                      activeGuide.checklistItems.filter((c) =>
                        completedIds.has(c.id)
                      ).length
                    }
                    /{activeGuide.checklistItems.length})
                  </div>
                  {activeGuide.checklistItems.map((item) => {
                    const checked = completedIds.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleToggleStep(item.id)}
                        className={`w-full flex items-start gap-2 px-2 py-1.5 rounded-lg border text-left text-[10.5px] transition-colors ${
                          checked
                            ? 'bg-emerald-500/10 border-emerald-400/35 text-slate-400 line-through'
                            : 'bg-[#121621] border-white/10 text-slate-100 hover:border-cyan-400/45'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-snug">{item.label}</span>
                      </button>
                    );
                  })}
                </section>
              )}

            {focusedStep && focusedSection ? (
              <section className="space-y-3">
                <div className="border-b border-cyan-400/25 pb-2 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-[9.5px] font-mono font-bold text-cyan-200">
                      Step {focusedStepIndex + 1} of {focusedSection.steps.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateWalkthroughFocus(focusedSection.id, undefined)}
                      className="text-[9.5px] font-semibold text-cyan-300 hover:text-cyan-100 underline underline-offset-2"
                    >
                      Show all steps
                    </button>
                  </div>
                  <h2 className="text-[12px] font-bold text-white leading-snug">
                    {focusedSection.title}
                  </h2>
                </div>

                {/* Focused Step Card */}
                <div className="rounded-xl bg-[#121826] border border-cyan-400/45 p-3.5 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    {activeGuide.category === 'hunter' && (
                      <button
                        type="button"
                        onClick={() => handleToggleStep(focusedStep.id)}
                        title={
                          completedIds.has(focusedStep.id)
                            ? 'Mark step incomplete'
                            : 'Mark step complete'
                        }
                        className="shrink-0 mt-0.5"
                      >
                        {completedIds.has(focusedStep.id) ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 hover:text-white" />
                        )}
                      </button>
                    )}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p
                        className={`text-[13px] font-medium leading-relaxed break-words ${
                          activeGuide.category === 'hunter' &&
                          completedIds.has(focusedStep.id)
                            ? 'text-slate-400 line-through'
                            : 'text-white'
                        }`}
                      >
                        {focusedStep.text}
                      </p>
                      {focusedStep.detail && (
                        <p className="text-[11px] text-slate-300/90 leading-snug">
                          {focusedStep.detail}
                        </p>
                      )}
                      {focusedStep.imageUrl && (
                        <div className="rounded-md border border-white/12 bg-black/45 overflow-hidden">
                          <img
                            src={focusedStep.imageUrl}
                            alt={focusedStep.imageCaption || focusedStep.text}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="w-full max-h-36 object-cover"
                          />
                          {focusedStep.imageCaption && (
                            <div className="px-2 py-0.5 text-[9.5px] text-slate-400 bg-black/60">
                              {focusedStep.imageCaption}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Step Dots */}
                  {focusedSection.steps.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-white/[0.08]">
                      {focusedSection.steps.map((st, idx) => {
                        const isCur = st.id === focusedStep.id;
                        const isDone =
                          activeGuide.category === 'hunter' && completedIds.has(st.id);
                        return (
                          <button
                            key={`${st.id}-dot`}
                            type="button"
                            onClick={() =>
                              updateWalkthroughFocus(focusedSection.id, st.id)
                            }
                            className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-semibold border transition-colors ${
                              isCur
                                ? 'bg-cyan-500/35 text-white border-cyan-300'
                                : isDone
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                  : 'bg-white/[0.04] text-slate-400 border-white/10 hover:text-white'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Essential Context Below Step (Hunter Metadata / Combat Warning or Raid Comp) */}
                {activeGuide.category === 'hunter' &&
                  (focusedSection.timeRequirement ||
                    focusedSection.districtLandmark) && (
                    <div className="rounded-lg bg-[#111520] border border-white/[0.08] p-2 space-y-1 text-[10px]">
                      {focusedSection.timeRequirement && (
                        <div className="flex items-start gap-1.5 text-amber-200">
                          <Clock className="w-3 h-3 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{focusedSection.timeRequirement}</span>
                        </div>
                      )}
                      {focusedSection.districtLandmark && (
                        <div className="flex items-start gap-1.5 text-slate-300">
                          <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-sky-400" aria-hidden="true" />
                          <span>{focusedSection.districtLandmark}</span>
                        </div>
                      )}
                    </div>
                  )}

                {activeGuide.category === 'hunter' &&
                  (focusedSection.combatWarning || focusedSection.calloutTip) && (
                    <div className="rounded-lg bg-rose-950/35 border border-rose-500/40 p-2 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-300">
                        <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Combat Warning</span>
                      </div>
                      <p className="text-[10px] text-rose-100/90 leading-snug">
                        {focusedSection.combatWarning ?? focusedSection.calloutTip}
                      </p>
                    </div>
                  )}

                {/* Prev / Next Step Footer Buttons */}
                {focusedSection.steps.length > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={focusedStepIndex <= 0}
                      onClick={() =>
                        updateWalkthroughFocus(
                          focusedSection.id,
                          focusedSection.steps[focusedStepIndex - 1]?.id
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/12 border border-white/12 text-[10.5px] font-semibold text-slate-200 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prev Step</span>
                    </button>
                    <button
                      type="button"
                      disabled={focusedStepIndex >= focusedSection.steps.length - 1}
                      onClick={() =>
                        updateWalkthroughFocus(
                          focusedSection.id,
                          focusedSection.steps[focusedStepIndex + 1]?.id
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/55 text-[10.5px] font-semibold text-cyan-100 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <span>Next Step</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </section>
            ) : (
              selectedSections.map((section) => (
                <section key={section.id} className="space-y-2">
                  <div className="border-b border-cyan-400/20 pb-1.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-[12px] font-bold text-white leading-snug">
                        {section.title}
                      </h2>
                      {section.subtitle && (
                        <p className="text-[10px] text-cyan-200/80 mt-0.5">
                          {section.subtitle}
                        </p>
                      )}
                    </div>
                    {!payload.sectionId && activeGuide.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => updateWalkthroughFocus(section.id, undefined)}
                        className="px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[9px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                      >
                        Focus
                      </button>
                    )}
                  </div>

                  {activeGuide.category === 'hunter' &&
                    (section.timeRequirement || section.districtLandmark) && (
                      <div className="rounded-lg bg-[#111520] border border-white/[0.08] p-2 space-y-1 text-[10px]">
                        {section.timeRequirement && (
                          <div className="flex items-start gap-1.5 text-amber-200">
                            <Clock className="w-3 h-3 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{section.timeRequirement}</span>
                          </div>
                        )}
                        {section.districtLandmark && (
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-sky-400" aria-hidden="true" />
                            <span>{section.districtLandmark}</span>
                          </div>
                        )}
                      </div>
                    )}

                  {section.summary && (
                    <p className="text-[10.5px] text-slate-200 leading-relaxed">
                      {section.summary}
                    </p>
                  )}

                  <ol className="space-y-1.5">
                    {section.steps.map((step, idx) => {
                      const isHunter = activeGuide.category === 'hunter';
                      const checked = isHunter && completedIds.has(step.id);
                      return (
                        <li
                          key={step.id}
                          className={`flex items-start gap-2 px-2.5 py-1.5 rounded-lg border text-[10.5px] leading-snug transition-colors ${
                            checked
                              ? 'bg-emerald-500/10 border-emerald-400/35 text-slate-400'
                              : 'bg-[#121621] border-white/[0.08] text-slate-100 hover:border-cyan-400/45'
                          }`}
                        >
                          {isHunter && (
                            <button
                              type="button"
                              onClick={() => handleToggleStep(step.id)}
                              title={
                                checked ? 'Mark step incomplete' : 'Mark step complete'
                              }
                              className="shrink-0 mt-0.5"
                            >
                              {checked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => updateWalkthroughFocus(section.id, step.id)}
                            title="Click to focus this step"
                            className={`flex items-start gap-1.5 flex-1 min-w-0 text-left ${
                              checked ? 'line-through text-slate-500' : ''
                            }`}
                          >
                            <span className="font-mono text-[9.5px] font-bold text-cyan-300 shrink-0 mt-0.5">
                              {idx + 1}.
                            </span>
                            <span className="min-w-0 break-words">{step.text}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>

                  {activeGuide.category === 'hunter' &&
                    (section.combatWarning || section.calloutTip) && (
                      <div className="rounded-lg bg-rose-950/35 border border-rose-500/40 p-2 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-300">
                          <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Combat Warning</span>
                        </div>
                        <p className="text-[10px] text-rose-100/90 leading-snug">
                          {section.combatWarning ?? section.calloutTip}
                        </p>
                      </div>
                    )}

                  {(section.recommendedTeamComp ||
                    (section.tips && section.tips.length > 0)) && (
                    <div className="rounded-lg bg-[#111A24] border border-cyan-400/30 p-2.5 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-cyan-300">
                        <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Roles &amp; Callouts</span>
                      </div>
                      {section.recommendedTeamComp && (
                        <p className="text-[10px] text-white leading-snug">
                          <span className="text-slate-400">Comp: </span>
                          <span className="font-semibold text-cyan-100">
                            {section.recommendedTeamComp}
                          </span>
                        </p>
                      )}
                      {section.tips && section.tips.length > 0 && (
                        <ul className="space-y-1 pt-1 border-t border-white/[0.08]">
                          {section.tips.map((tip, tIdx) => (
                            <li
                              key={`${section.id}-mini-tip-${tIdx}`}
                              className="flex items-start gap-1.5 text-[10px] text-slate-200 leading-snug"
                            >
                              <span className="text-cyan-400 shrink-0">•</span>
                              <span className="min-w-0 break-words">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </section>
              ))
            )}
          </div>
        ) : (
          <div className="p-4 text-center text-xs text-slate-400">
            No encounter selected.
          </div>
        )}
      </main>
    </div>
  );
}
