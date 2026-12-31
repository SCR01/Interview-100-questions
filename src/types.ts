export type TrackSlug =
  | 'software-engineer'
  | 'backend-engineer'
  | 'ai-engineer'
  | 'fullstack-developer'
  | 'data-engineer'
  | 'devops-cloud-engineer';

export type QuestionCategory =
  | 'fundamentals'
  | 'concepts'
  | 'scenarios'
  | 'advanced'
  | 'troubleshooting'
  | 'realworld';

export type Difficulty = 'Foundational' | 'Intermediate' | 'Senior' | 'Staff';

export interface CodeExample {
  language: string;
  title?: string;
  code: string;
}

export interface InterviewQuestion {
  id: string;
  track: TrackSlug;
  number: number; // 1..100 within track
  category: QuestionCategory;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  answer: string;
  explanation: string;
  example: string;
  codeExample?: CodeExample;
  followUps: string[];
  commonMistakes: string[];
  tags: string[];
  isFreePreview?: boolean;
}

export interface PublicQuestionItem {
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
  codeExample?: CodeExample;
  followUps?: string[];
  commonMistakes?: string[];
}

export interface CategoryMeta {
  id: QuestionCategory;
  label: string;
  shortLabel: string;
  targetCount: number;
  description: string;
}

export interface TrackMeta {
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

export interface UnlockStatus {
  unlocked: boolean;
  step1Complete: boolean;
  step2Started: boolean;
  step2Ready: boolean;
  remainingMs: number;
  submittedPostUrl?: string;
  unlockedAt?: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'fundamentals',
    label: 'Core Fundamentals',
    shortLabel: 'Fundamentals',
    targetCount: 20,
    description: 'First-principles foundations every interviewer validates early.',
  },
  {
    id: 'concepts',
    label: 'Technical Concepts',
    shortLabel: 'Concepts',
    targetCount: 20,
    description: 'Deep mechanics, internals, and tradeoffs behind daily tools.',
  },
  {
    id: 'scenarios',
    label: 'Practical Scenarios',
    shortLabel: 'Scenarios',
    targetCount: 15,
    description: 'Applied architecture and engineering decisions under constraints.',
  },
  {
    id: 'advanced',
    label: 'Advanced Concepts',
    shortLabel: 'Advanced',
    targetCount: 15,
    description: 'Senior and staff-level invariants, scale limits, and design rigor.',
  },
  {
    id: 'troubleshooting',
    label: 'Troubleshooting',
    shortLabel: 'Troubleshooting',
    targetCount: 15,
    description: 'Structured incident triage, root-cause isolation, and recovery.',
  },
  {
    id: 'realworld',
    label: 'Real-World Interview Questions',
    shortLabel: 'Real-World',
    targetCount: 15,
    description: 'Nuanced production prompts drawn from high-bar engineering loops.',
  },
];

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  fundamentals: 'Core Fundamentals',
  concepts: 'Technical Concepts',
  scenarios: 'Practical Scenarios',
  advanced: 'Advanced Concepts',
  troubleshooting: 'Troubleshooting',
  realworld: 'Real-World Interview Questions',
};

export const DIFFICULTIES: Difficulty[] = [
  'Foundational',
  'Intermediate',
  'Senior',
  'Staff',
];

export const CREATOR_HANDLE = 'SCR01111';
export const CREATOR_PROFILE_URL = 'https://x.com/SCR01111';
export const FREE_PREVIEW_LIMIT = 3;
