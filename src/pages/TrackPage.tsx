import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lock,
  LockOpen,
  Search,
  X,
} from 'lucide-react';
import { fetchTrackQuestions } from '../lib/api';
import { countForTrack, type StudyProgress } from '../lib/progress';
import {
  CATEGORIES,
  DIFFICULTIES,
  type Difficulty,
  type PublicQuestionItem,
  type QuestionCategory,
  type TrackMeta,
  type TrackSlug,
} from '../types';
import { QuestionCard } from '../components/QuestionCard';
import { TrackCoverImage } from '../components/TrackCoverImage';

type StatusFilter = 'all' | 'remaining' | 'completed' | 'bookmarked';

interface TrackPageProps {
  slug: TrackSlug;
  tracks: TrackMeta[];
  progress: StudyProgress;
  unlocked: boolean;
  unlockVersion: number;
  onNavigate: (path: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenUnlock: () => void;
}

export const TrackPage: React.FC<TrackPageProps> = ({
  slug,
  tracks,
  progress,
  unlocked,
  unlockVersion,
  onNavigate,
  onToggleComplete,
  onToggleBookmark,
  onOpenUnlock,
}) => {
  const [trackMeta, setTrackMeta] = useState<TrackMeta | null>(
    () => tracks.find((t) => t.slug === slug) ?? null
  );
  const [questions, setQuestions] = useState<PublicQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);

  // Sync metadata when tracks list finishes loading or slug switches
  useEffect(() => {
    setTrackMeta(tracks.find((t) => t.slug === slug) ?? null);
  }, [tracks, slug]);

  // Reset filters when switching track
  useEffect(() => {
    setCategoryFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setSearchInput('');
    setDebouncedQuery('');
    setFocusMode(false);
    setExpandedId(null);
  }, [slug]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(searchInput), 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchTrackQuestions(slug, {
      category: categoryFilter,
      difficulty: difficultyFilter,
      q: debouncedQuery,
    })
      .then((res) => {
        if (cancelled) return;
        setTrackMeta(res.track);
        setQuestions(res.questions);
        setExpandedId((prev) => {
          if (prev && res.questions.some((item) => item.id === prev)) return prev;
          return res.questions[0]?.id ?? null;
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load questions for this track.'
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, categoryFilter, difficultyFilter, debouncedQuery, unlocked, unlockVersion]);

  const completedSet = useMemo(
    () => new Set(progress.completedIds),
    [progress.completedIds]
  );
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedIds),
    [progress.bookmarkedIds]
  );

  const visibleQuestions = useMemo(() => {
    if (statusFilter === 'all') return questions;
    return questions.filter((item) => {
      if (statusFilter === 'completed') return completedSet.has(item.id);
      if (statusFilter === 'remaining') return !completedSet.has(item.id);
      if (statusFilter === 'bookmarked') return bookmarkedSet.has(item.id);
      return true;
    });
  }, [questions, statusFilter, completedSet, bookmarkedSet]);

  const activeIndex = useMemo(() => {
    if (!expandedId) return -1;
    return visibleQuestions.findIndex((item) => item.id === expandedId);
  }, [visibleQuestions, expandedId]);

  const jumpToQuestion = (index: number) => {
    const target = visibleQuestions[index];
    if (!target) return;
    setExpandedId(target.id);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`question-${target.id}`);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    });
  };

  // Keyboard Left/Right navigation for expanded question
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeIndex < 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && activeIndex < visibleQuestions.length - 1) {
        jumpToQuestion(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        jumpToQuestion(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const currentTrackIndex = tracks.findIndex((t) => t.slug === slug);
  const prevTrack = currentTrackIndex > 0 ? tracks[currentTrackIndex - 1] : null;
  const nextTrack =
    currentTrackIndex >= 0 && currentTrackIndex < tracks.length - 1
      ? tracks[currentTrackIndex + 1]
      : null;

  const doneInTrack = countForTrack(progress.completedIds, slug);
  const totalInTrack = trackMeta?.totalQuestions ?? 100;
  const pct = totalInTrack > 0 ? Math.round((doneInTrack / totalInTrack) * 100) : 0;

  const hasActiveFilters =
    categoryFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all' ||
    searchInput.trim() !== '';

  const resetFilters = () => {
    setCategoryFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setSearchInput('');
    setDebouncedQuery('');
  };

  const renderedQuestions =
    focusMode && activeIndex >= 0
      ? [visibleQuestions[activeIndex]]
      : visibleQuestions;

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="gentle-fade">
      {/* Track Masthead */}
      <section className="border-b border-[#E6E3DC] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6573] transition-colors hover:text-[#1B3B6F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Library</span>
          </a>

          <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#5E6573]">
                <span className="font-medium uppercase tracking-[0.08em] text-[#1B3B6F]">
                  {trackMeta?.volume || 'Volume'}
                </span>
                <span aria-hidden="true" className="text-[#B8BCC6]">
                  ·
                </span>
                <span className="tabular-nums">{totalInTrack} Questions</span>
                <span aria-hidden="true" className="text-[#B8BCC6]">
                  ·
                </span>
                {unlocked ? (
                  <span className="inline-flex items-center gap-1 text-[#14532D]">
                    <LockOpen className="h-3 w-3" aria-hidden="true" />
                    <span>All answers unlocked</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenUnlock}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#1B3B6F] underline underline-offset-4 hover:text-[#142C54]"
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Unlock all answers</span>
                  </button>
                )}
              </div>

              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#14171F] sm:text-4xl">
                {trackMeta?.title || 'Loading track…'}
              </h1>
              <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-[#474E5B]">
                {trackMeta?.description}
              </p>

              {trackMeta?.focusAreas && trackMeta.focusAreas.length > 0 && (
                <p className="mt-4 text-xs text-[#5E6573]">
                  Focus: {trackMeta.focusAreas.join(' · ')}
                </p>
              )}

              {/* Per-role Progress Bar */}
              <div className="mt-6 max-w-md">
                <div className="flex items-center justify-between text-xs text-[#474E5B]">
                  <span className="tabular-nums">
                    {doneInTrack} of {totalInTrack} completed
                  </span>
                  <span className="font-mono font-medium text-[#14171F] tabular-nums">
                    {pct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
                  <div
                    className="h-full rounded-full bg-[#1B3B6F] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-5 lg:col-span-4">
              <div className="overflow-hidden rounded-lg border border-[#E4E1D9] shadow-[0_2px_8px_-4px_rgba(20,23,31,0.08)]">
                <TrackCoverImage
                  slug={slug}
                  title={trackMeta?.title || slug}
                  aspectClass="aspect-[16/10]"
                  variant="masthead"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Controls */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-5 rounded-lg border border-[#E6E3DC] bg-white p-4 sm:p-5">
          {/* Search + Focus toggle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69707D]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search questions, topics, or concepts…"
                aria-label="Search questions in this track"
                className="w-full rounded-md border border-[#D8D4CA] bg-[#FCFBFA] py-2 pl-9 pr-9 text-sm text-[#14171F] placeholder:text-[#7E8594] focus:border-[#1B3B6F] focus:bg-white"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#69707D] hover:text-[#14171F]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-[#5E6573] tabular-nums">
                {visibleQuestions.length} shown
              </span>
              <button
                type="button"
                onClick={() => {
                  setFocusMode((prev) => !prev);
                  if (!expandedId && visibleQuestions[0]) {
                    setExpandedId(visibleQuestions[0].id);
                  }
                }}
                aria-pressed={focusMode}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  focusMode
                    ? 'border-[#1B3B6F] bg-[#1B3B6F] text-white'
                    : 'border-[#D8D4CA] bg-white text-[#374151] hover:border-[#1B3B6F] hover:text-[#1B3B6F]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{focusMode ? 'Exit focus reader' : 'Focus reader'}</span>
              </button>
            </div>
          </div>

          {/* Category Filter Row */}
          <div className="border-t border-[#F0EEE9] pt-4">
            <div
              role="group"
              aria-label="Filter by category"
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`cursor-pointer border-b-2 pb-1 text-xs transition-colors ${
                  categoryFilter === 'all'
                    ? 'border-[#1B3B6F] font-medium text-[#14171F]'
                    : 'border-transparent text-[#5E6573] hover:text-[#14171F]'
                }`}
              >
                All <span className="font-mono tabular-nums">{totalInTrack}</span>
              </button>
              {CATEGORIES.map((cat) => {
                const count =
                  trackMeta?.categoryCounts?.[cat.id] ?? cat.targetCount;
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`cursor-pointer border-b-2 pb-1 text-xs transition-colors ${
                      active
                        ? 'border-[#1B3B6F] font-medium text-[#14171F]'
                        : 'border-transparent text-[#5E6573] hover:text-[#14171F]'
                    }`}
                  >
                    {cat.shortLabel}{' '}
                    <span className="font-mono tabular-nums text-[#69707D]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F0EEE9] pt-3.5">
            <div
              role="group"
              aria-label="Filter by difficulty"
              className="flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                Level
              </span>
              {(['all', ...DIFFICULTIES] as const).map((level) => {
                const active = difficultyFilter === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficultyFilter(level)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'bg-[#14171F] font-medium text-white'
                        : 'bg-[#F3F1EC] text-[#474E5B] hover:bg-[#E7E4DC] hover:text-[#14171F]'
                    }`}
                  >
                    {level === 'all' ? 'All levels' : level}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Filter by study status"
              className="flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                Status
              </span>
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'remaining', label: 'Remaining' },
                  { id: 'completed', label: 'Done' },
                  { id: 'bookmarked', label: 'Saved' },
                ] as const
              ).map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'bg-[#1B3B6F] font-medium text-white'
                        : 'bg-[#F3F1EC] text-[#474E5B] hover:bg-[#E7E4DC] hover:text-[#14171F]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-1 cursor-pointer text-xs font-medium text-[#1B3B6F] underline underline-offset-4 hover:text-[#142C54]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="mt-6 space-y-4">
          {error ? (
            <div className="rounded-lg border border-[#9A3412]/25 bg-white p-6 text-sm text-[#9A3412]">
              {error}
            </div>
          ) : loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E6E3DC] bg-white p-6"
                >
                  <div className="h-3 w-48 rounded bg-[#EEECE6]" />
                  <div className="mt-3 h-6 w-3/4 rounded bg-[#EEECE6]" />
                  <div className="mt-2 h-4 w-full rounded bg-[#EEECE6]" />
                </div>
              ))}
            </div>
          ) : visibleQuestions.length === 0 ? (
            <div className="rounded-lg border border-[#E6E3DC] bg-white px-6 py-12 text-center">
              <p className="font-serif text-xl font-medium text-[#14171F]">
                No questions match these filters
              </p>
              <p className="mt-2 text-sm text-[#5E6573]">
                Try broadening your search term or resetting the category and level
                filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 cursor-pointer rounded-md bg-[#14171F] px-4 py-2 text-sm font-medium text-white hover:bg-[#1B3B6F]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              {focusMode && activeIndex >= 0 && (
                <p className="font-mono text-xs text-[#5E6573] tabular-nums">
                  Focus reader · Question {activeIndex + 1} of{' '}
                  {visibleQuestions.length} (use Left / Right arrow keys to step)
                </p>
              )}

              {renderedQuestions.map((question) => {
                const idx = visibleQuestions.findIndex(
                  (item) => item.id === question.id
                );
                const isExpanded = expandedId === question.id;
                const hasPrev = idx > 0;
                const hasNext = idx >= 0 && idx < visibleQuestions.length - 1;

                return (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    expanded={isExpanded}
                    completed={completedSet.has(question.id)}
                    bookmarked={bookmarkedSet.has(question.id)}
                    onToggleExpand={() =>
                      setExpandedId((prev) =>
                        prev === question.id && !focusMode ? null : question.id
                      )
                    }
                    onToggleComplete={() => onToggleComplete(question.id)}
                    onToggleBookmark={() => onToggleBookmark(question.id)}
                    onOpenUnlock={onOpenUnlock}
                    onPrev={hasPrev ? () => jumpToQuestion(idx - 1) : undefined}
                    onNext={hasNext ? () => jumpToQuestion(idx + 1) : undefined}
                    prevLabel={
                      hasPrev
                        ? `Previous (#${String(visibleQuestions[idx - 1].number).padStart(3, '0')})`
                        : 'Previous'
                    }
                    nextLabel={
                      hasNext
                        ? `Next (#${String(visibleQuestions[idx + 1].number).padStart(3, '0')})`
                        : 'Next'
                    }
                  />
                );
              })}
            </>
          )}
        </div>

        {/* Previous / Next Track Links */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#E6E3DC] pt-8 sm:flex-row sm:items-center sm:justify-between">
          {prevTrack ? (
            <a
              href={`/tracks/${prevTrack.slug}`}
              onClick={(e) => handleLink(e, `/tracks/${prevTrack.slug}`)}
              className="group inline-flex items-center gap-3 rounded-lg border border-[#E6E3DC] bg-white px-5 py-4 transition-colors hover:border-[#1B3B6F]"
            >
              <ArrowLeft
                className="h-4 w-4 text-[#5E6573] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#1B3B6F]"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                  Previous Track
                </p>
                <p className="font-serif text-base font-medium text-[#14171F] group-hover:text-[#1B3B6F]">
                  {prevTrack.title}
                </p>
              </div>
            </a>
          ) : (
            <div />
          )}

          {nextTrack && (
            <a
              href={`/tracks/${nextTrack.slug}`}
              onClick={(e) => handleLink(e, `/tracks/${nextTrack.slug}`)}
              className="group inline-flex items-center justify-end gap-3 rounded-lg border border-[#E6E3DC] bg-white px-5 py-4 text-right transition-colors hover:border-[#1B3B6F]"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                  Next Track
                </p>
                <p className="font-serif text-base font-medium text-[#14171F] group-hover:text-[#1B3B6F]">
                  {nextTrack.title}
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#5E6573] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1B3B6F]"
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      </section>
    </div>
  );
};
