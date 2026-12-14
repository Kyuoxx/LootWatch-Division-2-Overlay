import { Newspaper, ExternalLink, RefreshCw } from 'lucide-react';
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

export function NewsTab({
  news,
  divGamingStatus,
  isRefreshing = false,
  onRefreshLive,
  compact,
}: NewsTabProps) {
  return (
    <div className="space-y-3">
      {/* Header: Live SHD Wire & Patch Notes */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Newspaper
              className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-xs font-semibold text-white truncate">
              SHD Wire &amp; Patch Notes
            </h2>
            <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
              · {news.length}
            </span>
          </div>
          {divGamingStatus && (
            <div className="flex items-center gap-1.5 text-[10px] mt-0.5 truncate">
              <span
                className={
                  divGamingStatus.live ? 'text-emerald-300/90' : 'text-amber-300'
                }
              >
                {divGamingStatus.label}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-500">divgaming.com</span>
            </div>
          )}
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

      {/* LIVE SHD WIRE NEWS & PATCH NOTES (Newest First — Zero Placeholder Articles) */}
      <div className="space-y-2">
        {news.length === 0 ? (
          <div className="p-3 rounded bg-[#13161F] border border-amber-500/30 space-y-1.5 text-[11px]">
            <div className="font-semibold text-amber-300">
              {isRefreshing
                ? 'Fetching live Division 2 news from divgaming.com…'
                : 'Unable to load live Division 2 news'}
            </div>
            <p className="text-[10.5px] text-slate-300 leading-snug">
              {divGamingStatus?.detail ||
                'Live DivGaming news could not be fetched. Check your connection and retry.'}
            </p>
            {onRefreshLive && (
              <button
                type="button"
                onClick={onRefreshLive}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--accent-color)]/15 border border-[var(--accent-color)]/40 text-[10.5px] font-semibold text-[var(--accent-color)] hover:bg-[var(--accent-color)]/25"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Retry Live Feed</span>
              </button>
            )}
          </div>
        ) : (
          news.map((article) => (
            <article
              key={article.id}
              className={`${
                compact ? 'p-2.5' : 'p-3'
              } rounded bg-[#13161F] border border-white/10 hover:border-white/20 transition-colors space-y-1`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-[var(--accent-color)] shrink-0">
                    {article.category}
                  </span>
                  {article.sourceName && (
                    <span className="text-slate-400 truncate">
                      · {article.sourceName}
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

              <p className="text-[11px] text-slate-300 leading-snug">
                {article.summary}
              </p>

              {article.url && (
                <button
                  type="button"
                  onClick={() => void openExternalUrl(article.url!)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--accent-color)] hover:underline pt-0.5"
                >
                  <span>
                    Open full article
                    {article.sourceName ? ` (${article.sourceName})` : ''}
                  </span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
