import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  LockOpen,
  X,
} from 'lucide-react';
import {
  ApiError,
  completeUnlock,
  startUnlockStep2,
  submitUnlockStep1,
} from '../lib/api';
import { CREATOR_HANDLE, CREATOR_PROFILE_URL, type UnlockStatus } from '../types';

interface UnlockModalProps {
  open: boolean;
  status: UnlockStatus;
  onClose: () => void;
  onStatusChange: (next: UnlockStatus) => void;
  onUnlocked: () => void;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({
  open,
  status,
  onClose,
  onStatusChange,
  onUnlocked,
}) => {
  const [postUrl, setPostUrl] = useState(status.submittedPostUrl || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [earlyPopup, setEarlyPopup] = useState<{
    message: string;
    remainingSeconds: number;
  } | null>(null);
  const [revealWaitingOption, setRevealWaitingOption] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (status.submittedPostUrl && !postUrl) {
      setPostUrl(status.submittedPostUrl);
    }
  }, [status.submittedPostUrl, postUrl]);

  useEffect(() => {
    if (status.step2Started) {
      setRevealWaitingOption(true);
    }
  }, [status.step2Started]);

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
      setEarlyPopup(null);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!status.step1Complete && !status.unlocked) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (earlyPopup) {
          setEarlyPopup(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, earlyPopup, onClose, status.step1Complete, status.unlocked]);

  if (!open) return null;

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const next = await submitUnlockStep1(postUrl);
      onStatusChange(next);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not verify the X post URL. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenProfile = async () => {
    setErrorMsg(null);
    setRevealWaitingOption(true);
    try {
      const next = await startUnlockStep2();
      onStatusChange(next);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to record profile visit. Please retry Step 1.'
      );
    }
  };

  const handleCompleteUnlock = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const next = await completeUnlock();
      onStatusChange(next);
      if (next.unlocked) {
        onUnlocked();
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EARLY_ATTEMPT') {
        const remainingSeconds = Math.max(
          1,
          Math.ceil((err.remainingMs ?? 5000) / 1000)
        );
        setEarlyPopup({
          message: err.message,
          remainingSeconds,
        });
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Unable to complete unlock right now.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171F]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !earlyPopup) {
          onClose();
        }
      }}
    >
      <div className="gentle-fade relative w-full max-w-lg rounded-xl border border-[#DDD9CE] bg-[#F9F8F5] shadow-xl">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E3DC] px-6 py-5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#69707D]">
              The Interview Vault 2027
            </p>
            <h2
              id="unlock-modal-title"
              className="mt-1 font-serif text-2xl font-medium tracking-tight text-[#14171F]"
            >
              {status.unlocked
                ? 'Full library unlocked'
                : 'Unlock all 600 questions'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close unlock dialog"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E2DFD7] bg-white text-[#4B5563] transition-colors hover:border-[#14171F] hover:text-[#14171F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          {status.unlocked ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-[#14532D]/20 bg-[#14532D]/6 p-4">
                <LockOpen
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-[#14532D]">
                    Permanent access active on this browser
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#374151]">
                    Every question across all six career tracks is open—complete
                    with explanations, code examples, interviewer follow-ups, and
                    common mistakes.
                  </p>
                </div>
              </div>

              {status.unlockedAt && (
                <p className="font-mono text-xs text-[#69707D] tabular-nums">
                  Verified session recorded:{' '}
                  {new Date(status.unlockedAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full cursor-pointer rounded-md bg-[#14171F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B3B6F]"
                >
                  Continue reading
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-[#474E5B]">
                Questions 001–003 in each track are open sample previews. Complete
                these two quick steps once to unlock permanent access on this
                browser via a signed session cookie.
              </p>

              {/* Step 1 */}
              <div
                className={`rounded-lg border p-5 transition-colors ${
                  status.step1Complete
                    ? 'border-[#14532D]/25 bg-white'
                    : 'border-[#DCD8CE] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {status.step1Complete ? (
                      <CheckCircle2
                        className="h-4 w-4 text-[#14532D]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="font-mono text-xs font-medium text-[#1B3B6F]">
                        01
                      </span>
                    )}
                    <h3 className="text-sm font-medium text-[#14171F]">
                      Submit an @{CREATOR_HANDLE} X post URL
                    </h3>
                  </div>
                  {status.step1Complete && (
                    <span className="text-xs font-medium text-[#14532D]">
                      Verified
                    </span>
                  )}
                </div>

                {status.step1Complete ? (
                  <p className="mt-2 truncate font-mono text-xs text-[#5E6573]">
                    {status.submittedPostUrl}
                  </p>
                ) : (
                  <form onSubmit={handleStep1Submit} className="mt-3 space-y-3">
                    <label
                      htmlFor="creator-post-url"
                      className="block text-xs text-[#5E6573]"
                    >
                      Paste a direct HTTPS link to any post by @{CREATOR_HANDLE}
                    </label>
                    <input
                      ref={inputRef}
                      id="creator-post-url"
                      type="url"
                      required
                      value={postUrl}
                      onChange={(e) => setPostUrl(e.target.value)}
                      placeholder={`https://x.com/${CREATOR_HANDLE}/status/1234567890`}
                      className="w-full rounded-md border border-[#D4D0C6] bg-[#FCFBFA] px-3 py-2 font-mono text-xs text-[#14171F] placeholder:text-[#8E94A0] focus:border-[#1B3B6F] focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-[#1B3B6F] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#142C54] disabled:opacity-60"
                    >
                      {submitting ? 'Verifying link…' : 'Verify post URL'}
                    </button>
                  </form>
                )}
              </div>

              {/* Step 2 */}
              <div
                className={`rounded-lg border p-5 transition-opacity ${
                  status.step1Complete
                    ? 'border-[#DCD8CE] bg-white opacity-100'
                    : 'border-[#E6E3DC] bg-[#F3F1EC] opacity-65'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#1B3B6F]">
                    02
                  </span>
                  <h3 className="text-sm font-medium text-[#14171F]">
                    Visit @{CREATOR_HANDLE} on X
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#5E6573]">
                  Open the creator&apos;s X profile in a new tab and browse for at
                  least five seconds, then return here to complete your unlock.
                </p>

                {status.step1Complete && (
                  <div className="mt-4 space-y-3">
                    <a
                      href={CREATOR_PROFILE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleOpenProfile}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#14171F] bg-[#14171F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B3B6F] hover:border-[#1B3B6F]"
                    >
                      <span>Open @{CREATOR_HANDLE} profile on X</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    {/* Quiet / hidden waiting option revealed after Step 2 begins */}
                    {revealWaitingOption && (
                      <div className="gentle-fade border-t border-[#ECE9E2] pt-3">
                        <button
                          type="button"
                          onClick={handleCompleteUnlock}
                          disabled={submitting}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#D4D0C6] bg-[#FCFBFA] px-4 py-2 text-xs font-medium text-[#374151] transition-colors hover:border-[#1B3B6F] hover:text-[#1B3B6F] disabled:opacity-60"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {submitting
                              ? 'Checking verification…'
                              : 'I have waited 5 seconds — complete unlock'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#9A3412]/25 bg-[#9A3412]/6 px-3.5 py-2.5 text-xs text-[#9A3412]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Early unlock attempt popup */}
        {earlyPopup && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-[#14171F]/65 p-5"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="early-attempt-title"
          >
            <div className="gentle-fade w-full max-w-sm rounded-lg border border-[#DCD8CE] bg-white p-6 shadow-lg">
              <div className="flex items-center gap-2 text-[#9A3412]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider">
                  Hold on a moment
                </span>
              </div>
              <h3
                id="early-attempt-title"
                className="mt-2 font-serif text-xl font-medium text-[#14171F]"
              >
                Finish the five-second visit
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#474E5B]">
                {earlyPopup.message}
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <a
                  href={CREATOR_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#1B3B6F] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#142C54]"
                >
                  <span>Return to @{CREATOR_HANDLE} on X</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setEarlyPopup(null)}
                  className="w-full cursor-pointer rounded-md border border-[#DCD8CE] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition-colors hover:border-[#14171F] hover:text-[#14171F]"
                >
                  Wait and try again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
