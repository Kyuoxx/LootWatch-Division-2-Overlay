import { useMemo, useState } from 'react';
import { Newspaper, ExternalLink, RefreshCw, Tag } from 'lucide-react';
import { openExternalUrl } from '../lib/tauriOverlay';
import type {
  DivGamingNewsArticle,
  FeedSyncStatus,
} from '../types/lootwatch';

interface NewsTabProps {
  news: DivGamingNewsArticle[];
  divGamingStatus?: FeedSyncStatus;
  isRefreshing?: boolean;
  onRefreshLive?: () => void;
  compact: boolean;
}

type NewsFilterMode = 'all' | 'patch_notes' | 'events';

/** Extracts official Title Update / Season build tags from headlines (e.g. TUY8S4.1, Y8S4, TU22.1). */
function extractBuildTag(title: string): string | null {
  const match = title.match(/\b(TU\s?Y\d+S\d+(?:\.\d+)?|TU\s?\d+(?:\.\d+)?|Y\d+S\d+(?:\.\d+)?)\b/i);
  return match ? match[1].replace(/\s+/g, '').toUpperCase() : null;
}

function isEventOrDealArticle(article: DivGamingNewsArticle): boolean {
  const hay = `${article.title} ${article.summary}`.toLowerCase();
  return (
    hay.includes('event') ||
    hay.includes('polar light') ||
    hay.includes('livestream') ||
    hay.includes('fest') ||
    hay.includes('discount') ||
    hay.includes('sale') ||
    hay.includes('save up to') ||
    hay.includes('season')
  );
}

export function NewsTab({
  news,
  divGamingStatus,
  isRefreshing = false,
  onRefreshLive,
  compact,
}: NewsTabProps) {
  const [filterMode, setFilterMode] = useState<NewsFilterMode>('all');

  // Filter out any non-English or duplicate titles defensively on render
  const cleanNews = useMemo(() => {
    const seen = new Set<string>();
    const out: DivGamingNewsArticle[] = [];
    for (const article of news) {
      if (/[\u0400-\u04FF]/.test(article.title)) continue;
      const key = article.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(article);
    }
    return out;
  }, [news]);

  const patchNotesCount = useMemo(
    () =>
      cleanNews.filter(
        (article) =>
          article.category === 'Patch Notes' || Boolean(extractBuildTag(article.title))
      ).length,
    [cleanNews]
  );

  const eventsCount = useMemo(
    () => cleanNews.filter((article) => isEventOrDealArticle(article)).length,
    [cleanNews]
  );

  const latestBuildTag = useMemo(() => {
    for (const article of cleanNews) {
      const tag = extractBuildTag(article.title);
      if (tag) return tag;
    }
    return null;
  }, [cleanNews]);

  const visibleArticles = useMemo(() => {
    if (filterMode === 'patch_notes') {
      return cleanNews.filter(
        (article) =>
          article.category === 'Patch Notes' || Boolean(extractBuildTag(article.title))
      );
    }
    if (filterMode === 'events') {
      return cleanNews.filter((article) => isEventOrDealArticle(article));
    }
    return cleanNews;
  }, [cleanNews, filterMode]);

  return (
    <div className="space-y-3">
      {/* Header: Live Official Division 2 Intel */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Newspaper
              className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-xs font-semibold text-white">
              Official Division 2 News
            </h2>
            {latestBuildTag && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/45 font-mono text-[9px] font-bold text-amber-200">
                <Tag className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                {latestBuildTag}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] mt-0.5 truncate">
            {divGamingStatus ? (
              <span
                className={
                  divGamingStatus.live ? 'text-emerald-300/90' : 'text-amber-300'
                }
              >
                {divGamingStatus.label}
              </span>
            ) : (
              <span className="text-slate-400">Live feed</span>
            )}
            <span className="text-slate-600">·</span>
            <span className="text-slate-500">Official Steam &amp; DivGaming</span>
          </div>
        </div>

        {onRefreshLive && (
          <button
            type="button"
            onClick={onRefreshLive}
            disabled={isRefreshing}
            aria-label="Refresh live Division 2 news"
            className="flex items-center gap-1 px-2 py-1 rounded bg-white/[0.05] border border-white/10 text-[10px] font-medium text-slate-300 hover:text-white shrink-0 whitespace-nowrap"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        )}
      </div>

      {/* Filter Bar: All | Patch Notes | Events & Deals */}
      <div
        role="tablist"
        aria-label="Filter Division 2 news"
        className="grid grid-cols-3 gap-1 p-1 rounded bg-[#0E1118] border border-white/10"
      >
        {(
          [
            { id: 'all', label: 'All', count: cleanNews.length },
            { id: 'patch_notes', label: 'Patches', count: patchNotesCount },
            { id: 'events', label: 'Events', count: eventsCount },
          ] as const
        ).map((tab) => {
          const active = filterMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilterMode(tab.id)}
              className={`py-1 px-2 rounded text-[10.5px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--accent-color)] text-[#0F1117]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[9.5px] tabular-nums ${
                  active ? 'text-[#0F1117]/80' : 'text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Articles Feed */}
      <div className="space-y-2">
        {cleanNews.length === 0 ? (
          <div className="p-3 rounded bg-[#13161F] border border-amber-500/30 space-y-1.5 text-[11px]">
            <div className="font-semibold text-amber-300">
              {isRefreshing
                ? 'Fetching official Division 2 announcements…'
                : 'Unable to load official Division 2 news'}
            </div>
            <p className="text-[10.5px] text-slate-300 leading-snug">
              {divGamingStatus?.detail ||
                'Official announcements could not be reached. Check your connection and hit Sync.'}
            </p>
            {onRefreshLive && (
              <button
                type="button"
                onClick={onRefreshLive}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--accent-color)]/15 border border-[var(--accent-color)]/40 text-[10.5px] font-semibold text-[var(--accent-color)] hover:bg-[var(--accent-color)]/25"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Retry Feed</span>
              </button>
            )}
          </div>
        ) : visibleArticles.length === 0 ? (
          <div className="p-3 rounded bg-[#13161F] border border-white/10 text-center space-y-1.5 text-[11px]">
            <div className="font-semibold text-slate-200">
              No matching articles in this feed window
            </div>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="inline-flex items-center px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-[10px] font-semibold text-white border border-white/10"
            >
              Show All News
            </button>
          </div>
        ) : (
          visibleArticles.map((article) => {
            const buildTag = extractBuildTag(article.title);
            const isPatch =
              article.category === 'Patch Notes' || Boolean(buildTag);
            return (
              <article
                key={article.id}
                className={`${
                  compact ? 'p-2.5' : 'p-3'
                } rounded bg-[#13161F] border border-white/10 hover:border-white/20 transition-colors space-y-1.5`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide shrink-0 ${
                        isPatch
                          ? 'bg-amber-500/15 text-amber-200 border border-amber-400/35'
                          : 'bg-[var(--accent-color)]/15 text-[var(--accent-color)] border border-[var(--accent-color)]/35'
                      }`}
                    >
                      {buildTag ?? article.category}
                    </span>
                    {article.sourceName && (
                      <span className="text-slate-400 truncate">
                        {article.sourceName}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                    {article.date}
                  </span>
                </div>

                {article.url ? (
                  <button
                    type="button"
                    onClick={() => void openExternalUrl(article.url!)}
                    className="text-left block w-full group"
                  >
                    <h3 className="text-xs font-semibold text-white group-hover:text-[var(--accent-color)] leading-snug transition-colors">
                      {article.title}
                    </h3>
                  </button>
                ) : (
                  <h3 className="text-xs font-semibold text-white leading-snug">
                    {article.title}
                  </h3>
                )}

                <p className="text-[11px] text-slate-300 leading-snug line-clamp-3">
                  {article.summary}
                </p>

                {article.url && (
                  <button
                    type="button"
                    onClick={() => void openExternalUrl(article.url!)}
                    className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--accent-color)] hover:underline pt-0.5"
                  >
                    <span>Read full post</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
