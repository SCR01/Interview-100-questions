import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  ALL_QUESTIONS,
  FREE_PREVIEW_LIMIT,
  QUESTION_BY_ID,
  TRACKS_META,
  TRACK_META_BY_SLUG,
  VALID_TRACK_SLUGS,
  getPublicQuestion,
  getQuestionsByIds,
  searchTrackQuestions,
} from './server/data/index';
import type { Difficulty, QuestionCategory, TrackSlug } from './server/data/types';
import {
  REQUIRED_WAIT_MS,
  buildUnlockStatus,
  getVerifiedChallenge,
  getVerifiedSession,
  isValidCreatorPostUrl,
  setChallengeCookie,
  setPermanentSessionCookie,
  verifySameOriginCsrf,
} from './server/unlock';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_CATEGORIES = new Set<QuestionCategory>([
  'fundamentals',
  'concepts',
  'scenarios',
  'advanced',
  'troubleshooting',
  'realworld',
]);

const VALID_DIFFICULTIES = new Set<Difficulty>([
  'Foundational',
  'Intermediate',
  'Senior',
  'Staff',
]);

function setNoStore(_req: Request, res: Response, next: () => void): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
}

function requireCsrf(req: Request, res: Response, next: () => void): void {
  if (!verifySameOriginCsrf(req)) {
    res.status(403).json({
      error: 'FORBIDDEN_ORIGIN',
      message: 'Request origin check failed. Please retry from the application.',
    });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      tracks: TRACKS_META.length,
      questions: ALL_QUESTIONS.length,
    });
  });

  app.get('/api/tracks', setNoStore, (req, res) => {
    const unlocked = Boolean(getVerifiedSession(req));
    res.json({
      tracks: TRACKS_META,
      totalQuestions: ALL_QUESTIONS.length,
      freePreviewLimit: FREE_PREVIEW_LIMIT,
      unlocked,
    });
  });

  app.get('/api/tracks/:slug/questions', setNoStore, (req, res) => {
    const slug = String(req.params.slug || '') as TrackSlug;
    if (!VALID_TRACK_SLUGS.has(slug)) {
      res.status(404).json({ error: 'TRACK_NOT_FOUND', message: 'Career track not found.' });
      return;
    }

    const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const rawDifficulty =
      typeof req.query.difficulty === 'string' ? req.query.difficulty.trim() : '';
    const rawSearch = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';

    const category = VALID_CATEGORIES.has(rawCategory as QuestionCategory)
      ? (rawCategory as QuestionCategory)
      : undefined;
    const difficulty = VALID_DIFFICULTIES.has(rawDifficulty as Difficulty)
      ? (rawDifficulty as Difficulty)
      : undefined;

    const unlocked = Boolean(getVerifiedSession(req));
    const questions = searchTrackQuestions(slug, { category, difficulty, q: rawSearch }, unlocked);

    res.json({
      track: TRACK_META_BY_SLUG[slug],
      unlocked,
      totalInTrack: TRACK_META_BY_SLUG[slug].totalQuestions,
      filteredCount: questions.length,
      questions,
    });
  });

  app.get('/api/questions/:id', setNoStore, (req, res) => {
    const id = String(req.params.id || '').trim();
    const question = QUESTION_BY_ID.get(id);
    if (!question) {
      res.status(404).json({ error: 'QUESTION_NOT_FOUND', message: 'Question not found.' });
      return;
    }
    const unlocked = Boolean(getVerifiedSession(req));
    res.json({
      unlocked,
      question: getPublicQuestion(question, unlocked),
    });
  });

  app.get('/api/bookmarks', setNoStore, (req, res) => {
    const rawIds = typeof req.query.ids === 'string' ? req.query.ids : '';
    const ids = rawIds
      .split(',')
      .map((part) => part.trim())
      .filter((part) => /^[a-z]{2}-\d{3}$/i.test(part))
      .slice(0, 600);
    const unlocked = Boolean(getVerifiedSession(req));
    const questions = getQuestionsByIds(ids, unlocked);
    res.json({
      unlocked,
      questions,
    });
  });

  app.get('/api/unlock/status', setNoStore, (req, res) => {
    res.json(buildUnlockStatus(req));
  });

  app.post('/api/unlock/step1', setNoStore, requireCsrf, (req, res) => {
    const existingSession = getVerifiedSession(req);
    if (existingSession) {
      res.json(buildUnlockStatus(req));
      return;
    }

    const postUrl = (req.body as { postUrl?: unknown } | undefined)?.postUrl;
    const validation = isValidCreatorPostUrl(postUrl);
    if (!validation.valid || !validation.normalized) {
      res.status(400).json({
        error: 'INVALID_POST_URL',
        message: validation.reason || 'Please submit a valid X post URL from @SCR01111.',
      });
      return;
    }

    setChallengeCookie(req, res, {
      nonce: crypto.randomBytes(16).toString('hex'),
      postUrl: validation.normalized,
      step1At: Date.now(),
      v: 1,
    });

    res.json({
      unlocked: false,
      step1Complete: true,
      step2Started: false,
      step2Ready: false,
      remainingMs: REQUIRED_WAIT_MS,
      submittedPostUrl: validation.normalized,
    });
  });

  app.post('/api/unlock/step2-start', setNoStore, requireCsrf, (req, res) => {
    const existingSession = getVerifiedSession(req);
    if (existingSession) {
      res.json(buildUnlockStatus(req));
      return;
    }

    const challenge = getVerifiedChallenge(req);
    if (!challenge) {
      res.status(400).json({
        error: 'STEP1_REQUIRED',
        message: 'Complete Step 1 with a valid @SCR01111 X post URL first.',
      });
      return;
    }

    const profileOpenedAt = challenge.profileOpenedAt ?? Date.now();
    const updated = {
      ...challenge,
      profileOpenedAt,
    };
    setChallengeCookie(req, res, updated);

    const elapsed = Date.now() - profileOpenedAt;
    const remainingMs = Math.max(0, REQUIRED_WAIT_MS - elapsed);

    res.json({
      unlocked: false,
      step1Complete: true,
      step2Started: true,
      step2Ready: remainingMs === 0,
      remainingMs,
      submittedPostUrl: updated.postUrl,
    });
  });

  app.post('/api/unlock/complete', setNoStore, requireCsrf, (req, res) => {
    const existingSession = getVerifiedSession(req);
    if (existingSession) {
      res.json(buildUnlockStatus(req));
      return;
    }

    const challenge = getVerifiedChallenge(req);
    if (!challenge) {
      res.status(400).json({
        error: 'STEP1_REQUIRED',
        message: 'Please complete Step 1 before unlocking the library.',
      });
      return;
    }

    if (!challenge.profileOpenedAt) {
      res.status(409).json({
        error: 'EARLY_ATTEMPT',
        remainingMs: REQUIRED_WAIT_MS,
        message:
          'Open the @SCR01111 X profile first and remain on it for 5 seconds before confirming unlock.',
      });
      return;
    }

    const elapsed = Date.now() - challenge.profileOpenedAt;
    if (elapsed < REQUIRED_WAIT_MS) {
      const remainingMs = Math.max(1, REQUIRED_WAIT_MS - elapsed);
      const seconds = Math.ceil(remainingMs / 1000);
      res.status(409).json({
        error: 'EARLY_ATTEMPT',
        remainingMs,
        message: `Please spend ${seconds} more second${seconds === 1 ? '' : 's'} viewing the @SCR01111 profile on X before completing unlock.`,
      });
      return;
    }

    const unlockedAt = new Date().toISOString();
    setPermanentSessionCookie(req, res, {
      unlocked: true,
      postUrl: challenge.postUrl,
      unlockedAt,
      v: 1,
    });

    res.json({
      unlocked: true,
      step1Complete: true,
      step2Started: true,
      step2Ready: true,
      remainingMs: 0,
      submittedPostUrl: challenge.postUrl,
      unlockedAt,
    });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || path.extname(req.path)) {
        next();
        return;
      }
      if (!fs.existsSync(indexHtml)) {
        res.status(503).send('Application build missing. Run npm run build first.');
        return;
      }
      res.sendFile(indexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `The Interview Vault 2027 listening on http://localhost:${PORT} (${TRACKS_META.length} tracks, ${ALL_QUESTIONS.length} questions)`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
