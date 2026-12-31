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
  number: number;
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

export interface RawQuestion {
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
}

export function hydrateTrackQuestions(
  track: TrackSlug,
  prefix: string,
  raw: RawQuestion[],
  freePreviewLimit = 3
): InterviewQuestion[] {
  return raw.map((item, idx) => {
    const number = idx + 1;
    const padded = String(number).padStart(3, '0');
    return {
      ...item,
      id: `${prefix}-${padded}`,
      track,
      number,
      isFreePreview: number <= freePreviewLimit,
    };
  });
}
