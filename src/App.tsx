import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { fetchTracks, fetchUnlockStatus } from './lib/api';
import {
  getProgressStorageKey,
  loadProgress,
  saveProgress,
  toggleIdInList,
  type StudyProgress,
} from './lib/progress';
import type { TrackMeta, TrackSlug, UnlockStatus } from './types';
import { Header, type AppRouteView } from './components/Header';
import { Footer } from './components/Footer';
import { UnlockModal } from './components/UnlockModal';
import { HomePage } from './pages/HomePage';
import { TrackPage } from './pages/TrackPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { ProgressPage } from './pages/ProgressPage';

const VALID_SLUGS = new Set<TrackSlug>([
  'software-engineer',
  'backend-engineer',
  'ai-engineer',
  'fullstack-developer',
  'data-engineer',
  'devops-cloud-engineer',
]);

interface ParsedRoute {
  view: AppRouteView;
  slug?: TrackSlug;
}

function parseRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/bookmarks') return { view: 'bookmarks' };
  if (clean === '/progress') return { view: 'progress' };
  if (clean.startsWith('/tracks/')) {
    const rawSlug = clean.slice('/tracks/'.length);
    if (rawSlug === 'frontend-engineer') {
      return { view: 'track', slug: 'ai-engineer' };
    }
    const slug = rawSlug as TrackSlug;
    if (VALID_SLUGS.has(slug)) {
      return { view: 'track', slug };
    }
  }
  return { view: 'home' };
}

const DEFAULT_UNLOCK_STATUS: UnlockStatus = {
  unlocked: false,
  step1Complete: false,
  step2Started: false,
  step2Ready: false,
  remainingMs: 5000,
};

export const App: React.FC = () => {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseRoute(window.location.pathname)
  );
  const [tracks, setTracks] = useState<TrackMeta[]>([]);
  const [totalQuestions, setTotalQuestions] = useState<number>(600);
  const [loadingTracks, setLoadingTracks] = useState<boolean>(true);
  const [unlockStatus, setUnlockStatus] = useState<UnlockStatus>(
    DEFAULT_UNLOCK_STATUS
  );
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [unlockVersion, setUnlockVersion] = useState(0);

  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Load track catalog & server-verified unlock status
  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchTracks(), fetchUnlockStatus()])
      .then(([tracksRes, statusRes]) => {
        if (cancelled) return;
        setTracks(tracksRes.tracks);
        setTotalQuestions(tracksRes.totalQuestions);
        setUnlockStatus(statusRes);
      })
      .catch(() => {
        if (cancelled) return;
        // Gracefully remain in preview mode if status fetch fails transiently.
      })
      .finally(() => {
        if (!cancelled) setLoadingTracks(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Browser back / forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Cross-tab progress synchronization
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === getProgressStorageKey()) {
        setProgress(loadProgress());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Persist progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Update document title per route
  useEffect(() => {
    if (route.view === 'track' && route.slug) {
      const match = tracks.find((t) => t.slug === route.slug);
      document.title = match
        ? `${match.title} — The Interview Vault 2027`
        : 'The Interview Vault 2027';
    } else if (route.view === 'bookmarks') {
      document.title = 'Bookmarks — The Interview Vault 2027';
    } else if (route.view === 'progress') {
      document.title = 'Progress — The Interview Vault 2027';
    } else {
      document.title = 'The Interview Vault 2027';
    }
  }, [route, tracks]);

  const navigate = useCallback((path: string) => {
    const target = parseRoute(path);
    const nextUrl =
      target.view === 'home'
        ? '/'
        : target.view === 'bookmarks'
          ? '/bookmarks'
          : target.view === 'progress'
            ? '/progress'
            : `/tracks/${target.slug}`;

    if (window.location.pathname !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleComplete = useCallback(
    (id: string) => {
      setProgress((prev) => {
        const adding = !prev.completedIds.includes(id);
        showToast(adding ? 'Marked question completed' : 'Marked question incomplete');
        return {
          ...prev,
          completedIds: toggleIdInList(prev.completedIds, id),
        };
      });
    },
    [showToast]
  );

  const handleToggleBookmark = useCallback(
    (id: string) => {
      setProgress((prev) => {
        const adding = !prev.bookmarkedIds.includes(id);
        showToast(adding ? 'Saved to bookmarks' : 'Removed from bookmarks');
        return {
          ...prev,
          bookmarkedIds: toggleIdInList(prev.bookmarkedIds, id),
        };
      });
    },
    [showToast]
  );

  const handleResetProgress = useCallback(() => {
    setProgress({ completedIds: [], bookmarkedIds: [] });
    showToast('Local study progress cleared');
  }, [showToast]);

  const handleUnlocked = useCallback(() => {
    setUnlockVersion((v) => v + 1);
    showToast('Full library unlocked permanently on this browser');
  }, [showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F8F5] text-[#14171F]">
      <Header
        activeView={route.view}
        unlocked={unlockStatus.unlocked}
        bookmarkCount={progress.bookmarkedIds.length}
        onNavigate={navigate}
        onOpenUnlock={() => setUnlockModalOpen(true)}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <HomePage
            tracks={tracks}
            totalQuestions={totalQuestions}
            progress={progress}
            unlocked={unlockStatus.unlocked}
            loading={loadingTracks}
            onNavigate={navigate}
            onOpenUnlock={() => setUnlockModalOpen(true)}
          />
        )}

        {route.view === 'track' && route.slug && (
          <TrackPage
            slug={route.slug}
            tracks={tracks}
            progress={progress}
            unlocked={unlockStatus.unlocked}
            unlockVersion={unlockVersion}
            onNavigate={navigate}
            onToggleComplete={handleToggleComplete}
            onToggleBookmark={handleToggleBookmark}
            onOpenUnlock={() => setUnlockModalOpen(true)}
          />
        )}

        {route.view === 'bookmarks' && (
          <BookmarksPage
            tracks={tracks}
            progress={progress}
            unlocked={unlockStatus.unlocked}
            unlockVersion={unlockVersion}
            onNavigate={navigate}
            onToggleComplete={handleToggleComplete}
            onToggleBookmark={handleToggleBookmark}
            onOpenUnlock={() => setUnlockModalOpen(true)}
          />
        )}

        {route.view === 'progress' && (
          <ProgressPage
            tracks={tracks}
            totalQuestions={totalQuestions}
            progress={progress}
            unlocked={unlockStatus.unlocked}
            onNavigate={navigate}
            onResetProgress={handleResetProgress}
            onOpenUnlock={() => setUnlockModalOpen(true)}
          />
        )}
      </main>

      <Footer
        tracks={tracks}
        unlocked={unlockStatus.unlocked}
        onNavigate={navigate}
        onOpenUnlock={() => setUnlockModalOpen(true)}
      />

      <UnlockModal
        open={unlockModalOpen}
        status={unlockStatus}
        onClose={() => setUnlockModalOpen(false)}
        onStatusChange={setUnlockStatus}
        onUnlocked={handleUnlocked}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="gentle-fade fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#2C313C] bg-[#14171F] px-4 py-2 text-xs font-medium text-[#F9F8F5] shadow-lg"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default App;
