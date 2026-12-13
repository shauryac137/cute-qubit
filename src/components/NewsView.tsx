import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, Rss } from 'lucide-react';
import { SectionDetails } from './SectionDetails';

type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  date: string | null;
  summary: string;
};

function relativeDate(iso: string | null): string {
  if (!iso) return 'Date not listed';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 'Date not listed';
  const diff = Math.max(0, Date.now() - then);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function NewsView() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [sourceCount, setSourceCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/news', { cache: 'no-store' });
      if (!response.ok) throw new Error('News is unavailable right now.');
      const data = (await response.json()) as { items?: NewsItem[]; updatedAt?: string | null; sourceCount?: number };
      setItems(data.items ?? []);
      setUpdatedAt(data.updatedAt ?? null);
      setSourceCount(data.sourceCount ?? new Set((data.items ?? []).map((item) => item.source)).size);
    } catch {
      setError('The news feed could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-5">
      <header className="sage-card glass-panel p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 dark:border-violet-400/30 text-violet-700 dark:text-violet-300 text-xs font-bold">
              <Rss size={13} /> Quantum news
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black">Fresh from the quantum frontier</h2>
              <SectionDetails
                label="Quantum news"
                details="A curated feed of free quantum physics and quantum computing news from reputable public RSS sources. Each article opens at its original publisher."
              />
            </div>
            <p className="text-sm opacity-80 max-w-3xl leading-relaxed">
              Free, up-to-date stories from physics and quantum-information sources. We summarise the headline and link to the original article; every source is named.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 px-3 py-2 text-[11px] font-bold text-violet-700 dark:text-violet-300 hover:bg-violet-400/10 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Updating…' : 'Refresh'}
            </button>
            <div className="text-[11px] opacity-60">
              {updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Feed status: loading'}
            </div>
          </div>
        </div>
        {sourceCount > 0 && (
          <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wider opacity-60">
            {Array.from(new Set(items.map((item) => item.source))).map((source) => (
              <span key={source} className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 dark:border-white/10 dark:bg-white/5">
                {source}
              </span>
            ))}
          </div>
        )}
      </header>

      {error && (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="sage-card p-10 text-center text-sm opacity-70">Loading the latest quantum news…</div>
      ) : items.length === 0 ? (
        <div className="sage-card p-10 text-center text-sm opacity-70">
          No news items are available right now. Try refreshing in a moment.
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {items.slice(0, 18).map((item) => (
            <article key={item.id} className="sage-card p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="rounded-full bg-violet-500/15 px-2 py-1 text-violet-700 dark:text-violet-300">{item.source}</span>
                <span className="opacity-60">{relativeDate(item.date)}</span>
              </div>
              <h3 className="text-lg font-black leading-snug">{item.title}</h3>
              {item.summary && <p className="text-xs leading-5 opacity-80">{item.summary}</p>}
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 text-[11px] font-black text-violet-700 dark:text-violet-300 hover:underline"
              >
                Read at the source <ExternalLink size={12} />
              </a>
            </article>
          ))}
        </div>
      )}

      <p className="px-1 text-[10px] leading-5 opacity-50">
        News is fetched from public RSS feeds and cached for up to 10 minutes. It is not a substitute for the original article or professional advice.
      </p>
    </div>
  );
}