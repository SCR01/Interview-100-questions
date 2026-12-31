import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CREATOR_HANDLE, CREATOR_PROFILE_URL, type TrackMeta } from '../types';

interface FooterProps {
  tracks: TrackMeta[];
  unlocked: boolean;
  onNavigate: (path: string) => void;
  onOpenUnlock: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  tracks,
  unlocked,
  onNavigate,
  onOpenUnlock,
}) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-[#E6E3DC] bg-[#F3F1EC]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-lg font-semibold tracking-tight text-[#14171F]">
              The Interview Vault 2027
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#555B66]">
              600 curated technical interview questions across six engineering career tracks.
              Written as a calm, permanent engineering reference handbook.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={CREATOR_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#1B3B6F] hover:text-[#142C54]"
              >
                <span>Curated by @{CREATOR_HANDLE}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenUnlock}
                className="cursor-pointer text-[#555B66] underline decoration-[#CFCBC0] underline-offset-4 hover:text-[#14171F]"
              >
                {unlocked ? 'Library unlocked on this device' : 'Unlock full library'}
              </button>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
              Career Tracks
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm">
              {tracks.map((track) => (
                <li key={track.slug}>
                  <a
                    href={`/tracks/${track.slug}`}
                    onClick={(e) => handleLink(e, `/tracks/${track.slug}`)}
                    className="text-[#374151] transition-colors hover:text-[#1B3B6F]"
                  >
                    {track.volume} · {track.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
              Study Workspace
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="text-[#374151] transition-colors hover:text-[#1B3B6F]"
                >
                  Library Overview
                </a>
              </li>
              <li>
                <a
                  href="/progress"
                  onClick={(e) => handleLink(e, '/progress')}
                  className="text-[#374151] transition-colors hover:text-[#1B3B6F]"
                >
                  Progress &amp; Mastery
                </a>
              </li>
              <li>
                <a
                  href="/bookmarks"
                  onClick={(e) => handleLink(e, '/bookmarks')}
                  className="text-[#374151] transition-colors hover:text-[#1B3B6F]"
                >
                  Saved Bookmarks
                </a>
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-[#6B7280]">
              Study completion and bookmarks are stored locally in your browser. Access unlocks
              persist via a verified server session cookie.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#E2DFD7] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2027 The Interview Vault. All rights reserved.</p>
          <p className="font-mono tabular-nums">600 Questions · 6 Tracks · 100 per Volume</p>
        </div>
      </div>
    </footer>
  );
};
