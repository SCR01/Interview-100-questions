import type {
  Difficulty,
  PublicQuestionItem,
  QuestionCategory,
  TrackMeta,
  TrackSlug,
  UnlockStatus,
} from '../types';

export interface TracksResponse {
  tracks: TrackMeta[];
  totalQuestions: number;
  freePreviewLimit: number;
  unlocked: boolean;
}

export interface TrackQuestionsResponse {
  track: TrackMeta;
  unlocked: boolean;
  totalInTrack: number;
  filteredCount: number;
  questions: PublicQuestionItem[];
}

export interface BookmarksResponse {
  unlocked: boolean;
  questions: PublicQuestionItem[];
}

export class ApiError extends Error {
  status: number;
  code: string;
  remainingMs?: number;

  constructor(status: number, code: string, message: string, remainingMs?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.remainingMs = remainingMs;
  }
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const isPost = (options.method || 'GET').toUpperCase() !== 'GET';
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (isPost) {
    headers['Content-Type'] = 'application/json';
    headers['X-Requested-With'] = 'fetch';
  }

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    message?: string;
    remainingMs?: number;
  };

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.error || 'REQUEST_FAILED',
      data.message || 'Unable to reach the server. Please try again.',
      data.remainingMs
    );
  }
  return data as T;
}

export function fetchTracks(): Promise<TracksResponse> {
  return requestJson<TracksResponse>('/api/tracks');
}

export function fetchTrackQuestions(
  slug: TrackSlug,
  filters: { category?: QuestionCategory | 'all'; difficulty?: Difficulty | 'all'; q?: string } = {}
): Promise<TrackQuestionsResponse> {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.difficulty && filters.difficulty !== 'all')
    params.set('difficulty', filters.difficulty);
  if (filters.q?.trim()) params.set('q', filters.q.trim());

  const query = params.toString();
  return requestJson<TrackQuestionsResponse>(
    `/api/tracks/${encodeURIComponent(slug)}/questions${query ? `?${query}` : ''}`
  );
}

export function fetchBookmarks(ids: string[]): Promise<BookmarksResponse> {
  if (ids.length === 0) {
    return Promise.resolve({ unlocked: false, questions: [] });
  }
  const params = new URLSearchParams({ ids: ids.join(',') });
  return requestJson<BookmarksResponse>(`/api/bookmarks?${params.toString()}`);
}

export function fetchUnlockStatus(): Promise<UnlockStatus> {
  return requestJson<UnlockStatus>('/api/unlock/status');
}

export function submitUnlockStep1(postUrl: string): Promise<UnlockStatus> {
  return requestJson<UnlockStatus>('/api/unlock/step1', {
    method: 'POST',
    body: JSON.stringify({ postUrl }),
  });
}

export function startUnlockStep2(): Promise<UnlockStatus> {
  return requestJson<UnlockStatus>('/api/unlock/step2-start', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function completeUnlock(): Promise<UnlockStatus> {
  return requestJson<UnlockStatus>('/api/unlock/complete', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
