import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { countForTrack, type StudyProgress } from '../lib/progress';
import type { TrackMeta } from '../types';
import { TrackCoverImage } from '../components/TrackCoverImage';

interface ProgressPageProps {
  tracks: TrackMeta[];
  totalQuestions: number;
  progress: StudyProgress;
  unlocked: boolean;
  onNavigate: (path: string) => void;
  onResetProgress: () => void;
  onOpenUnlock: () => void;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  tracks,
  totalQuestions,
  progress,
  unlocked,
  onNavigate,
  onResetProgress,
  onOpenUnlock,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const completedTotal = progress.completedIds.length;
  const remainingTotal = Math.max(0, (totalQuestions || 600) - completedTotal);
  const overallPct =
    (totalQuestions || 600) > 0
      ? Math.round((completedTotal / (totalQuestions || 600)) * 100)
      : 0;

  const tracksStarted = tracks.filter(
    (track) => countForTrack(progress.completedIds, track.slug) > 0
  ).length;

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

      <div className="mt-4 flex flex-col gap-4 border-b border-[#E6E3DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#69707D]">
            Study Overview
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#14171F] sm:text-4xl">
            Progress &amp; Mastery
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[#474E5B]">
            Track completion across all 600 questions. Progress is stored locally on
            this browser without requiring an account.
          </p>
        </div>

        {!unlocked && (
          <button
            type="button"
            onClick={onOpenUnlock}
            className="shrink-0 cursor-pointer rounded-md bg-[#1B3B6F] px-4 py-2 text-sm font-medium text-white hover:bg-[#142C54]"
          >
            Unlock Full Library
          </button>
        )}
      </div>

      {/* Overall Stats */}
      <div className="mt-8 grid grid-cols-2 gap-6 rounded-lg border border-[#E6E3DC] bg-white p-6 sm:grid-cols-4 sm:p-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
            Completed
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#14171F] tabular-nums">
            {completedTotal}
          </p>
          <p className="mt-1 text-xs text-[#5E6573]">of {totalQuestions || 600} total</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
            Overall
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#1B3B6F] tabular-nums">
            {overallPct}%
          </p>
          <p className="mt-1 text-xs text-[#5E6573]">{remainingTotal} remaining</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
            Tracks Started
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#14171F] tabular-nums">
            {tracksStarted} / {tracks.length || 6}
          </p>
          <p className="mt-1 text-xs text-[#5E6573]">active volumes</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
            Bookmarks
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#14171F] tabular-nums">
            {progress.bookmarkedIds.length}
          </p>
          <p className="mt-1 text-xs text-[#5E6573]">saved for review</p>
        </div>

        <div className="col-span-2 sm:col-span-4 border-t border-[#F0EEE9] pt-5">
          <div className="flex items-center justify-between text-xs text-[#5E6573]">
            <span>Library-wide completion</span>
            <span className="font-mono tabular-nums">
              {completedTotal} / {totalQuestions || 600} ({overallPct}%)
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
            <div
              className="h-full rounded-full bg-[#1B3B6F] transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Per-Track Breakdown */}
      <div className="mt-10">
        <h2 className="font-serif text-2xl font-medium tracking-tight text-[#14171F]">
          By Career Track
        </h2>
        <div className="mt-4 divide-y divide-[#E6E3DC] overflow-hidden rounded-lg border border-[#E6E3DC] bg-white">
          {tracks.map((track) => {
            const done = countForTrack(progress.completedIds, track.slug);
            const saved = countForTrack(progress.bookmarkedIds, track.slug);
            const pct =
              track.totalQuestions > 0
                ? Math.round((done / track.totalQuestions) * 100)
                : 0;

            return (
              <a
                key={track.slug}
                href={`/tracks/${track.slug}`}
                onClick={(e) => handleLink(e, `/tracks/${track.slug}`)}
                className="group grid grid-cols-1 gap-4 p-5 transition-colors hover:bg-[#FCFBFA] sm:grid-cols-12 sm:items-center"
              >
                <div className="flex items-center gap-4 sm:col-span-5">
                  <div className="w-16 shrink-0 overflow-hidden rounded border border-[#E4E1D9]">
                    <TrackCoverImage
                      slug={track.slug}
                      title={track.title}
                      aspectClass="aspect-[4/3]"
                      variant="compact"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#1B3B6F]">
                      {track.volume}
                    </p>
                    <p className="truncate font-serif text-lg font-medium text-[#14171F] group-hover:text-[#1B3B6F]">
                      {track.title}
                    </p>
                    <p className="text-xs text-[#69707D] tabular-nums">
                      {saved} bookmarked
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <div className="flex items-center justify-between text-xs text-[#474E5B]">
                    <span className="tabular-nums">
                      {done} / {track.totalQuestions} completed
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

                <div className="flex items-center sm:col-span-2 sm:justify-end">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B6F]">
                    <span>Continue</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Inline Reset Progress Control */}
      <div className="mt-10 rounded-lg border border-[#E6E3DC] bg-white p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-medium text-[#14171F]">
              Reset local study progress
            </h3>
            <p className="mt-1 text-xs text-[#5E6573]">
              Clears completed checkmarks and bookmarks stored in this browser. Your
              unlocked library access cookie is not affected.
            </p>
          </div>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={completedTotal === 0 && progress.bookmarkedIds.length === 0}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD8CE] bg-white px-3.5 py-2 text-xs font-medium text-[#474E5B] transition-colors hover:border-[#9A3412] hover:text-[#9A3412] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset progress</span>
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmingReset(false);
                }}
                className="cursor-pointer rounded-md bg-[#9A3412] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#7C2D12]"
              >
                Confirm clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="cursor-pointer rounded-md border border-[#DCD8CE] bg-white px-3.5 py-2 text-xs font-medium text-[#374151] hover:border-[#14171F]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
