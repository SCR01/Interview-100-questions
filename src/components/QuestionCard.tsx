import React from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Lock,
} from 'lucide-react';
import { CATEGORY_LABELS, type PublicQuestionItem } from '../types';
import { CodeBlock } from './CodeBlock';

interface QuestionCardProps {
  question: PublicQuestionItem;
  expanded: boolean;
  completed: boolean;
  bookmarked: boolean;
  showTrackLabel?: string;
  onToggleExpand: () => void;
  onToggleComplete: () => void;
  onToggleBookmark: () => void;
  onOpenUnlock: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  expanded,
  completed,
  bookmarked,
  showTrackLabel,
  onToggleExpand,
  onToggleComplete,
  onToggleBookmark,
  onOpenUnlock,
  onPrev,
  onNext,
  prevLabel = 'Previous',
  nextLabel = 'Next',
}) => {
  const paddedNumber = String(question.number).padStart(3, '0');
  const categoryLabel = CATEGORY_LABELS[question.category];
  const answerPanelId = `answer-panel-${question.id}`;

  return (
    <article
      id={`question-${question.id}`}
      className={`min-w-0 rounded-lg border bg-white transition-colors ${
        expanded
          ? 'border-[#C9C4B8]'
          : 'border-[#E6E3DC] hover:border-[#CFCBC0]'
      }`}
    >
      {/* Question Header Row */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          {/* Zero-pill static metadata line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E6573]">
            <span className="font-mono font-medium text-[#14171F] tabular-nums">
              {paddedNumber} / 100
            </span>
            {showTrackLabel && (
              <>
                <span aria-hidden="true" className="text-[#B8BCC6]">
                  ·
                </span>
                <span className="font-medium text-[#1B3B6F]">{showTrackLabel}</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#B8BCC6]">
              ·
            </span>
            <span>{categoryLabel}</span>
            <span aria-hidden="true" className="text-[#B8BCC6]">
              ·
            </span>
            <span>{question.difficulty}</span>
            {question.isFreePreview && (
              <>
                <span aria-hidden="true" className="text-[#B8BCC6]">
                  ·
                </span>
                <span className="font-medium text-[#1B3B6F]">Sample preview</span>
              </>
            )}
            {completed && (
              <>
                <span aria-hidden="true" className="text-[#B8BCC6]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#14532D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Completed</span>
                </span>
              </>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={bookmarked}
              aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
              title={bookmarked ? 'Remove bookmark' : 'Save bookmark'}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F] ${
                bookmarked
                  ? 'border-[#1B3B6F] bg-[#1B3B6F]/5 text-[#1B3B6F]'
                  : 'border-[#E2DFD7] bg-white text-[#4B5563] hover:border-[#BDB8AC] hover:text-[#14171F]'
              }`}
            >
              {bookmarked ? (
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{bookmarked ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleComplete}
              aria-pressed={completed}
              aria-label={completed ? 'Mark as incomplete' : 'Mark as completed'}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F] ${
                completed
                  ? 'border-[#14532D]/30 bg-[#14532D]/8 text-[#14532D]'
                  : 'border-[#E2DFD7] bg-white text-[#4B5563] hover:border-[#BDB8AC] hover:text-[#14171F]'
              }`}
            >
              {completed ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{completed ? 'Done' : 'Complete'}</span>
            </button>
          </div>
        </div>

        {/* Clickable Title & Prompt */}
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-controls={answerPanelId}
          className="mt-3 block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B6F]"
        >
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-[1.2rem] font-medium leading-snug tracking-tight text-[#14171F] sm:text-[1.3rem]">
              {question.title}
            </h3>
            <span
              className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E6E3DC] text-[#4B5563]"
              aria-hidden="true"
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </div>
          <p className="mt-2 max-w-[70ch] text-[0.95rem] leading-relaxed text-[#474E5B]">
            {question.prompt}
          </p>
        </button>

        {/* Quiet tags row */}
        {!expanded && question.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F0EEE9]">
            <p className="font-mono text-[11px] text-[#69707D]">
              {question.tags.slice(0, 4).join(' · ')}
            </p>
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#1B3B6F] hover:text-[#142C54]"
            >
              {question.locked ? (
                <>
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Unlock full answer</span>
                </>
              ) : (
                <span>Read full answer</span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Expandable Answer Body */}
      {expanded && (
        <div
          id={answerPanelId}
          className="gentle-fade border-t border-[#E6E3DC] bg-[#FCFBFA] px-5 py-6 sm:px-7 sm:py-7"
        >
          {question.locked ? (
            <div className="flex flex-col items-start justify-between gap-5 rounded-lg border border-[#E2DFD7] bg-white p-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-medium text-[#1B3B6F]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Handbook Access Required</span>
                </div>
                <p className="mt-2 font-serif text-lg font-medium text-[#14171F]">
                  Unlock all 600 detailed answers permanently on this device
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#555B66]">
                  Questions 001–003 in every career track are open previews. Complete the
                  two-step @SCR01111 verification once to unlock the complete answer,
                  conceptual breakdown, code examples, interviewer follow-ups, and common
                  mistakes.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenUnlock}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md bg-[#1B3B6F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#142C54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Unlock Library</span>
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {/* Primary Answer */}
              <section>
                <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#69707D]">
                  Model Answer
                </h4>
                <p className="mt-2.5 max-w-[70ch] text-[0.975rem] leading-[1.7] text-[#14171F]">
                  {question.answer}
                </p>
              </section>

              {/* Conceptual Explanation */}
              {question.explanation && (
                <section className="border-t border-[#ECE9E2] pt-6">
                  <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#69707D]">
                    Conceptual Explanation
                  </h4>
                  <p className="mt-2.5 max-w-[70ch] text-[0.95rem] leading-[1.7] text-[#374151]">
                    {question.explanation}
                  </p>
                </section>
              )}

              {/* Practical Example */}
              {question.example && (
                <section className="border-t border-[#ECE9E2] pt-6">
                  <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#69707D]">
                    Practical Example
                  </h4>
                  <p className="mt-2.5 max-w-[70ch] text-[0.95rem] leading-[1.7] text-[#374151]">
                    {question.example}
                  </p>
                </section>
              )}

              {/* Code Example */}
              {question.codeExample && (
                <section className="min-w-0 border-t border-[#ECE9E2] pt-6">
                  <h4 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#69707D]">
                    Code Example
                  </h4>
                  <CodeBlock example={question.codeExample} />
                </section>
              )}

              {/* Follow-ups & Common Mistakes */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#ECE9E2] pt-6 lg:grid-cols-2">
                {question.followUps && question.followUps.length > 0 && (
                  <section className="rounded-lg border border-[#E6E3DC] bg-white p-5">
                    <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#1B3B6F]">
                      Interviewer Follow-Up Questions
                    </h4>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#374151]">
                      {question.followUps.map((item, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span className="mt-0.5 shrink-0 font-mono text-xs text-[#69707D] tabular-nums">
                            {idx + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {question.commonMistakes && question.commonMistakes.length > 0 && (
                  <section className="rounded-lg border border-[#E6E3DC] bg-white p-5">
                    <h4 className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#9A3412]">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Common Mistakes</span>
                    </h4>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#374151]">
                      {question.commonMistakes.map((item, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A3412]/70"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {/* Tags */}
              {question.tags.length > 0 && (
                <div className="border-t border-[#ECE9E2] pt-4">
                  <p className="font-mono text-[11px] text-[#69707D]">
                    Topics: {question.tags.join(' · ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Previous / Next Question Navigation */}
          {(onPrev || onNext) && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E3DC] pt-5">
              <button
                type="button"
                onClick={onPrev}
                disabled={!onPrev}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD8CE] bg-white px-3.5 py-2 text-sm font-medium text-[#14171F] transition-colors hover:border-[#1B3B6F] hover:text-[#1B3B6F] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>{prevLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleComplete}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                  completed
                    ? 'border-[#14532D]/30 bg-[#14532D]/8 text-[#14532D]'
                    : 'border-[#DCD8CE] bg-white text-[#374151] hover:border-[#14532D] hover:text-[#14532D]'
                }`}
              >
                {completed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4" aria-hidden="true" />
                    <span>Mark Completed</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!onNext}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1B3B6F] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#142C54] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>{nextLabel}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
