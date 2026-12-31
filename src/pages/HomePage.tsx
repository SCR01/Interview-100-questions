import React from 'react';
import { ArrowRight, BookOpen, Lock, LockOpen } from 'lucide-react';
import { countForTrack, type StudyProgress } from '../lib/progress';
import { VOLUME_THEMES } from '../lib/trackCovers';
import { CATEGORIES, FREE_PREVIEW_LIMIT, type TrackMeta } from '../types';
import { TrackCoverImage } from '../components/TrackCoverImage';

interface HomePageProps {
  tracks: TrackMeta[];
  totalQuestions: number;
  progress: StudyProgress;
  unlocked: boolean;
  loading: boolean;
  onNavigate: (path: string) => void;
  onOpenUnlock: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  tracks,
  totalQuestions,
  progress,
  unlocked,
  loading,
  onNavigate,
  onOpenUnlock,
}) => {
  const effectiveTotal = totalQuestions || 600;
  const effectiveTrackCount = tracks.length || 6;
  const completedTotal = progress.completedIds.length;
  const overallPct =
    effectiveTotal > 0 ? Math.round((completedTotal / effectiveTotal) * 100) : 0;
  const freeSampleTotal = effectiveTrackCount * FREE_PREVIEW_LIMIT;

  const handleTrackClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="gentle-fade">
      {/* Editorial Masthead Hero */}
      <section className="border-b border-[#E6E3DC] bg-[#F9F8F5]">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#3E2F6B]">
              The Interview Vault · 2027 Edition
            </p>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-[#14171F] sm:text-5xl lg:text-[4rem]">
              The Interview Library
            </h1>

            <p className="mt-5 font-serif text-xl font-normal leading-snug tracking-[-0.01em] text-[#1B3B6F] sm:text-2xl">
              600 Questions. 6 Career Tracks.{' '}
              <span className="text-[#474E5B]">100 Questions per Track.</span>
            </p>

            <p className="mt-5 max-w-[60ch] text-[0.975rem] leading-[1.7] text-[#4E5563]">
              A curated software engineering interview handbook organized into six
              focused volumes. Every question pairs a clear model answer with
              conceptual depth, practical examples, code snippets, interviewer
              follow-ups, and common pitfalls.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#career-tracks"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById('career-tracks')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-md bg-[#14171F] px-5 py-3 text-sm font-medium text-[#F9F8F5] shadow-[0_1px_2px_rgba(20,23,31,0.12)] transition-colors hover:bg-[#1B3B6F]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Explore Six Tracks</span>
              </a>
              <button
                type="button"
                onClick={onOpenUnlock}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#D4D0C5] bg-white px-5 py-3 text-sm font-medium text-[#1B3B6F] shadow-[0_1px_2px_rgba(20,23,31,0.04)] transition-colors hover:border-[#1B3B6F] hover:bg-[#F5F7FB]"
              >
                {unlocked ? (
                  <>
                    <LockOpen className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                    <span className="text-[#14532D]">Full Library Unlocked</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>Unlock Full Library</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Refined Editorial Statistics Band */}
          <div className="mt-14 overflow-hidden rounded-lg border border-[#E4E1D9] bg-white shadow-[0_1px_3px_rgba(20,23,31,0.04)]">
            <div className="grid grid-cols-2 divide-y divide-[#ECE9E2] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="px-6 py-5 sm:py-6">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
                  Interview Questions
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#14171F] tabular-nums">
                  {effectiveTotal}
                </p>
                <p className="mt-1 text-xs text-[#5E6573]">Original &amp; deeply answered</p>
              </div>

              <div className="border-l border-[#ECE9E2] px-6 py-5 sm:border-l-0 sm:py-6">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
                  Career Tracks
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#14171F] tabular-nums">
                  {effectiveTrackCount}
                </p>
                <p className="mt-1 text-xs text-[#5E6573]">Role-specific volumes</p>
              </div>

              <div className="px-6 py-5 sm:py-6">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
                  Depth per Track
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#3E2F6B] tabular-nums">
                  100
                </p>
                <p className="mt-1 text-xs text-[#5E6573]">Across 6 structured chapters</p>
              </div>

              <div className="border-l border-[#ECE9E2] px-6 py-5 sm:border-l-0 sm:py-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
                    Your Progress
                  </p>
                  <span className="font-mono text-xs font-medium text-[#1B3B6F] tabular-nums">
                    {overallPct}%
                  </span>
                </div>
                <p className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#14171F] tabular-nums">
                  {completedTotal}
                  <span className="ml-1 font-sans text-sm font-normal text-[#69707D]">
                    / {effectiveTotal}
                  </span>
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEECE6]">
                  <div
                    className="h-full rounded-full bg-[#1B3B6F] transition-all duration-300"
                    style={{ width: `${overallPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Career Track Volumes */}
      <section
        id="career-tracks"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="flex flex-col gap-3 border-b border-[#E6E3DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
              Complete Edition · Volumes 01–06
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#14171F]">
              Six Career Tracks
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5E6573] sm:text-right">
            Select a volume to study at your own pace with search, filters, and
            saved bookmarks.
          </p>
        </div>

        {loading && tracks.length === 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-lg border border-[#E6E3DC] bg-white"
              >
                <div className="aspect-[16/10] bg-[#EEECE6]" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-24 rounded bg-[#EEECE6]" />
                  <div className="h-6 w-2/3 rounded bg-[#EEECE6]" />
                  <div className="h-4 w-full rounded bg-[#EEECE6]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tracks.map((track) => {
              const theme = VOLUME_THEMES[track.slug];
              const done = countForTrack(progress.completedIds, track.slug);
              const pct =
                track.totalQuestions > 0
                  ? Math.round((done / track.totalQuestions) * 100)
                  : 0;
              const path = `/tracks/${track.slug}`;

              return (
                <a
                  key={track.slug}
                  href={path}
                  onClick={(e) => handleTrackClick(e, path)}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#E4E1D9] bg-white shadow-[0_1px_2px_rgba(20,23,31,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5C0B4] hover:shadow-[0_10px_24px_-12px_rgba(20,23,31,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                >
                  <TrackCoverImage
                    slug={track.slug}
                    title={track.title}
                    aspectClass="aspect-[16/10]"
                    className="border-b border-[#ECE9E2]"
                  />

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em]"
                        style={{ color: theme.accent }}
                      >
                        {track.volume}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#69707D] tabular-nums">
                        {track.totalQuestions} Questions
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-[1.35rem] font-medium leading-snug tracking-tight text-[#14171F] transition-colors group-hover:text-[#1B3B6F]">
                      {track.title}
                    </h3>

                    <p className="mt-2 text-sm leading-[1.6] text-[#525866]">
                      {track.subtitle}
                    </p>

                    <div className="mt-auto pt-6">
                      <div className="border-t border-[#F0EEE9] pt-4">
                        <div className="flex items-center justify-between text-xs text-[#5E6573]">
                          <span className="tabular-nums">
                            {done} / {track.totalQuestions} completed
                          </span>
                          <span className="font-mono font-medium text-[#14171F] tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EEECE6]">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: theme.accent,
                            }}
                          />
                        </div>

                        <div
                          className="mt-4 flex items-center justify-between text-sm font-medium transition-colors"
                          style={{ color: theme.accent }}
                        >
                          <span>Open Track</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* Curriculum Blueprint */}
      <section className="border-t border-[#E6E3DC] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#69707D]">
              Publication Structure
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-[#14171F] sm:text-3xl">
              Consistent 100-question blueprint per volume
            </h2>
            <p className="mt-3 text-sm leading-[1.65] text-[#4E5563]">
              Every track adheres to the same six-chapter format so you can build
              structured fluency across first principles, internals, real scenarios,
              debugging, and high-bar interview loops.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 divide-y divide-[#E6E3DC] border-y border-[#E6E3DC] md:grid-cols-2 md:divide-y-0">
            {CATEGORIES.map((category, index) => (
              <div
                key={category.id}
                className={`flex items-start justify-between gap-4 py-5 ${
                  index % 2 === 0
                    ? 'md:pr-8'
                    : 'md:border-l md:border-[#E6E3DC] md:pl-8'
                } ${index >= 2 ? 'md:border-t md:border-[#E6E3DC]' : ''}`}
              >
                <div>
                  <p className="font-serif text-lg font-medium text-[#14171F]">
                    {category.label}
                  </p>
                  <p className="mt-1 text-sm text-[#5E6573]">
                    {category.description}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-lg font-medium text-[#1B3B6F] tabular-nums">
                    {category.targetCount}
                  </p>
                  <p className="text-[11px] text-[#69707D]">per track</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Unlock Banner */}
      <section className="border-t border-[#E6E3DC] bg-[#F9F8F5]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-[#E2DFD7] bg-white p-7 shadow-[0_1px_3px_rgba(20,23,31,0.04)] sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3E2F6B]">
                {unlocked ? (
                  <>
                    <LockOpen
                      className="h-3.5 w-3.5 text-[#14532D]"
                      aria-hidden="true"
                    />
                    <span className="text-[#14532D]">Full Access Active</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Sample Preview Mode · {freeSampleTotal} answers open
                    </span>
                  </>
                )}
              </div>
              <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-[#14171F]">
                {unlocked
                  ? 'Every answer, code walkthrough, and follow-up is unlocked'
                  : 'Unlock permanent access to all 600 answers on this browser'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
                {unlocked
                  ? 'Your session is verified on the server and saved permanently on this device. Open any career track and continue your preparation.'
                  : 'Preview questions 001–003 inside every volume immediately. Complete the one-time two-step @SCR01111 verification to unlock the full library permanently.'}
              </p>
            </div>
            <button
              type="button"
              onClick={unlocked ? () => onNavigate('/progress') : onOpenUnlock}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md bg-[#1B3B6F] px-5 py-3 text-sm font-medium text-white shadow-[0_1px_2px_rgba(20,23,31,0.1)] transition-colors hover:bg-[#142C54]"
            >
              <span>
                {unlocked ? 'View Your Progress' : 'Start Unlock Steps'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
