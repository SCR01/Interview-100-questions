import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Search, X } from 'lucide-react';
import { fetchBookmarks } from '../lib/api';
import type { StudyProgress } from '../lib/progress';
import type { PublicQuestionItem, TrackMeta, TrackSlug } from '../types';
import { QuestionCard } from '../components/QuestionCard';

interface BookmarksPageProps {
  tracks: TrackMeta[];
  progress: StudyProgress;
  unlocked: boolean;
  unlockVersion: number;
  onNavigate: (path: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenUnlock: () => void;
}

export const BookmarksPage: React.FC<BookmarksPageProps> = ({
  tracks,
  progress,
  unlocked,
  unlockVersion,
  onNavigate,
  onToggleComplete,
  onToggleBookmark,
  onOpenUnlock,
}) => {
  const [items, setItems] = useState<PublicQuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [trackFilter, setTrackFilter] = useState<TrackSlug | 'all'>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const trackLabelBySlug = useMemo(
    () => Object.fromEntries(tracks.map((t) => [t.slug, t.shortTitle])) as Record<string, string>,
    [tracks]
  );

  useEffect(() => {
    if (progress.bookmarkedIds.length === 0) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchBookmarks(progress.bookmarkedIds)
      .then((res) => {
        if (cancelled) return;
        setItems(res.questions);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [progress.bookmarkedIds, unlocked, unlockVersion]);

  const completedSet = useMemo(
    () => new Set(progress.completedIds),
    [progress.completedIds]
  );
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedIds),
    [progress.bookmarkedIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.prompt} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, trackFilter, search]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="gentle-fade mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <a
        href="/"
        onClick={(e) => handleLink(e, '/')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6573] hover:text-[#1B3B6F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Library</span>
      </a>

      <div className="mt-4 border-b border-[#E6E3DC] pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#69707D]">
          Saved Reading List
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#14171F] sm:text-4xl">
          Bookmarked Questions
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#474E5B]">
          Review high-priority questions saved across all six career tracks. Bookmarks
          persist automatically in this browser.
        </p>
      </div>

      {progress.bookmarkedIds.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#E6E3DC] bg-white px-6 py-16 text-center">
          <Bookmark className="mx-auto h-7 w-7 text-[#9CA3AF]" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-xl font-medium text-[#14171F]">
            No bookmarks saved yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5E6573]">
            Open any career track and press Save on the questions you want to revisit
            before an interview loop.
          </p>
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="mt-6 inline-flex items-center rounded-md bg-[#14171F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1B3B6F]"
          >
            Browse Career Tracks
          </a>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-4 rounded-lg border border-[#E6E3DC] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69707D]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved bookmarks…"
                aria-label="Search bookmarked questions"
                className="w-full rounded-md border border-[#D8D4CA] bg-[#FCFBFA] py-2 pl-9 pr-9 text-sm text-[#14171F] focus:border-[#1B3B6F] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#69707D] hover:text-[#14171F]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`cursor-pointer rounded px-2.5 py-1 text-xs ${
                  trackFilter === 'all'
                    ? 'bg-[#14171F] font-medium text-white'
                    : 'bg-[#F3F1EC] text-[#474E5B] hover:bg-[#E7E4DC]'
                }`}
              >
                All ({items.length})
              </button>
              {tracks.map((track) => {
                const count = items.filter((q) => q.track === track.slug).length;
                if (count === 0) return null;
                return (
                  <button
                    key={track.slug}
                    type="button"
                    onClick={() => setTrackFilter(track.slug)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-xs ${
                      trackFilter === track.slug
                        ? 'bg-[#1B3B6F] font-medium text-white'
                        : 'bg-[#F3F1EC] text-[#474E5B] hover:bg-[#E7E4DC]'
                    }`}
                  >
                    {track.shortTitle} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="rounded-lg border border-[#E6E3DC] bg-white p-6 text-sm text-[#5E6573]">
                Loading saved questions…
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-lg border border-[#E6E3DC] bg-white px-6 py-10 text-center text-sm text-[#5E6573]">
                No saved bookmarks match your current filter.
              </div>
            ) : (
              filtered.map((question, idx) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  expanded={expandedId === question.id}
                  completed={completedSet.has(question.id)}
                  bookmarked={bookmarkedSet.has(question.id)}
                  showTrackLabel={trackLabelBySlug[question.track] || question.track}
                  onToggleExpand={() =>
                    setExpandedId((prev) =>
                      prev === question.id ? null : question.id
                    )
                  }
                  onToggleComplete={() => onToggleComplete(question.id)}
                  onToggleBookmark={() => onToggleBookmark(question.id)}
                  onOpenUnlock={onOpenUnlock}
                  onPrev={
                    idx > 0 ? () => setExpandedId(filtered[idx - 1].id) : undefined
                  }
                  onNext={
                    idx < filtered.length - 1
                      ? () => setExpandedId(filtered[idx + 1].id)
                      : undefined
                  }
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};
