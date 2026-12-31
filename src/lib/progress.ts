import type { TrackSlug } from '../types';

const STORAGE_KEY = 'interview_vault_2027_progress_v1';

export interface StudyProgress {
  completedIds: string[];
  bookmarkedIds: string[];
}

const EMPTY_PROGRESS: StudyProgress = {
  completedIds: [],
  bookmarkedIds: [],
};

const TRACK_PREFIX_MAP: Record<TrackSlug, string> = {
  'software-engineer': 'se-',
  'backend-engineer': 'be-',
  'ai-engineer': 'ai-',
  'fullstack-developer': 'fs-',
  'data-engineer': 'de-',
  'devops-cloud-engineer': 'do-',
};

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string' && /^[a-z]{2}-\d{3}$/i.test(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique);
}

export function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedIds: sanitizeStringArray(parsed.completedIds),
      bookmarkedIds: sanitizeStringArray(parsed.bookmarkedIds),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: StudyProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy mode errors gracefully.
  }
}

export function toggleIdInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function countForTrack(ids: string[], slug: TrackSlug): number {
  const prefix = TRACK_PREFIX_MAP[slug];
  let count = 0;
  for (const id of ids) {
    if (id.startsWith(prefix)) count += 1;
  }
  return count;
}

export function getTrackSlugFromQuestionId(id: string): TrackSlug | null {
  for (const [slug, prefix] of Object.entries(TRACK_PREFIX_MAP)) {
    if (id.startsWith(prefix)) {
      return slug as TrackSlug;
    }
  }
  return null;
}

export function getProgressStorageKey(): string {
  return STORAGE_KEY;
}
