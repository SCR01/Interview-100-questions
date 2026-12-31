import crypto from 'node:crypto';
import type { Request, Response } from 'express';

const COOKIE_SESSION = 'iv27_vault_session';
const COOKIE_CHALLENGE = 'iv27_unlock_challenge';
const PERMANENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365 * 10; // 10 years
const CHALLENGE_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours
export const REQUIRED_WAIT_MS = 5000;

// Uses FILE_TOKEN_SECRET from environment when configured; generates a strong
// ephemeral in-memory secret otherwise so no static secret is ever embedded.
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured = process.env.FILE_TOKEN_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SECRET;
}

export interface VaultSessionPayload {
  unlocked: true;
  postUrl: string;
  unlockedAt: string;
  v: 1;
}

export interface UnlockChallengePayload {
  nonce: string;
  postUrl: string;
  step1At: number;
  profileOpenedAt?: number;
  v: 1;
}

function base64UrlEncode(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function base64UrlDecode(value: string): string | null {
  try {
    return Buffer.from(value, 'base64url').toString('utf8');
  } catch {
    return null;
  }
}

function signData(data: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');
}

export function createSignedToken<T extends object>(payload: T): string {
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

export function verifySignedToken<T extends object>(token: string | undefined): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = signData(encoded);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  const decoded = base64UrlDecode(encoded);
  if (!decoded) return null;
  try {
    return JSON.parse(decoded) as T;
  } catch {
    return null;
  }
}

function isSecureRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (proto.includes('https')) return true;
  if (req.secure) return true;
  const host = String(req.headers.host || '').toLowerCase();
  // Local plain-HTTP dev loops cannot receive Secure cookies in some browsers;
  // deployed and preview HTTPS origins always get Secure; SameSite=None; Partitioned.
  return !(host.startsWith('localhost') || host.startsWith('127.0.0.1'));
}

function emitCookie(
  req: Request,
  res: Response,
  name: string,
  value: string,
  maxAgeSeconds: number
): void {
  const secure = isSecureRequest(req);
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    attrs.push('Secure', 'Partitioned');
  }
  res.append('Set-Cookie', attrs.join('; '));
}

function clearCookie(req: Request, res: Response, name: string): void {
  const secure = isSecureRequest(req);
  const attrs = [
    `${name}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    attrs.push('Secure', 'Partitioned');
  }
  res.append('Set-Cookie', attrs.join('; '));
}

export function getVerifiedSession(req: Request): VaultSessionPayload | null {
  const raw = req.cookies?.[COOKIE_SESSION] as string | undefined;
  const parsed = verifySignedToken<VaultSessionPayload>(raw);
  if (!parsed || parsed.unlocked !== true || parsed.v !== 1) return null;
  return parsed;
}

export function getVerifiedChallenge(req: Request): UnlockChallengePayload | null {
  const raw = req.cookies?.[COOKIE_CHALLENGE] as string | undefined;
  const parsed = verifySignedToken<UnlockChallengePayload>(raw);
  if (!parsed || !parsed.nonce || !parsed.postUrl || parsed.v !== 1) return null;
  return parsed;
}

export function setChallengeCookie(
  req: Request,
  res: Response,
  payload: UnlockChallengePayload
): void {
  const token = createSignedToken(payload);
  emitCookie(req, res, COOKIE_CHALLENGE, token, CHALLENGE_MAX_AGE_SECONDS);
}

export function setPermanentSessionCookie(
  req: Request,
  res: Response,
  payload: VaultSessionPayload
): void {
  const token = createSignedToken(payload);
  emitCookie(req, res, COOKIE_SESSION, token, PERMANENT_MAX_AGE_SECONDS);
  clearCookie(req, res, COOKIE_CHALLENGE);
}

export function isValidCreatorPostUrl(rawUrl: unknown): {
  valid: boolean;
  normalized?: string;
  reason?: string;
} {
  if (typeof rawUrl !== 'string') {
    return { valid: false, reason: 'Please enter a valid X post URL.' };
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Please paste an X post link from @SCR01111.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: 'That does not look like a full URL. Include https://x.com/SCR01111/status/...',
    };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Only HTTPS X links are accepted.' };
  }
  const hostname = parsed.hostname.toLowerCase();
  const allowedHosts = new Set(['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com']);
  if (!allowedHosts.has(hostname)) {
    return {
      valid: false,
      reason: 'Please submit a post link hosted on x.com or twitter.com.',
    };
  }
  const match = parsed.pathname.match(/^\/scr01111\/status\/(\d{5,25})\/?$/i);
  if (!match) {
    return {
      valid: false,
      reason: 'The post URL must belong to @SCR01111 and link directly to a post (/SCR01111/status/ID).',
    };
  }
  const statusId = match[1];
  return {
    valid: true,
    normalized: `https://x.com/SCR01111/status/${statusId}`,
  };
}

export function verifySameOriginCsrf(req: Request): boolean {
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'fetch') return true;
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase().split(',')[0].trim();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

export function buildUnlockStatus(req: Request) {
  const session = getVerifiedSession(req);
  if (session) {
    return {
      unlocked: true,
      step1Complete: true,
      step2Started: true,
      step2Ready: true,
      remainingMs: 0,
      submittedPostUrl: session.postUrl,
      unlockedAt: session.unlockedAt,
    };
  }
  const challenge = getVerifiedChallenge(req);
  if (!challenge) {
    return {
      unlocked: false,
      step1Complete: false,
      step2Started: false,
      step2Ready: false,
      remainingMs: REQUIRED_WAIT_MS,
    };
  }
  if (!challenge.profileOpenedAt) {
    return {
      unlocked: false,
      step1Complete: true,
      step2Started: false,
      step2Ready: false,
      remainingMs: REQUIRED_WAIT_MS,
      submittedPostUrl: challenge.postUrl,
    };
  }
  const elapsed = Date.now() - challenge.profileOpenedAt;
  const remainingMs = Math.max(0, REQUIRED_WAIT_MS - elapsed);
  return {
    unlocked: false,
    step1Complete: true,
    step2Started: true,
    step2Ready: remainingMs === 0,
    remainingMs,
    submittedPostUrl: challenge.postUrl,
  };
}
