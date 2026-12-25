import { useMemo, useState } from 'react';
import {
  Maximize2,
  CheckSquare,
  Square,
  Clock,
  KeyRound,
  Shield,
  Skull,
  Swords,
  Pin,
  ChevronDown,
  ChevronUp,
  Users,
  MapPin,
  ShieldAlert,
  ExternalLink,
  Layers,
  Pencil,
} from 'lucide-react';
import {
  overrideKey,
  useAppAdminStatus,
  useContentOverrides,
} from '../lib/contentOverrides';
import { DevOverrideEditorModal } from './DevOverrideEditorModal';
import { findWalkthroughHeroImage } from '../data/walkthroughHeroImages';
import { findHunterGuideImages } from '../data/hunterGuideImages';
import {
  getShortSectionLabel,
  HUNTER_REGION_META,
  WALKTHROUGH_GUIDES,
  type HunterRegionId,
  type WalkthroughCategory,
  type WalkthroughGuide,
} from '../data/walkthroughs';

interface WalkthroughsTabProps {
  completedIds: Set<string>;
  onToggleCompleted: (id: string) => void;
  onOpenWalkthroughPopout: (guide: WalkthroughGuide) => void;
  onPullOutMiniWalkthrough?: (
    guide: WalkthroughGuide,
    sectionId?: string,
    stepId?: string
  ) => void;
  onPreviewWalkthrough?: (guide: WalkthroughGuide) => void;
  isLoggedIn: boolean;
  devEditEnabled?: boolean;
}

const CATEGORY_TABS: Array<{
  id: 'endgame' | 'hunter';
  label: string;
  icon: typeof Swords;
}> = [
  { id: 'endgame', label: 'Incursions & Raids', icon: Swords },
  { id: 'hunter', label: 'Secret Hunters', icon: Skull },
];

const HUNTER_REGIONS: Array<{ id: 'all' | HunterRegionId; label: string }> = [
  { id: 'all', label: 'All Regions (37)' },
  { id: 'dc', label: 'D.C. (12)' },
  { id: 'nyc', label: 'NYC WONY (13)' },
  { id: 'brooklyn', label: 'Brooklyn (8)' },
  { id: 'central_park', label: 'Central Park (4)' },
];

export function WalkthroughsTab({
  completedIds,
  onToggleCompleted,
  onOpenWalkthroughPopout,
  onPullOutMiniWalkthrough,
  onPreviewWalkthrough,
  isLoggedIn,
  devEditEnabled = false,
}: WalkthroughsTabProps) {
  const [category, setCategory] = useState<'endgame' | 'hunter'>('endgame');
  const [zoomedHunterImg, setZoomedHunterImg] = useState<{ url: string; title: string } | null>(null);
  const [hunterRegion, setHunterRegion] = useState<'all' | HunterRegionId>('all');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);
  const [focusedSectionByGuide, setFocusedSectionByGuide] = useState<
    Record<string, string>
  >({});
  const [focusedStepByGuide, setFocusedStepByGuide] = useState<
    Record<string, string | null>
  >({});
  const adminStatus = useAppAdminStatus();
  const contentOverrides = useContentOverrides();
  const [editingStepId, setEditingStepId] = useState<string | null>(null);

  const getFocusedSection = (guideId: string): string =>
    focusedSectionByGuide[guideId] ?? 'all';

  const setFocusedSection = (guideId: string, sectionId: string) => {
    setFocusedSectionByGuide((prev) => ({ ...prev, [guideId]: sectionId }));
    setFocusedStepByGuide((prev) => ({ ...prev, [guideId]: null }));
  };

  const getFocusedStep = (guideId: string): string | null =>
    focusedStepByGuide[guideId] ?? null;

  const toggleFocusedStep = (guideId: string, stepId: string) => {
    setFocusedStepByGuide((prev) => ({
      ...prev,
      [guideId]: prev[guideId] === stepId ? null : stepId,
    }));
  };

  // Compute Ivory / Off-White / Ash / Nightmare Key & Mask completion counts dynamically
  const keyProgress = useMemo(() => {
    const calcRegion = (region: HunterRegionId) => {
      const guides = WALKTHROUGH_GUIDES.filter(
        (g) => g.category === 'hunter' && g.region === region
      );
      let masksDone = 0;
      let masksTotal = 0;
      let keysEarned = 0;
      let keysTotal = 0;

      for (const g of guides) {
        const gTotal = g.checklistItems.length;
        const gDone = g.checklistItems.filter((c) => completedIds.has(c.id)).length;
        masksDone += gDone;
        masksTotal += gTotal;
        const kCount = g.keyCount ?? 0;
        keysTotal += kCount;
        if (kCount > 0 && gTotal > 0) {
          keysEarned += gDone === gTotal ? kCount : Math.floor((gDone / gTotal) * kCount);
        }
      }

      return { masksDone, masksTotal, keysEarned, keysTotal };
    };

    return {
      dc: calcRegion('dc'),
      nyc: calcRegion('nyc'),
      brooklyn: calcRegion('brooklyn'),
      central_park: calcRegion('central_park'),
    };
  }, [completedIds]);

  const filteredGuides = useMemo(() => {
    return WALKTHROUGH_GUIDES.filter((g) => {
      if (category === 'endgame') {
        return g.category === 'incursion' || g.category === 'raid';
      }
      if (g.category !== 'hunter') return false;
      if (hunterRegion !== 'all' && g.region !== hunterRegion) {
        return false;
      }
      return true;
    });
  }, [category, hunterRegion]);

  const groupedHunterRegions = useMemo(() => {
    if (category !== 'hunter') return null;
    const regionsToShow: HunterRegionId[] =
      hunterRegion === 'all'
        ? ['dc', 'nyc', 'brooklyn', 'central_park']
        : [hunterRegion];

    return regionsToShow
      .map((reg) => ({
        meta: HUNTER_REGION_META[reg],
        progress: keyProgress[reg],
        guides: filteredGuides.filter((g) => g.region === reg),
      }))
      .filter((entry) => entry.guides.length > 0);
  }, [category, hunterRegion, filteredGuides, keyProgress]);

  const renderGuideCard = (guide: WalkthroughGuide) => {
    const isHunter = guide.category === 'hunter';
    const isExpanded = expandedGuideId === guide.id;
    const doneCount = isHunter
      ? guide.checklistItems.filter((c) => completedIds.has(c.id)).length
      : 0;
    const totalCount = isHunter ? guide.checklistItems.length : 0;
    const allDone = isHunter && totalCount > 0 && doneCount === totalCount;
    const primarySection = guide.sections[0];
    const isNightRequired = (primarySection?.timeRequirement ?? guide.timeWindow)
      .toLowerCase()
      .includes('night');

    return (
      <div
        key={guide.id}
        className={`rounded border transition-colors ${
          allDone
            ? 'bg-emerald-950/20 border-emerald-500/35'
            : 'bg-[#13161F] border-white/[0.09] hover:border-white/20'
        }`}
      >
        {/* Clickable Header expands encounter mechanics inline */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            const expanding = expandedGuideId !== guide.id;
            setExpandedGuideId(expanding ? guide.id : null);
            if (expanding) {
              onPreviewWalkthrough?.(guide);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const expanding = expandedGuideId !== guide.id;
              setExpandedGuideId(expanding ? guide.id : null);
              if (expanding) {
                onPreviewWalkthrough?.(guide);
              }
            }
          }}
          aria-expanded={isExpanded}
          className={`w-full text-left px-3 pt-2.5 ${isHunter ? 'pb-2' : 'pb-2.5'} space-y-1.5 group cursor-pointer`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[var(--accent-color)] truncate">
                {guide.area}
              </div>
              <h4 className="text-[12.5px] font-bold text-white group-hover:text-[#FF8C3A] transition-colors leading-snug">
                {guide.title}
              </h4>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
              {isHunter ? (
                <span className="font-mono tabular-nums text-[10px] text-slate-400">
                  {doneCount}/{totalCount}
                </span>
              ) : (
                <span className="font-mono tabular-nums text-[10px] text-slate-400">
                  {guide.sections.length} Enc.
                </span>
              )}
              {onPullOutMiniWalkthrough && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPullOutMiniWalkthrough(guide);
                  }}
                  title="Pull Out Mini Pinnable Window"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/5 hover:bg-[#FF6B00]/20 border border-white/15 hover:border-[#FF6B00]/50 text-[10px] font-semibold text-slate-200 hover:text-[#FF8C3A] whitespace-nowrap transition-colors"
                >
                  <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span>Mini</span>
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenWalkthroughPopout(guide);
                }}
                title="Open Full 760px Expanded Walkthrough Guide"
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--accent-color)]/15 hover:bg-[var(--accent-color)]/25 border border-[var(--accent-color)]/45 text-[10px] font-semibold text-[var(--accent-color)] whitespace-nowrap transition-colors"
              >
                <Maximize2 className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                <span>Open Guide</span>
              </button>
            </div>
          </div>

          {/* 5-Field Structured Quick Summary on Secret Hunter Cards */}
          {isHunter && primarySection ? (
            <div className="space-y-1 pt-0.5 text-[10px]">
              <div className="flex items-start gap-1.5 text-emerald-300">
                <KeyRound className="w-3 h-3 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
                <span className="font-semibold leading-snug">
                  {primarySection.maskReward ?? guide.rewardSummary}
                </span>
              </div>

              {primarySection.districtLandmark && (
                <div className="flex items-start gap-1.5 text-slate-300">
                  <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-sky-400" aria-hidden="true" />
                  <span className="leading-snug">{primarySection.districtLandmark}</span>
                </div>
              )}

              <div
                className={`flex items-start gap-1.5 ${
                  isNightRequired ? 'text-amber-300 font-medium' : 'text-slate-300'
                }`}
              >
                <Clock className="w-3 h-3 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-snug">
                  {primarySection.timeRequirement ?? guide.timeWindow}
                </span>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[10.5px] text-slate-400 leading-snug line-clamp-2">
                {guide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span>{guide.timeWindow}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300/90 truncate">{guide.rewardSummary}</span>
              </div>
            </>
          )}
        </div>

        {/* Direct Mask/Key Checkboxes — Secret Hunters ONLY */}
        {isHunter && guide.checklistItems.length > 0 && (
          <div className="px-3 pb-2 pt-1.5 border-t border-white/[0.06] space-y-1">
            {guide.checklistItems.map((item) => {
              const checked = completedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompleted(item.id);
                  }}
                  className="w-full text-left flex items-center justify-between gap-2 py-0.5 text-[10.5px] hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {checked ? (
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span
                      className={`truncate ${
                        checked
                          ? 'line-through text-emerald-300/75'
                          : 'text-slate-200'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[9.5px] text-slate-500 shrink-0">
                    {checked ? 'Collected' : 'Mark'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Inline Expandable Full Step-by-Step Spawn Puzzle & Combat Warning for Secret Hunters */}
        {isHunter && guide.sections.length > 0 && (
          <div className="border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() =>
                setExpandedGuideId((prev) => (prev === guide.id ? null : guide.id))
              }
              aria-expanded={isExpanded}
              className="w-full px-3 py-1.5 flex items-center justify-between text-[10.5px] font-semibold text-slate-300 hover:text-white hover:bg-white/[0.03] transition-colors"
            >
              <span>
                {isExpanded
                  ? 'Hide Spawn Puzzle & Combat Warning'
                  : 'Show Step-by-Step Spawn Puzzle & Warning'}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>

            {isExpanded && (
              <div className="px-3 pb-3 pt-2 space-y-2.5 border-t border-white/[0.06] bg-[#0E1118]/75">
                {guide.sections.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setFocusedSection(guide.id, 'all')}
                      className={`px-2 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                        getFocusedSection(guide.id) === 'all'
                          ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)]'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      All ({guide.sections.length})
                    </button>
                    {guide.sections.map((sec, idx) => {
                      const active = getFocusedSection(guide.id) === sec.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => setFocusedSection(guide.id, sec.id)}
                          title={sec.title}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                            active
                              ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/60'
                              : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                          }`}
                        >
                          {getShortSectionLabel(sec, idx)}
                        </button>
                      );
                    })}
                  </div>
                )}

                {guide.sections
                  .filter(
                    (sec) =>
                      getFocusedSection(guide.id) === 'all' ||
                      getFocusedSection(guide.id) === sec.id
                  )
                  .map((section) => {
                    const focusedStepId = getFocusedStep(guide.id);
                    const indexedSteps = section.steps.map((step, sIdx) => ({
                      step,
                      sIdx,
                    }));
                    const hasFocusedStepInSection =
                      Boolean(focusedStepId) &&
                      section.steps.some((st) => st.id === focusedStepId);
                    const visibleSteps = hasFocusedStepInSection
                      ? indexedSteps.filter(({ step }) => step.id === focusedStepId)
                      : indexedSteps;

                    return (
                      <div
                        key={section.id}
                        className="rounded bg-[#131722] border border-white/[0.09] p-2.5 space-y-2"
                      >
                        {/* Header + Overlay Puzzle Button */}
                        <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-white/[0.07]">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF8C3A]">
                              Exact Step-by-Step Spawn Puzzle
                            </div>
                            {guide.sections.length > 1 && (
                              <div className="text-[11px] font-semibold text-white leading-snug mt-0.5">
                                {section.title}
                              </div>
                            )}
                          </div>
                          {onPullOutMiniWalkthrough && (
                            <button
                              type="button"
                              onClick={() =>
                                onPullOutMiniWalkthrough(
                                  guide,
                                  section.id,
                                  focusedStepId &&
                                    section.steps.some((st) => st.id === focusedStepId)
                                    ? focusedStepId
                                    : undefined
                                )
                              }
                              title={`Overlay "${section.title}"`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[9.5px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                            >
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              <span>
                                {focusedStepId &&
                                section.steps.some((st) => st.id === focusedStepId)
                                  ? 'Overlay Step'
                                  : 'Overlay'}
                              </span>
                            </button>
                          )}
                        </div>

                        {(() => {
                          const hunterSet = isHunter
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
                                <button
                                  type="button"
                                  onClick={() =>
                                    setZoomedHunterImg({ url: heroUrl, title: section.title })
                                  }
                                  className="w-full rounded border border-white/10 bg-black/45 overflow-hidden block cursor-zoom-in"
                                  title="Click to zoom image"
                                >
                                  <img
                                    src={heroUrl}
                                    alt={section.title}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                    className="w-full max-h-32 object-cover"
                                  />
                                </button>
                              )}
                              {gallery.length > 0 && (
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between text-[9px] text-slate-400">
                                    <span className="font-semibold text-amber-300/90">
                                      Hunter Hunt Screenshots ({gallery.length})
                                    </span>
                                    <span>Click any photo to zoom</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-1">
                                    {gallery.map((imgUrl, gIdx) => (
                                      <button
                                        key={`${section.id}-himg-${gIdx}`}
                                        type="button"
                                        onClick={() =>
                                          setZoomedHunterImg({
                                            url: imgUrl,
                                            title: `${section.title} — Photo ${gIdx + 1}`,
                                          })
                                        }
                                        className="rounded border border-white/12 bg-black/50 overflow-hidden aspect-video hover:border-amber-400/70 transition-colors cursor-zoom-in"
                                        title={`Zoom photo ${gIdx + 1}`}
                                      >
                                        <img
                                          src={imgUrl}
                                          alt={`${section.title} step screenshot ${gIdx + 1}`}
                                          loading="lazy"
                                          decoding="async"
                                          referrerPolicy="no-referrer"
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                          }}
                                          className="w-full h-full object-cover"
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Segmented Step Chips */}
                        {section.steps.length > 1 && (
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[9px] font-semibold text-slate-400 mr-0.5 inline-flex items-center gap-0.5">
                              <Layers className="w-2.5 h-2.5 text-cyan-400" aria-hidden="true" />
                              Focus:
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setFocusedStepByGuide((prev) => ({
                                  ...prev,
                                  [guide.id]: null,
                                }))
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-colors ${
                                !focusedStepId ||
                                !section.steps.some((st) => st.id === focusedStepId)
                                  ? 'bg-white/15 text-white border-white/30'
                                  : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white'
                              }`}
                            >
                              All
                            </button>
                            {section.steps.map((step, sIdx) => {
                              const isStepFocused = focusedStepId === step.id;
                              const stepChecked = completedIds.has(step.id);
                              return (
                                <button
                                  key={`${step.id}-chip`}
                                  type="button"
                                  onClick={() => toggleFocusedStep(guide.id, step.id)}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-colors ${
                                    isStepFocused
                                      ? 'bg-cyan-500/30 text-cyan-100 border-cyan-400/70'
                                      : stepChecked
                                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                        : 'bg-white/[0.03] text-slate-300 border-white/10 hover:text-white'
                                  }`}
                                >
                                  Step {sIdx + 1}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Numbered Step-by-Step Spawn Puzzle */}
                        <ol className="space-y-1">
                          {visibleSteps.map(({ step, sIdx }) => {
                            const stepChecked = completedIds.has(step.id);
                            const isStepFocused = focusedStepId === step.id;
                            const stepOverride = contentOverrides.get(
                              overrideKey('walkthrough_step', step.id)
                            );
                            const stepText = stepOverride?.title || step.text;
                            const stepDetail = stepOverride?.detail ?? step.detail;
                            const stepImageUrl = stepOverride?.image_url ?? step.imageUrl;
                            const stepImageCaption =
                              (typeof stepOverride?.metadata?.imageCaption === 'string'
                                ? stepOverride.metadata.imageCaption
                                : undefined) ?? step.imageCaption;
                            return (
                              <li
                                key={step.id}
                                className={`flex items-start gap-1.5 px-2 py-1.5 rounded border text-[10.5px] leading-snug transition-colors ${
                                  isStepFocused
                                    ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                                    : stepChecked
                                      ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-400'
                                      : 'bg-black/25 border-white/[0.06] text-slate-100 hover:border-white/20'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => onToggleCompleted(step.id)}
                                  title={
                                    stepChecked ? 'Mark step incomplete' : 'Mark step done'
                                  }
                                  className="shrink-0 mt-0.5"
                                >
                                  {stepChecked ? (
                                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Square className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleFocusedStep(guide.id, step.id)}
                                  className={`flex-1 text-left min-w-0 ${
                                    stepChecked && !isStepFocused
                                      ? 'line-through text-slate-500'
                                      : ''
                                  }`}
                                >
                                  <span
                                    className={`font-mono font-semibold mr-1 ${
                                      isStepFocused ? 'text-cyan-300' : 'text-[#FF8C3A]'
                                    }`}
                                  >
                                    Step {sIdx + 1}:
                                  </span>
                                  {stepText}
                                  {stepDetail && (
                                    <span className="block text-[9.5px] text-slate-400 font-normal leading-snug mt-0.5">
                                      {stepDetail}
                                    </span>
                                  )}
                                  {stepImageUrl && (
                                    <span className="block mt-1.5 rounded border border-white/10 bg-black/40 overflow-hidden">
                                      <img
                                        src={stepImageUrl}
                                        alt={stepImageCaption || stepText}
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none';
                                        }}
                                        className="w-full max-h-36 object-cover"
                                      />
                                      {stepImageCaption && (
                                        <span className="block px-1.5 py-0.5 text-[9px] text-slate-400 bg-black/50">
                                          {stepImageCaption}
                                        </span>
                                      )}
                                    </span>
                                  )}
                                </button>
                                {adminStatus.isAdmin && devEditEnabled && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingStepId(step.id);
                                    }}
                                    title="Edit step override (Admin)"
                                    className="p-1 rounded border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 shrink-0"
                                  >
                                    <Pencil className="w-2.5 h-2.5" aria-hidden="true" />
                                  </button>
                                )}
                                {onPullOutMiniWalkthrough && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onPullOutMiniWalkthrough(guide, section.id, step.id);
                                    }}
                                    title={`Overlay Step ${sIdx + 1}`}
                                    aria-label={`Overlay Step ${sIdx + 1}`}
                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold border shrink-0 transition-colors ${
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

                        {/* Combat Warning Callout */}
                        {(section.combatWarning || section.calloutTip) && (
                          <div className="rounded bg-rose-950/35 border border-rose-500/35 p-2 space-y-0.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-300">
                              <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Combat Warning</span>
                            </div>
                            <p className="text-[10px] text-rose-100/90 leading-snug">
                              {section.combatWarning ?? section.calloutTip}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* Inline Expandable Encounters for Incursions & Raids (STRICTLY ZERO CHECKBOXES — Mechanics First + Tips & Team Comp) */}
        {!isHunter && guide.sections.length > 0 && (
          <div className="border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() =>
                setExpandedGuideId((prev) => (prev === guide.id ? null : guide.id))
              }
              aria-expanded={isExpanded}
              className="w-full px-3 py-1.5 flex items-center justify-between text-[10.5px] font-semibold text-slate-300 hover:text-white hover:bg-white/[0.03] transition-colors"
            >
              <span>
                {isExpanded
                  ? 'Hide Encounter Walkthroughs'
                  : `Read ${guide.sections.length} Encounter Walkthroughs`}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>

            {isExpanded && (
              <div className="px-3 pb-3 pt-2 space-y-2.5 border-t border-white/[0.06] bg-[#0E1118]/75">
                {/* Segmented Encounter Switcher */}
                {guide.sections.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setFocusedSection(guide.id, 'all')}
                      className={`px-2 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                        getFocusedSection(guide.id) === 'all'
                          ? 'bg-[var(--accent-color)] text-[#0F1117] border-[var(--accent-color)]'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      All ({guide.sections.length})
                    </button>
                    {guide.sections.map((sec, idx) => {
                      const active = getFocusedSection(guide.id) === sec.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => setFocusedSection(guide.id, sec.id)}
                          title={sec.title}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-semibold border transition-colors ${
                            active
                              ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/60'
                              : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
                          }`}
                        >
                          {getShortSectionLabel(sec, idx)}
                        </button>
                      );
                    })}
                  </div>
                )}

                {guide.sections
                  .filter(
                    (sec) =>
                      getFocusedSection(guide.id) === 'all' ||
                      getFocusedSection(guide.id) === sec.id
                  )
                  .map((section) => {
                    const focusedStepId = getFocusedStep(guide.id);
                    const hasFocusedStepInSection =
                      Boolean(focusedStepId) &&
                      section.steps.some((st) => st.id === focusedStepId);

                    return (
                      <div
                        key={section.id}
                        className="rounded bg-[#131722] border border-white/[0.09] p-2.5 space-y-2"
                      >
                        <div className="pb-1.5 border-b border-white/[0.07] flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h5 className="text-[11.5px] font-bold text-white leading-snug">
                              {section.title}
                            </h5>
                            {section.subtitle && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {section.subtitle}
                              </div>
                            )}
                          </div>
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
                              title={`Overlay "${section.title}" in mini window`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[9.5px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                            >
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              <span>
                                {hasFocusedStepInSection ? 'Overlay Step' : 'Overlay'}
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Part A — Step-by-Step Mechanics (Zero Checkboxes, Click Step to Focus & Overlay) */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                              Step-by-Step Mechanics
                            </div>
                            <span className="text-[9px] text-slate-500">
                              Click step to focus
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-200 leading-relaxed">
                            {section.summary}
                          </p>
                          <ol className="space-y-1">
                            {section.steps.map((step, sIdx) => {
                              const isStepFocused = focusedStepId === step.id;
                              return (
                                <li
                                  key={step.id}
                                  className={`flex items-start gap-1.5 px-2 py-1.5 rounded border text-[10.5px] leading-snug transition-colors ${
                                    isStepFocused
                                      ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                                      : 'bg-black/25 border-white/[0.05] text-slate-100 hover:border-white/20'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleFocusedStep(guide.id, step.id)}
                                    className="flex items-start gap-1.5 flex-1 min-w-0 text-left"
                                  >
                                    <span
                                      className={`font-mono tabular-nums text-[9.5px] font-semibold shrink-0 mt-0.5 ${
                                        isStepFocused ? 'text-cyan-300' : 'text-[#FF8C3A]'
                                      }`}
                                    >
                                      {sIdx + 1}.
                                    </span>
                                    <span>{step.text}</span>
                                  </button>
                                  {onPullOutMiniWalkthrough && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onPullOutMiniWalkthrough(guide, section.id, step.id);
                                      }}
                                      title={`Overlay Step ${sIdx + 1}`}
                                      aria-label={`Overlay Step ${sIdx + 1}`}
                                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold border shrink-0 transition-colors ${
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
                        </div>

                        {/* Part B — Separate Tips & Recommended Team Comp Callout Box */}
                        {(section.recommendedTeamComp ||
                          (section.tips && section.tips.length > 0)) && (
                          <div className="rounded bg-[#171C28] border border-[#FF6B00]/30 p-2 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#FF8C3A]">
                              <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Tips &amp; Recommended Team Comp</span>
                            </div>

                            {section.recommendedTeamComp && (
                              <div className="text-[10.5px] text-white leading-snug">
                                <span className="text-slate-400 font-medium">
                                  Recommended Comp:{' '}
                                </span>
                                <span className="font-semibold text-amber-100">
                                  {section.recommendedTeamComp}
                                </span>
                              </div>
                            )}

                            {section.tips && section.tips.length > 0 && (
                              <ul className="space-y-1 pt-1 border-t border-white/[0.08]">
                                {section.tips.map((tip, tIdx) => (
                                  <li
                                    key={`${section.id}-inline-tip-${tIdx}`}
                                    className="flex items-start gap-1.5 text-[10px] text-slate-200 leading-snug"
                                  >
                                    <span
                                      className="text-[#FF8C3A] shrink-0"
                                      aria-hidden="true"
                                    >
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
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Header & Pop-Out Hint */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white tracking-tight">
            Tactical Walkthroughs
          </h2>
          <p className="text-[10.5px] text-slate-400">
            Expand a guide, click an encounter or step to focus it, then click Overlay
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 shrink-0 pt-0.5">
          <Pin className="w-3 h-3 text-[var(--accent-color)]" aria-hidden="true" />
          <span>{isLoggedIn ? 'Cloud Synced' : 'Local Save'}</span>
        </span>
      </div>

      {/* 3 Primary Category Tabs: Incursions | Raids (8P) | Secret Hunters */}
      <div
        role="tablist"
        aria-label="Walkthrough categories"
        className="grid grid-cols-3 gap-1 p-1 rounded bg-[#0E1118] border border-white/10"
      >
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab.id)}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--accent-color)] text-[#0F1117]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Secret Hunters Region Sub-Filter + Ivory / Off-White / Ash / Nightmare Key Progress */}
      {category === 'hunter' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1">
            {HUNTER_REGIONS.map((reg) => {
              const active = hunterRegion === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setHunterRegion(reg.id)}
                  className={`px-2 py-1 text-[10px] font-semibold rounded border whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white/15 text-white border-[var(--accent-color)]/70'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200'
                  }`}
                >
                  {reg.label}
                </button>
              );
            })}
          </div>

          {/* Compact Key Checklist Grid (Ivory · Off-White · Ash · Nightmare) */}
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            {(
              [
                { label: 'Ivory Keys', data: keyProgress.dc, region: 'D.C. · Ivory' },
                { label: 'Off-White Keys', data: keyProgress.nyc, region: 'NYC · Off-White' },
                { label: 'Ash Keys', data: keyProgress.brooklyn, region: 'Brooklyn · Ash' },
                {
                  label: 'Nightmare Keys',
                  data: keyProgress.central_park,
                  region: 'Central Park · Nightmare',
                },
              ] as const
            ).map((k) => (
              <div
                key={k.label}
                className="px-2 py-1.5 rounded bg-[#111520] border border-white/[0.08] space-y-0.5"
              >
                <div className="flex items-center justify-between text-slate-400 gap-1">
                  <span className="truncate">{k.region}</span>
                  <KeyRound className="w-2.5 h-2.5 text-amber-300 shrink-0" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-mono tabular-nums font-bold text-white text-[11px]">
                    {k.data.keysEarned}/{k.data.keysTotal}{' '}
                    <span className="text-[9.5px] font-normal text-slate-400">keys</span>
                  </div>
                  <div className="font-mono tabular-nums text-[9.5px] text-emerald-300/90">
                    {k.data.masksDone}/{k.data.masksTotal} masks
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guide Cards List */}
      {filteredGuides.length === 0 ? (
        <div className="py-8 px-4 text-center rounded bg-[#141720] border border-white/10 text-xs text-slate-400">
          No walkthroughs available for this category.
        </div>
      ) : groupedHunterRegions ? (
        <div className="space-y-4">
          {groupedHunterRegions.map(({ meta, progress, guides }) => (
            <section key={meta.id} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 pb-1 border-b border-white/10">
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-white">{meta.title}</h3>
                  <p className="text-[10px] text-slate-400 leading-snug">
                    {meta.chestReward}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-[10px] text-[#FF8C3A] shrink-0">
                  {progress.masksDone}/{meta.totalHunters}
                </span>
              </div>
              <div className="space-y-2">{guides.map((g) => renderGuideCard(g))}</div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredGuides.map((g) => renderGuideCard(g))}
        </div>
      )}

      {editingStepId && adminStatus.isAdmin && devEditEnabled && (
        <DevOverrideEditorModal
          entityType="walkthrough_step"
          entityId={editingStepId}
          heading="Walkthrough Step"
          initial={contentOverrides.get(overrideKey('walkthrough_step', editingStepId))}
          onClose={() => setEditingStepId(null)}
        />
      )}

      {zoomedHunterImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedHunterImg.title}
          onClick={() => setZoomedHunterImg(null)}
          className="fixed inset-0 z-[110] bg-black/88 flex flex-col items-center justify-center p-4 gap-2 cursor-zoom-out"
        >
          <div className="flex items-center justify-between gap-2 w-full max-w-3xl">
            <span className="text-xs font-semibold text-white truncate">
              {zoomedHunterImg.title}
            </span>
            <button
              type="button"
              onClick={() => setZoomedHunterImg(null)}
              className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
          <img
            src={zoomedHunterImg.url}
            alt={zoomedHunterImg.title}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] object-contain rounded border border-white/20 bg-black/60 cursor-default"
          />
        </div>
      )}
    </div>
  );
}
