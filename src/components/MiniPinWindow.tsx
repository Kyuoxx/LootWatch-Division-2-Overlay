import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Compass,
  GripHorizontal,
  MapPin,
  Pin,
  PinOff,
  Square,
  Users,
  X,
} from 'lucide-react';
import { WALKTHROUGH_GUIDES } from '../data/walkthroughs';
import {
  closeMiniPinWindow,
  emitWalkthroughProgressSync,
  getOverlayVisible,
  isTauriRuntime,
  loadMiniWindowPayload,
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
    return activeGuide.sections;
  }, [activeGuide, payload.sectionId]);

  const headerTitle =
    payload.type === 'walkthrough'
      ? selectedSections.length === 1 && payload.sectionId
        ? selectedSections[0].title
        : activeGuide?.title || 'Encounter Notes'
      : payload.mapId === 'interactive-dc'
        ? 'Washington D.C.'
        : 'Manhattan (NYC)';

  return (
    <div
      className="flex flex-col w-full h-screen bg-[#0D0F14] text-slate-100 rounded-2xl border border-cyan-400/50 shadow-2xl overflow-hidden select-none"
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

            {selectedSections.map((section) => (
              <section key={section.id} className="space-y-2">
                <div className="border-b border-cyan-400/20 pb-1.5">
                  <h2 className="text-[12px] font-bold text-white leading-snug">
                    {section.title}
                  </h2>
                  {section.subtitle && (
                    <p className="text-[10px] text-cyan-200/80 mt-0.5">
                      {section.subtitle}
                    </p>
                  )}
                </div>

                {section.summary && (
                  <p className="text-[10.5px] text-slate-200 leading-relaxed">
                    {section.summary}
                  </p>
                )}

                <ol className="space-y-1.5">
                  {section.steps.map((step, idx) => (
                    <li
                      key={step.id}
                      className="flex items-start gap-2 px-2.5 py-1.5 rounded-lg bg-[#121621] border border-white/[0.08] text-[10.5px] text-slate-100 leading-snug"
                    >
                      <span className="font-mono text-[9.5px] font-bold text-cyan-300 shrink-0 mt-0.5">
                        {idx + 1}.
                      </span>
                      <span className="min-w-0 break-words">{step.text}</span>
                    </li>
                  ))}
                </ol>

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
            ))}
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
