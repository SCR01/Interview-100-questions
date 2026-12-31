import type { Difficulty, InterviewQuestion, QuestionCategory, TrackSlug } from './types';
import { hydrateTrackQuestions } from './types';
import { CATEGORY_TARGETS, TRACK_DEFINITIONS } from './tracksMeta';
import { SOFTWARE_A } from './tracks/softwareA';
import { SOFTWARE_B } from './tracks/softwareB';
import { BACKEND_A } from './tracks/backendA';
import { BACKEND_B } from './tracks/backendB';
import { AI_A } from './tracks/aiA';
import { AI_B } from './tracks/aiB';
import { FULLSTACK_A } from './tracks/fullstackA';
import { FULLSTACK_B } from './tracks/fullstackB';
import { DATA_A } from './tracks/dataA';
import { DATA_B } from './tracks/dataB';
import { DEVOPS_A } from './tracks/devopsA';
import { DEVOPS_B } from './tracks/devopsB';

export const FREE_PREVIEW_LIMIT = 3;

export const QUESTIONS_BY_TRACK: Record<TrackSlug, InterviewQuestion[]> = {
  'software-engineer': hydrateTrackQuestions(
    'software-engineer',
    'se',
    [...SOFTWARE_A, ...SOFTWARE_B],
    FREE_PREVIEW_LIMIT
  ),
  'backend-engineer': hydrateTrackQuestions(
    'backend-engineer',
    'be',
    [...BACKEND_A, ...BACKEND_B],
    FREE_PREVIEW_LIMIT
  ),
  'ai-engineer': hydrateTrackQuestions(
    'ai-engineer',
    'ai',
    [...AI_A, ...AI_B],
    FREE_PREVIEW_LIMIT
  ),
  'fullstack-developer': hydrateTrackQuestions(
    'fullstack-developer',
    'fs',
    [...FULLSTACK_A, ...FULLSTACK_B],
    FREE_PREVIEW_LIMIT
  ),
  'data-engineer': hydrateTrackQuestions(
    'data-engineer',
    'de',
    [...DATA_A, ...DATA_B],
    FREE_PREVIEW_LIMIT
  ),
  'devops-cloud-engineer': hydrateTrackQuestions(
    'devops-cloud-engineer',
    'do',
    [...DEVOPS_A, ...DEVOPS_B],
    FREE_PREVIEW_LIMIT
  ),
};

export const ALL_QUESTIONS: InterviewQuestion[] = Object.values(QUESTIONS_BY_TRACK).flat();

export const QUESTION_BY_ID: Map<string, InterviewQuestion> = new Map(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const VALID_TRACK_SLUGS = new Set<TrackSlug>(TRACK_DEFINITIONS.map((t) => t.slug));

export interface TrackSummary {
  slug: TrackSlug;
  volume: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
  totalQuestions: number;
  freePreviewCount: number;
  categoryCounts: Record<QuestionCategory, number>;
}

function computeCategoryCounts(questions: InterviewQuestion[]): Record<QuestionCategory, number> {
  const counts: Record<QuestionCategory, number> = {
    fundamentals: 0,
    concepts: 0,
    scenarios: 0,
    advanced: 0,
    troubleshooting: 0,
    realworld: 0,
  };
  for (const q of questions) {
    counts[q.category] = (counts[q.category] || 0) + 1;
  }
  return counts;
}

export const TRACKS_META: TrackSummary[] = TRACK_DEFINITIONS.map((def) => {
  const questions = QUESTIONS_BY_TRACK[def.slug];
  return {
    ...def,
    totalQuestions: questions.length,
    freePreviewCount: questions.filter((q) => q.isFreePreview).length,
    categoryCounts: computeCategoryCounts(questions),
  };
});

export const TRACK_META_BY_SLUG: Record<TrackSlug, TrackSummary> = Object.fromEntries(
  TRACKS_META.map((meta) => [meta.slug, meta])
) as Record<TrackSlug, TrackSummary>;

export interface PublicQuestionPayload {
  id: string;
  track: TrackSlug;
  number: number;
  category: QuestionCategory;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  tags: string[];
  locked: boolean;
  isFreePreview: boolean;
  answer?: string;
  explanation?: string;
  example?: string;
  codeExample?: InterviewQuestion['codeExample'];
  followUps?: string[];
  commonMistakes?: string[];
}

export function getPublicQuestion(
  question: InterviewQuestion,
  unlocked: boolean
): PublicQuestionPayload {
  const isFreePreview = Boolean(question.isFreePreview);
  const canView = unlocked || isFreePreview;

  if (!canView) {
    return {
      id: question.id,
      track: question.track,
      number: question.number,
      category: question.category,
      difficulty: question.difficulty,
      title: question.title,
      prompt: question.prompt,
      tags: question.tags,
      locked: true,
      isFreePreview: false,
    };
  }

  return {
    id: question.id,
    track: question.track,
    number: question.number,
    category: question.category,
    difficulty: question.difficulty,
    title: question.title,
    prompt: question.prompt,
    tags: question.tags,
    locked: false,
    isFreePreview,
    answer: question.answer,
    explanation: question.explanation,
    example: question.example,
    codeExample: question.codeExample,
    followUps: question.followUps,
    commonMistakes: question.commonMistakes,
  };
}

export interface QuestionFilterParams {
  category?: QuestionCategory;
  difficulty?: Difficulty;
  q?: string;
}

export function searchTrackQuestions(
  slug: TrackSlug,
  filters: QuestionFilterParams,
  unlocked: boolean
): PublicQuestionPayload[] {
  const base = QUESTIONS_BY_TRACK[slug] || [];
  const query = filters.q?.trim().toLowerCase() ?? '';

  return base
    .filter((item) => {
      if (filters.category && item.category !== filters.category) return false;
      if (filters.difficulty && item.difficulty !== filters.difficulty) return false;
      if (query) {
        const haystack = [
          item.title,
          item.prompt,
          item.tags.join(' '),
          item.category,
          item.difficulty,
          ...(unlocked || item.isFreePreview ? [item.answer, item.explanation] : []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
    .map((item) => getPublicQuestion(item, unlocked));
}

export function getQuestionsByIds(ids: string[], unlocked: boolean): PublicQuestionPayload[] {
  const seen = new Set<string>();
  const result: PublicQuestionPayload[] = [];
  for (const rawId of ids) {
    const id = rawId.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const found = QUESTION_BY_ID.get(id);
    if (found) {
      result.push(getPublicQuestion(found, unlocked));
    }
  }
  return result;
}

export { CATEGORY_TARGETS };
