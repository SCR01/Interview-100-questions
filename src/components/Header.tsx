import React, { useEffect, useState } from 'react';
import { LockOpen, Menu, X } from 'lucide-react';
import { CreatorLogo } from './CreatorLogo';

export type AppRouteView = 'home' | 'track' | 'bookmarks' | 'progress';

interface HeaderProps {
  activeView: AppRouteView;
  unlocked: boolean;
  bookmarkCount: number;
  onNavigate: (path: string) => void;
  onOpenUnlock: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  unlocked,
  bookmarkCount,
  onNavigate,
  onOpenUnlock,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B6F] ${
      active
        ? 'font-medium text-[#14171F] underline decoration-[#1B3B6F] decoration-2 underline-offset-8'
        : 'text-[#555B66] hover:text-[#14171F]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E3DC] bg-[#F9F8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="inline-flex shrink-0 items-baseline gap-2 whitespace-nowrap text-[#14171F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B6F]"
        >
          <span className="font-serif text-[1.0625rem] font-semibold tracking-tight sm:text-lg">
            The Interview Vault
          </span>
          <span className="font-mono text-[11px] font-medium text-[#6B7280] tabular-nums">
            2027
          </span>
        </a>

        {/* Zone 2: Primary navigation (desktop) */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            aria-current={activeView === 'home' || activeView === 'track' ? 'page' : undefined}
            className={navLinkClass(activeView === 'home' || activeView === 'track')}
          >
            Library
          </a>
          <a
            href="/progress"
            onClick={(e) => handleLink(e, '/progress')}
            aria-current={activeView === 'progress' ? 'page' : undefined}
            className={navLinkClass(activeView === 'progress')}
          >
            Progress
          </a>
          <a
            href="/bookmarks"
            onClick={(e) => handleLink(e, '/bookmarks')}
            aria-current={activeView === 'bookmarks' ? 'page' : undefined}
            className={navLinkClass(activeView === 'bookmarks')}
          >
            Bookmarks{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}
          </a>
          <button
            type="button"
            onClick={onOpenUnlock}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#1B3B6F] transition-colors hover:text-[#142C54] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B6F]"
          >
            {unlocked ? (
              <>
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unlocked</span>
              </>
            ) : (
              <span>Unlock</span>
            )}
          </button>
        </nav>

        {/* Zone 3: Creator logo + mobile menu button */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden sm:inline-flex">
            <CreatorLogo />
          </span>
          <span className="inline-flex sm:hidden">
            <CreatorLogo compact />
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E2DFD7] bg-white text-[#14171F] transition-colors hover:border-[#1B3B6F] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="border-t border-[#E6E3DC] bg-[#F9F8F5] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className={`rounded-md px-3 py-2.5 text-sm ${
                activeView === 'home' || activeView === 'track'
                  ? 'bg-white font-medium text-[#14171F]'
                  : 'text-[#4B5563]'
              }`}
            >
              Library
            </a>
            <a
              href="/progress"
              onClick={(e) => handleLink(e, '/progress')}
              className={`rounded-md px-3 py-2.5 text-sm ${
                activeView === 'progress'
                  ? 'bg-white font-medium text-[#14171F]'
                  : 'text-[#4B5563]'
              }`}
            >
              Progress
            </a>
            <a
              href="/bookmarks"
              onClick={(e) => handleLink(e, '/bookmarks')}
              className={`rounded-md px-3 py-2.5 text-sm ${
                activeView === 'bookmarks'
                  ? 'bg-white font-medium text-[#14171F]'
                  : 'text-[#4B5563]'
              }`}
            >
              Bookmarks{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenUnlock();
              }}
              className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#D8D4CA] bg-white px-3 py-2.5 text-left text-sm font-medium text-[#1B3B6F]"
            >
              {unlocked ? (
                <>
                  <LockOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Full Library Unlocked</span>
                </>
              ) : (
                <span>Unlock All 600 Questions</span>
              )}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
