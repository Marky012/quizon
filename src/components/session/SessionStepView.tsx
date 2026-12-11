import { useEffect, useId, useState, type ReactNode } from 'react'
import { BookGlyph, BulbGlyph, CheckGlyph, CrossGlyph, PawGlyph } from '@/components/LessonParts'
import type { NewspaperPart, PyramidTierId, SessionStep } from '@/content/sessions/types'
import { play } from '@/lib/audio'
import { CardoGuide } from './CardoGuide'
import { ClueBadgeCard } from './ClueBadgeCard'

/* ===========================================================================
   SESSION STEP VIEW - renders all 9 mission step types (Discussion + graded
   Easy / Medium / Hard activities across Community Levels 1-5).
   ---------------------------------------------------------------------------
   Shares one visual language with the Woof School quiz and pre-test
   (QuestionCard + OptionButton): step + mechanic pills, a solid cream prompt
   card, warm paper reading surfaces, 56px chunky option rows with letter
   tiles, and three-channel feedback (colour + icon + TAMA/MALI text).

   Touch-first tap-to-place interactions (no fragile touch drag-and-drop),
   48px+ touch targets, 320px-safe wrapping. On large screens a step that has
   reading context (passage, clue art, newspaper, purpose board) splits into a
   sticky reading column and an answer column so learners never scroll away
   from the text they are answering about.
   =========================================================================== */

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const

const KIND_LABEL: Record<SessionStep['kind'], string> = {
  briefing: 'Mission Briefing',
  'single-choice': 'Choose 1',
  'multi-select': 'Pick the clues',
  'sort-groups': 'Sort the cards',
  pyramid: 'Inverted Pyramid',
  'order-rank': 'Put in order',
  'match-slots': 'Match & fill',
  'two-step-vault': 'Evidence Vault',
  'sentence-builder': 'Build a sentence',
}

export interface StepOutcome {
  correctFirstTry: boolean
}

export function SessionStepView({
  step,
  stepNumber,
  totalSteps,
  collectedNewspaperParts = [],
  collectedPurposeTags = [],
  revealedHint,
  onStepResult,
  onAdvance,
  isLastStep,
}: {
  step: SessionStep
  /** 1-based position of this step, shown in the header pill. */
  stepNumber?: number
  totalSteps?: number
  collectedNewspaperParts?: NewspaperPart[]
  collectedPurposeTags?: string[]
  revealedHint?: string | null
  onStepResult: (outcome: StepOutcome) => void
  onAdvance: () => void
  isLastStep: boolean
}) {
  const [resolved, setResolved] = useState(false)
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false)
  const [feedback, setFeedback] = useState<{
    correct: boolean
    text: string
  } | null>(null)

  useEffect(() => {
    setResolved(false)
    setHadWrongAttempt(false)
    setFeedback(null)
  }, [step.id])

  function markComplete(correctNow: boolean) {
    const firstTry = correctNow && !hadWrongAttempt
    setResolved(true)
    onStepResult({ correctFirstTry: firstTry })
  }

  /** Guided retry: a wrong try that does not end the step. */
  function handleWrong(msg: string) {
    play('incorrect')
    setHadWrongAttempt(true)
    setFeedback({ correct: false, text: msg })
  }

  /** The step is finished, either right or (graded) wrong. */
  function handleSolve(msg: string, isCorrect: boolean) {
    play(isCorrect ? 'correct' : 'incorrect')
    if (!isCorrect) setHadWrongAttempt(true)
    setFeedback({ correct: isCorrect, text: msg })
    markComplete(isCorrect)
  }

  const mode = 'mode' in step ? step.mode : null
  const mechanicLabel =
    step.kind === 'multi-select' ? `Pick ${step.selectCount} clues` : KIND_LABEL[step.kind]

  const hasSideContext =
    step.kind !== 'briefing' &&
    Boolean(
      step.passage ||
        step.clueImage ||
        (step.clueGallery && step.clueGallery.length > 0) ||
        collectedNewspaperParts.length > 0 ||
        collectedPurposeTags.length > 0,
    )

  /* ---------------------------------------------------------------------------
     Reading context: scene art, detective boards, clue art, passage.
     --------------------------------------------------------------------------- */
  const context = (
    <>
      {step.kind === 'briefing' && step.sceneImage && (
        <div className="overflow-hidden rounded-[24px] bg-cream p-1.5 shadow-[0_14px_26px_-18px_rgb(26_35_126/0.55)] ring-1 ring-navy/10">
          <img
            src={step.sceneImage}
            alt=""
            aria-hidden="true"
            className="h-44 w-full rounded-[19px] object-cover sm:h-56"
            decoding="async"
          />
        </div>
      )}

      {/* Purpose Detective Board (Level 3 Discussion) */}
      {collectedPurposeTags.length > 0 && (
        <section className="card-cream rounded-[22px] p-3.5">
          <TrayHeader
            label="Purpose Detective Board"
            count={`${collectedPurposeTags.length} of 4 found`}
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['TO ENTERTAIN', 'TO INFORM', 'TO EXPLAIN', 'TO DESCRIBE'] as const).map((tag) => {
              const lit = collectedPurposeTags.includes(tag)
              return (
                <span
                  key={tag}
                  className={`flex min-h-[40px] items-center justify-center gap-1 rounded-[14px] px-2 py-1.5 text-center text-[12px] font-extrabold transition-colors ${
                    lit
                      ? 'bg-lime-soft text-indigo ring-2 ring-lime'
                      : 'bg-indigo-soft text-navy/55'
                  }`}
                >
                  {lit && <CheckGlyph className="h-3.5 w-3.5 shrink-0" />}
                  {tag}
                </span>
              )
            })}
          </div>
        </section>
      )}

      {/* Progressive Newspaper Preview (Level 2 Discussion) */}
      {collectedNewspaperParts.length > 0 && (
        <section className="card-cream rounded-[22px] p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b-2 border-double border-navy/20 pb-2">
            <span className="font-display text-[16px] font-bold tracking-wide text-indigo">
              DAILY NEWS · Junior Reporter
            </span>
            <span className="shrink-0 rounded-pill bg-turquoise-soft px-2.5 py-0.5 text-[11px] font-extrabold text-indigo tabular-nums">
              {collectedNewspaperParts.length} of 4 parts
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {collectedNewspaperParts.map((part) => (
              <li
                key={part.id}
                className="animate-slide-up rounded-[14px] border border-indigo/10 bg-[#fffdf7] px-3 py-2.5"
              >
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-navy/70">
                  {part.label}
                </span>
                <span className="block text-[14px] font-semibold leading-5 text-indigo">
                  {part.text}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Clue Illustration */}
      {step.clueImage && (
        <figure className="card-cream mx-auto flex w-full max-w-[260px] flex-col items-center rounded-[22px] p-2.5">
          <div className="w-full rounded-[16px] bg-[#fffdf7] p-2 ring-1 ring-indigo/10">
            <img
              src={step.clueImage}
              alt={step.clueImageAlt ?? ''}
              aria-hidden={step.clueImageAlt ? undefined : true}
              className="mx-auto max-h-44 w-full object-contain"
              decoding="async"
            />
          </div>
          <figcaption className="mt-2 rounded-pill bg-yellow px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
            Look closely
          </figcaption>
        </figure>
      )}

      {/* Clue Gallery */}
      {step.clueGallery && step.clueGallery.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {step.clueGallery.map((entry) => (
            <div
              key={entry.label}
              className="card-cream flex flex-col items-center gap-1.5 rounded-[18px] p-2 text-center"
            >
              <span className="flex w-full items-center justify-center rounded-[13px] bg-[#fffdf7] p-1.5 ring-1 ring-indigo/10">
                <img
                  src={entry.image}
                  alt=""
                  aria-hidden="true"
                  className="h-16 w-16 object-contain sm:h-20 sm:w-20"
                  decoding="async"
                />
              </span>
              <span className="text-[11px] font-extrabold leading-3.5 text-indigo sm:text-[12px]">
                {entry.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Reading Passage - warm paper surface, never truncated */}
      {step.passage && (
        <section className="card-cream rounded-[24px] p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2.5 border-b border-navy/10 pb-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-yellow text-indigo shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]"
            >
              <BookGlyph className="h-5 w-5" />
            </span>
            <h3 className="min-w-0 font-display text-[18px] font-bold leading-6 text-indigo sm:text-[19px]">
              {step.passageTitle ?? 'Read this text'}
            </h3>
          </div>
          <div className="passage whitespace-pre-line rounded-[18px] border border-indigo/10 bg-[#fffdf7] p-4 text-[15.5px] leading-[1.7] text-indigo sm:text-[16px]">
            {step.passage}
          </div>
        </section>
      )}
    </>
  )

  /* ---------------------------------------------------------------------------
     Interaction: hint, mechanic body, feedback, clue badge, continue.
     --------------------------------------------------------------------------- */
  const interaction = (
    <>
      {/* Pup Hint, once a helper has revealed it for this step */}
      {revealedHint && (
        <div
          role="note"
          className="card-cream animate-slide-up flex items-start gap-3 rounded-[20px] border-2 border-turquoise p-3.5 text-indigo"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-turquoise text-on-turquoise shadow-xs"
          >
            <PawGlyph className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-pill bg-turquoise-soft px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
              Pup Hint
            </span>
            <p className="mt-1 text-[14.5px] font-semibold leading-6">{revealedHint}</p>
          </div>
        </div>
      )}

      {step.kind === 'briefing' && <BriefingBody step={step} onContinue={onAdvance} />}

      {step.kind === 'single-choice' && (
        <SingleChoiceBody
          step={step}
          resolved={resolved}
          onWrong={handleWrong}
          onSolve={(msg, gradedWrong) => handleSolve(msg, !gradedWrong)}
        />
      )}

      {step.kind === 'multi-select' && (
        <MultiSelectBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'sort-groups' && (
        <SortGroupsBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'pyramid' && (
        <PyramidBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'order-rank' && (
        <OrderRankBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'match-slots' && (
        <MatchSlotsBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'two-step-vault' && (
        <TwoStepVaultBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {step.kind === 'sentence-builder' && (
        <SentenceBuilderBody step={step} resolved={resolved} onWrong={handleWrong} onSolve={handleSolve} />
      )}

      {/* Three-Channel Feedback Panel */}
      {feedback && (
        <div
          role={feedback.correct ? 'status' : 'alert'}
          data-feedback={feedback.correct ? 'correct' : 'incorrect'}
          className={`card-cream animate-feedback-spring rounded-[22px] border-2 p-4 text-indigo ${
            feedback.correct ? 'border-lime' : 'border-coral'
          }`}
        >
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ${
                feedback.correct
                  ? 'animate-badge-pop bg-lime text-indigo'
                  : 'animate-badge-wobble bg-yellow text-indigo'
              }`}
            >
              {feedback.correct ? (
                <CheckGlyph className="h-4 w-4" />
              ) : resolved ? (
                <CrossGlyph className="h-4 w-4" />
              ) : (
                <BulbGlyph className="h-4 w-4" />
              )}
            </span>
            <span
              className={`rounded-pill px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${
                feedback.correct ? 'bg-lime text-indigo' : 'bg-coral-soft text-navy'
              }`}
            >
              {feedback.correct ? 'TAMA' : 'MALI'}
            </span>
            <p className="font-display text-[18px] font-bold leading-6">
              {feedback.correct
                ? 'Great reading!'
                : resolved
                  ? "Not quite. Here's why."
                  : 'Not quite. Try again!'}
            </p>
          </div>
          <p className="text-[15px] font-medium leading-6 text-indigo/90">{feedback.text}</p>
        </div>
      )}

      {/* Clue Discovered Card after resolving */}
      {resolved && step.kind !== 'briefing' && 'clueBadge' in step && step.clueBadge && (
        <ClueBadgeCard badge={step.clueBadge} />
      )}

      {/* Continue Button once interactive step is resolved */}
      {resolved && step.kind !== 'briefing' && (
        <button
          type="button"
          onClick={() => {
            play('page')
            onAdvance()
          }}
          className="btn-chunky min-h-[56px] w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
        >
          {isLastStep ? 'Finish Mission' : 'Continue →'}
        </button>
      )}
    </>
  )

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-4 ${hasSideContext ? '' : 'max-w-2xl'}`}
      data-step-kind={step.kind}
    >
      {/* Step Header: position + mechanic pills, then title */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {stepNumber !== undefined && totalSteps !== undefined ? (
            <span
              data-step-pill
              className="rounded-pill bg-indigo px-3 py-1 text-[12px] font-extrabold tracking-wide text-cream tabular-nums shadow-xs"
            >
              Step {stepNumber} of {totalSteps}
            </span>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            {mode && (
              <span className="rounded-pill bg-yellow-soft px-2.5 py-1 text-[11px] font-extrabold text-indigo">
                {mode === 'guided' ? 'Practice · try again' : 'Scored · 1 try'}
              </span>
            )}
            <span
              data-mechanic-pill
              className="rounded-pill bg-turquoise-soft px-3 py-1 text-[12px] font-extrabold text-indigo"
            >
              {mechanicLabel}
            </span>
          </div>
        </div>
        {step.title && (
          <h2 className="font-display text-[22px] font-bold leading-7 text-indigo sm:text-[24px] sm:leading-8">
            {step.title}
          </h2>
        )}
      </div>

      {/* Cardo speaks first, full width above the reading + answer split */}
      {step.cardoPrompt && (
        <CardoGuide
          mood={
            feedback
              ? feedback.correct
                ? 'celebrate'
                : 'encourage'
              : (step.cardoMood ?? 'explain')
          }
          message={step.cardoPrompt}
          tone={feedback ? (feedback.correct ? 'lime' : 'yellow') : 'turquoise'}
        />
      )}

      {hasSideContext ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-5">
          <div data-step-context className="flex flex-col gap-4 lg:sticky lg:top-4">
            {context}
          </div>
          <div data-step-answers className="flex flex-col gap-4">
            {interaction}
          </div>
        </div>
      ) : (
        <>
          {context}
          {interaction}
        </>
      )}
    </div>
  )
}

/* ===========================================================================
   SHARED PRIMITIVES - one look for every mechanic.
   =========================================================================== */

/** The question itself, in the same solid cream card the Woof School quiz uses. */
function PromptCard({ id, prompt, helper }: { id?: string; prompt: string; helper?: ReactNode }) {
  return (
    <div className="card-cream rounded-[24px] p-4 sm:p-5">
      <p id={id} className="font-display text-[19px] font-bold leading-7 text-indigo sm:text-[21px]">
        {prompt}
      </p>
      {helper && <p className="mt-1.5 text-[13px] font-semibold leading-5 text-navy/75">{helper}</p>}
    </div>
  )
}

/** Small uppercase section label with an optional count pill. */
function TrayHeader({ label, count }: { label: string; count?: string }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-navy/70">{label}</p>
      {count && (
        <span className="shrink-0 rounded-pill bg-indigo-soft px-2.5 py-0.5 text-[11px] font-extrabold text-indigo tabular-nums">
          {count}
        </span>
      )}
    </div>
  )
}

type ChoiceState = 'idle' | 'selected' | 'correct' | 'incorrect'

/** A 56px option row matching OptionButton: letter tile, text, verdict pill. */
function ChoiceButton({
  letter,
  text,
  state,
  role,
  checked,
  pressed,
  disabled,
  onClick,
}: {
  letter: string
  text: string
  state: ChoiceState
  role?: 'radio' | 'checkbox'
  checked?: boolean
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
}) {
  const stateClass =
    state === 'correct'
      ? 'option-correct animate-correct-pop'
      : state === 'incorrect'
        ? 'option-incorrect animate-shake'
        : state === 'selected'
          ? 'option-idle bg-turquoise-soft ring-2 ring-turquoise'
          : 'option-idle'
  return (
    <button
      type="button"
      role={role}
      aria-checked={role ? checked : undefined}
      aria-pressed={role ? undefined : pressed}
      disabled={disabled}
      onClick={onClick}
      className={`option-btn ${stateClass} flex min-h-[56px] w-full items-center gap-3 rounded-[18px] px-4 py-3 text-indigo`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] font-display text-[16px] font-extrabold transition-colors ${
          state === 'correct'
            ? 'animate-badge-pop bg-indigo text-cream shadow-sm'
            : state === 'incorrect'
              ? 'animate-badge-wobble bg-navy text-cream shadow-sm'
              : state === 'selected'
                ? 'bg-turquoise text-on-turquoise shadow-sm'
                : 'bg-indigo-soft text-indigo'
        }`}
      >
        {state === 'correct' ? '✓' : state === 'incorrect' ? '✕' : state === 'selected' && role === 'checkbox' ? '✓' : letter}
      </span>
      <span className="flex-1 text-left text-[15px] font-semibold leading-6">{text}</span>
      {(state === 'correct' || state === 'incorrect') && (
        <span
          className={`flex shrink-0 items-center rounded-pill bg-white/75 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider shadow-xs ${
            state === 'correct' ? 'text-indigo' : 'text-navy'
          }`}
        >
          {state === 'correct' ? 'TAMA' : 'MALI'}
        </span>
      )}
    </button>
  )
}

/** The primary "check my work" button, shared by every multi-part mechanic. */
function CheckButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-chunky min-h-[56px] w-full bg-yellow py-3.5 text-[17px] text-indigo"
    >
      {label}
    </button>
  )
}

/** A placed card inside a box / tier, showing its verdict once checked. */
function PlacedChip({
  text,
  resolved,
  ok,
  onClick,
}: {
  text: string
  resolved: boolean
  ok: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={resolved}
      onClick={onClick}
      className={`flex min-h-[44px] w-full items-center gap-2 rounded-[14px] border-2 px-3 py-2 text-left text-[13.5px] font-semibold leading-5 transition-colors ${
        resolved
          ? ok
            ? 'border-lime bg-lime-soft text-indigo'
            : 'border-coral bg-coral-soft text-navy'
          : 'border-navy/10 bg-white text-indigo hover:border-turquoise/60'
      }`}
    >
      {resolved && (
        <span
          aria-hidden="true"
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-extrabold text-cream ${
            ok ? 'bg-indigo' : 'bg-navy'
          }`}
        >
          {ok ? '✓' : '✕'}
        </span>
      )}
      <span className="flex-1">{text}</span>
      {resolved ? (
        <span className="sr-only">{ok ? 'TAMA' : 'MALI'}</span>
      ) : (
        <span className="shrink-0 rounded-pill bg-indigo-soft px-2 py-0.5 text-[10.5px] font-extrabold text-navy/70">
          Move
        </span>
      )}
    </button>
  )
}

/** An unplaced card in the tray; the active one is highlighted turquoise. */
function TrayCard({
  text,
  active,
  onClick,
}: {
  text: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-[16px] border-2 px-3 py-2.5 text-left text-[14px] font-semibold leading-5 text-indigo transition-colors ${
        active
          ? 'border-turquoise bg-turquoise-soft shadow-sm'
          : 'border-navy/10 bg-white hover:border-turquoise/60'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-3 w-3 shrink-0 rounded-full ${active ? 'bg-turquoise ring-4 ring-turquoise/25' : 'bg-indigo-soft'}`}
      />
      <span className="flex-1">{text}</span>
      {active && (
        <span className="shrink-0 rounded-pill bg-turquoise px-2 py-0.5 text-[10.5px] font-extrabold text-on-turquoise">
          Selected
        </span>
      )}
    </button>
  )
}

/* ===========================================================================
   1. BRIEFING BODY (Discussion teaching cards)
   =========================================================================== */

function BriefingBody({
  step,
  onContinue,
}: {
  step: Extract<SessionStep, { kind: 'briefing' }>
  onContinue: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="card-cream rounded-[24px] p-4 sm:p-5">
        <p className="text-[16px] font-semibold leading-7 text-indigo sm:text-[16.5px]">{step.body}</p>
      </div>

      {step.reviewCards && step.reviewCards.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {step.reviewCards.map((rc, idx) => (
            <li key={rc.title} className="card-cream flex gap-3 rounded-[20px] p-3.5 text-indigo">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-yellow font-display text-[16px] font-extrabold text-indigo shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]"
              >
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[17px] font-bold leading-6">{rc.title}</p>
                <p className="mt-1 text-[14px] leading-5 text-navy">{rc.body}</p>
                {rc.clues && (
                  <p className="mt-2 rounded-[12px] bg-[#fffdf7] px-2.5 py-1.5 text-[13px] font-semibold leading-5 text-indigo/85 ring-1 ring-indigo/10">
                    {rc.clues}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {step.clueBadge && <ClueBadgeCard badge={step.clueBadge} />}

      <button
        type="button"
        onClick={() => {
          play('page')
          onContinue()
        }}
        className="btn-chunky min-h-[56px] w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
      >
        {step.ctaLabel}
      </button>
    </div>
  )
}

/* ===========================================================================
   2. SINGLE CHOICE BODY
   =========================================================================== */

function SingleChoiceBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'single-choice' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, gradedWrong: boolean) => void
}) {
  const promptId = useId()
  const [picked, setPicked] = useState<string | null>(null)
  const [wrongIds, setWrongIds] = useState<string[]>([])

  useEffect(() => {
    setPicked(null)
    setWrongIds([])
  }, [step.id])

  function choose(optionId: string) {
    if (resolved) return
    const opt = step.options.find((o) => o.id === optionId)
    if (!opt) return

    setPicked(optionId)
    if (optionId === step.correctId) {
      onSolve(step.explanation, false)
      return
    }

    if (step.mode === 'guided') {
      setWrongIds((prev) => (prev.includes(optionId) ? prev : [...prev, optionId]))
      onWrong(opt.feedback ?? `${step.hint} Try another option!`)
    } else {
      onSolve(step.explanation, true)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard id={promptId} prompt={step.prompt} />
      <div role="radiogroup" aria-labelledby={promptId} className="flex flex-col gap-2">
        {step.options.map((opt, idx) => {
          const isCorrect = opt.id === step.correctId
          const showCorrect = resolved && isCorrect
          const showWrong =
            (resolved && picked === opt.id && !isCorrect) ||
            (!resolved && wrongIds.includes(opt.id))
          return (
            <ChoiceButton
              key={opt.id}
              role="radio"
              checked={picked === opt.id}
              letter={LETTERS[idx] ?? '?'}
              text={opt.text}
              state={showCorrect ? 'correct' : showWrong ? 'incorrect' : 'idle'}
              disabled={resolved}
              onClick={() => choose(opt.id)}
            />
          )
        })}
      </div>
    </div>
  )
}

/* ===========================================================================
   3. MULTI-SELECT BODY
   =========================================================================== */

function MultiSelectBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'multi-select' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const promptId = useId()
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    setSelected([])
  }, [step.id])

  function toggle(id: string) {
    if (resolved) return
    play('tap')
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  function submit() {
    if (resolved) return
    if (selected.length !== step.selectCount) {
      onWrong(`Please choose exactly ${step.selectCount} items before checking.`)
      return
    }
    const correctSet = new Set(step.correctIds)
    const exactMatch =
      selected.length === correctSet.size && selected.every((id) => correctSet.has(id))

    if (exactMatch) {
      onSolve(step.explanation, true)
    } else if (step.mode === 'guided') {
      onWrong(step.retryFeedback ?? `${step.hint} Try checking your selections again!`)
    } else {
      onSolve(step.explanation, false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard
        id={promptId}
        prompt={step.prompt}
        helper={
          !resolved && (
            <span className="inline-flex flex-wrap items-center gap-1.5">
              Tap {step.selectCount} answers, then check.
              <span className="rounded-pill bg-indigo-soft px-2.5 py-0.5 text-[12px] font-extrabold text-indigo tabular-nums">
                {selected.length}/{step.selectCount} picked
              </span>
            </span>
          )
        }
      />

      <div role="group" aria-labelledby={promptId} className="flex flex-col gap-2">
        {step.items.map((item, idx) => {
          const isSel = selected.includes(item.id)
          const isRight = step.correctIds.includes(item.id)
          const showCorrect = resolved && isRight
          const showWrong = resolved && isSel && !isRight
          return (
            <ChoiceButton
              key={item.id}
              role="checkbox"
              checked={isSel}
              letter={LETTERS[idx] ?? '?'}
              text={item.text}
              state={showCorrect ? 'correct' : showWrong ? 'incorrect' : isSel ? 'selected' : 'idle'}
              disabled={resolved}
              onClick={() => toggle(item.id)}
            />
          )
        })}
      </div>

      {!resolved && <CheckButton label="Check Answer" onClick={submit} />}
    </div>
  )
}

/* ===========================================================================
   4. SORT GROUPS BODY (2 or 4 buckets, tap-card -> tap-bucket)
   =========================================================================== */

function SortGroupsBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'sort-groups' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [activeCardId, setActiveCardId] = useState<string | null>(step.cards[0]?.id ?? null)

  useEffect(() => {
    setPlaced({})
    setActiveCardId(step.cards[0]?.id ?? null)
  }, [step.id, step.cards])

  const unplacedCards = step.cards.filter((c) => !placed[c.id])
  const allPlaced = unplacedCards.length === 0

  function assignToGroup(groupId: string) {
    if (resolved) return
    const targetId = activeCardId ?? unplacedCards[0]?.id
    if (!targetId) return
    play('tap')
    const next = { ...placed, [targetId]: groupId }
    setPlaced(next)
    const remaining = step.cards.find((c) => !next[c.id])
    setActiveCardId(remaining?.id ?? null)
  }

  function removeCard(cardId: string) {
    if (resolved) return
    play('tap')
    const next = { ...placed }
    delete next[cardId]
    setPlaced(next)
    setActiveCardId(cardId)
  }

  function check() {
    if (!allPlaced) {
      onWrong('Place every card into a box before checking!')
      return
    }
    const allCorrect = step.cards.every((c) => placed[c.id] === c.correctGroupId)
    if (allCorrect) {
      onSolve(step.explanation, true)
    } else {
      onSolve(step.explanation, false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard
        prompt={step.prompt}
        helper={!resolved && !allPlaced ? 'Pick a card, then tap the box it belongs in.' : undefined}
      />

      {/* Active card tray */}
      {!allPlaced && (
        <div className="card-cream rounded-[22px] p-3.5">
          <TrayHeader label="Cards to sort" count={`${unplacedCards.length} left`} />
          <div className="flex flex-col gap-2">
            {unplacedCards.map((card) => (
              <TrayCard
                key={card.id}
                text={card.text}
                active={activeCardId === card.id}
                onClick={() => {
                  play('tap')
                  setActiveCardId(card.id)
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Group Buckets */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {step.groups.map((group) => {
          const groupCards = step.cards.filter((c) => placed[c.id] === group.id)
          return (
            <div key={group.id} className="card-cream flex flex-col gap-2 rounded-[22px] p-3">
              <button
                type="button"
                disabled={resolved || (!activeCardId && allPlaced)}
                onClick={() => assignToGroup(group.id)}
                className="btn-chunky flex min-h-[48px] items-center justify-between gap-2 bg-indigo px-3 py-2.5 text-left text-[15px] text-cream disabled:opacity-80"
              >
                <span>{group.label}</span>
                {!resolved && !allPlaced && (
                  <span className="shrink-0 rounded-pill bg-yellow px-2 py-0.5 text-[11px] font-extrabold text-indigo">
                    + Place here
                  </span>
                )}
              </button>

              {groupCards.length === 0 ? (
                <p className="rounded-[14px] border-2 border-dashed border-navy/15 py-2.5 text-center text-[13px] font-semibold text-navy/55">
                  No cards yet
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {groupCards.map((c) => (
                    <li key={c.id}>
                      <PlacedChip
                        text={c.text}
                        resolved={resolved}
                        ok={c.correctGroupId === group.id}
                        onClick={() => removeCard(c.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {!resolved && <CheckButton label="Check Boxes" onClick={check} />}
    </div>
  )
}

/* ===========================================================================
   5. INVERTED PYRAMID BODY (3 narrowing tiers)
   =========================================================================== */

function PyramidBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'pyramid' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [placed, setPlaced] = useState<Record<string, PyramidTierId>>({})
  const [activeCardId, setActiveCardId] = useState<string | null>(step.cards[0]?.id ?? null)

  useEffect(() => {
    setPlaced({})
    setActiveCardId(step.cards[0]?.id ?? null)
  }, [step.id, step.cards])

  const unplaced = step.cards.filter((c) => !placed[c.id])
  const allPlaced = unplaced.length === 0

  function placeInTier(tierId: PyramidTierId) {
    if (resolved) return
    const targetId = activeCardId ?? unplaced[0]?.id
    if (!targetId) return
    play('tap')
    const next = { ...placed, [targetId]: tierId }
    setPlaced(next)
    const remaining = step.cards.find((c) => !next[c.id])
    setActiveCardId(remaining?.id ?? null)
  }

  function removeCard(cardId: string) {
    if (resolved) return
    play('tap')
    const next = { ...placed }
    delete next[cardId]
    setPlaced(next)
    setActiveCardId(cardId)
  }

  function check() {
    if (!allPlaced) {
      onWrong('Place every card on the inverted pyramid before checking!')
      return
    }
    const allCorrect = step.cards.every((c) => placed[c.id] === c.correctTier)
    onSolve(step.explanation, allCorrect)
  }

  const tierWidths: Record<PyramidTierId, string> = {
    top: 'w-full',
    middle: 'w-[92%]',
    bottom: 'w-[82%]',
  }

  const tierTones: Record<PyramidTierId, { box: string; badge: string }> = {
    top: { box: 'border-yellow bg-yellow-soft', badge: 'bg-yellow text-indigo' },
    middle: { box: 'border-turquoise bg-turquoise-soft', badge: 'bg-turquoise text-on-turquoise' },
    bottom: { box: 'border-violet bg-violet-soft', badge: 'bg-violet text-cream' },
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard
        prompt={step.prompt}
        helper={!resolved && !allPlaced ? 'Pick a card, then tap the tier where it belongs.' : undefined}
      />

      {/* Inverted Pyramid Organizer (wide top -> narrow bottom) */}
      <div className="card-cream flex flex-col items-center gap-2 rounded-[22px] p-3.5">
        <div className="w-full">
          <TrayHeader label="Inverted Pyramid" count="Most → least important" />
        </div>
        {step.tiers.map((tier, tierIdx) => {
          const cardsInTier = step.cards.filter((c) => placed[c.id] === tier.id)
          const tone = tierTones[tier.id]
          return (
            <div
              key={tier.id}
              className={`${tierWidths[tier.id]} rounded-[18px] border-2 p-2.5 transition-all ${tone.box}`}
            >
              <button
                type="button"
                disabled={resolved || (!activeCardId && allPlaced)}
                onClick={() => placeInTier(tier.id)}
                className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] font-display text-[14px] font-extrabold ${tone.badge}`}
                  >
                    {tierIdx + 1}
                  </span>
                  <span className="font-display text-[15px] font-bold text-indigo">{tier.label}</span>
                </span>
                {!resolved && !allPlaced && (
                  <span className="shrink-0 rounded-pill bg-indigo px-2.5 py-0.5 text-[11px] font-extrabold text-cream">
                    + Drop here
                  </span>
                )}
              </button>

              {cardsInTier.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1.5">
                  {cardsInTier.map((card) => (
                    <li key={card.id}>
                      <PlacedChip
                        text={card.text}
                        resolved={resolved}
                        ok={card.correctTier === tier.id}
                        onClick={() => removeCard(card.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {/* Unplaced Card Tray */}
      {!allPlaced && (
        <div className="card-cream rounded-[22px] p-3.5">
          <TrayHeader label="Information Cards" count={`${unplaced.length} left`} />
          <div className="flex flex-col gap-2">
            {unplaced.map((card) => (
              <TrayCard
                key={card.id}
                text={card.text}
                active={activeCardId === card.id}
                onClick={() => {
                  play('tap')
                  setActiveCardId(card.id)
                }}
              />
            ))}
          </div>
        </div>
      )}

      {!resolved && <CheckButton label="Check Pyramid" onClick={check} />}
    </div>
  )
}

/* ===========================================================================
   6. ORDER / RANK BODY (tap cards into numbered slots)
   =========================================================================== */

function OrderRankBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'order-rank' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [order, setOrder] = useState<string[]>([])

  useEffect(() => {
    setOrder([])
  }, [step.id])

  const remaining = step.cards.filter((c) => !order.includes(c.id))
  const complete = order.length === step.correctOrder.length

  function pick(cardId: string) {
    if (resolved) return
    play('tap')
    setOrder((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]))
  }

  function removeAt(idx: number) {
    if (resolved) return
    play('tap')
    setOrder((prev) => prev.filter((_, i) => i !== idx))
  }

  function check() {
    if (!complete) {
      onWrong('Place all cards in order before checking!')
      return
    }
    const ok = step.correctOrder.every((id, i) => order[i] === id)
    onSolve(step.explanation, ok)
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard
        prompt={step.prompt}
        helper={!resolved && !complete ? 'Tap the cards in the right order. Tap a filled spot to undo it.' : undefined}
      />

      {/* Numbered Slots */}
      <div className="card-cream rounded-[22px] p-3.5">
        <TrayHeader label="Your order" count={`${order.length}/${step.correctOrder.length} placed`} />
        <ol className="flex flex-col gap-2">
          {step.correctOrder.map((expectedId, idx) => {
            const placedId = order[idx]
            const card = step.cards.find((c) => c.id === placedId)
            const label = step.slotLabels?.[idx] ?? `Step ${idx + 1}`
            const ok = placedId === expectedId
            return (
              <li key={idx}>
                <button
                  type="button"
                  disabled={resolved || !card}
                  onClick={() => removeAt(idx)}
                  className={`flex min-h-[52px] w-full items-center gap-2.5 rounded-[16px] border-2 px-3 py-2.5 text-left transition-colors ${
                    resolved && card
                      ? ok
                        ? 'border-lime bg-lime-soft text-indigo'
                        : 'border-coral bg-coral-soft text-navy'
                      : card
                        ? 'border-indigo/20 bg-white text-indigo'
                        : 'border-dashed border-navy/20 bg-indigo-soft/40 text-navy/60'
                  }`}
                >
                  <span className="shrink-0 rounded-pill bg-indigo px-2.5 py-0.5 text-[11px] font-extrabold text-cream">
                    {label}
                  </span>
                  <span className="flex-1 text-[14px] font-semibold leading-5">
                    {card ? (
                      <>
                        {card.label ? `${card.label}: ` : ''}
                        {card.text}
                      </>
                    ) : (
                      'Tap a card below to fill this spot'
                    )}
                  </span>
                  {resolved && card && (
                    <span
                      className={`shrink-0 rounded-pill bg-white/80 px-2 py-0.5 text-[10.5px] font-extrabold tracking-wider ${
                        ok ? 'text-indigo' : 'text-navy'
                      }`}
                    >
                      {ok ? '✓ TAMA' : '✕ MALI'}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Remaining cards */}
      {remaining.length > 0 && (
        <div className="flex flex-col gap-2">
          {remaining.map((card) => (
            <button
              key={card.id}
              type="button"
              disabled={resolved}
              onClick={() => pick(card.id)}
              className="option-btn option-idle flex min-h-[56px] w-full flex-col items-start gap-1 rounded-[18px] px-4 py-3 text-indigo"
            >
              {card.label && (
                <span className="rounded-pill bg-indigo-soft px-2 py-0.5 text-[11px] font-extrabold text-indigo">
                  {card.label}
                </span>
              )}
              <span className="text-left text-[15px] font-semibold leading-6">{card.text}</span>
            </button>
          ))}
        </div>
      )}

      {!resolved && <CheckButton label="Check Order" onClick={check} />}
    </div>
  )
}

/* ===========================================================================
   7. MATCH SLOTS BODY (cards layout OR inline paragraph blanks)
   =========================================================================== */

function MatchSlotsBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'match-slots' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [assigned, setAssigned] = useState<Record<string, string>>({})
  const [activeSlotId, setActiveSlotId] = useState<string | null>(step.slots[0]?.id ?? null)

  useEffect(() => {
    setAssigned({})
    setActiveSlotId(step.slots[0]?.id ?? null)
  }, [step.id, step.slots])

  const usedChoiceIds = new Set(Object.values(assigned))
  const allFilled = step.slots.every((s) => Boolean(assigned[s.id]))
  const filledCount = step.slots.filter((s) => Boolean(assigned[s.id])).length

  function pickChoice(choiceId: string) {
    if (resolved) return
    const targetSlot =
      activeSlotId ?? step.slots.find((s) => !assigned[s.id])?.id ?? null
    if (!targetSlot) return
    play('tap')
    const next = { ...assigned, [targetSlot]: choiceId }
    setAssigned(next)
    const nextEmpty = step.slots.find((s) => !next[s.id])
    setActiveSlotId(nextEmpty?.id ?? null)
  }

  function clearSlot(slotId: string) {
    if (resolved) return
    play('tap')
    const next = { ...assigned }
    delete next[slotId]
    setAssigned(next)
    setActiveSlotId(slotId)
  }

  function check() {
    if (!allFilled) {
      onWrong('Fill every blank before checking!')
      return
    }
    const ok = step.slots.every((s) => assigned[s.id] === s.correctChoiceId)
    onSolve(step.explanation, ok)
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard
        prompt={step.prompt}
        helper={!resolved && !allFilled ? 'Tap a blank, then tap the answer that fits it.' : undefined}
      />

      {/* Paragraph preview for paragraph layout */}
      {step.layout === 'paragraph' && step.paragraphTemplate && (
        <div className="card-cream rounded-[22px] p-3.5">
          <TrayHeader label="Fill the blanks" count={`${filledCount}/${step.slots.length} filled`} />
          <div className="rounded-[18px] border border-indigo/10 bg-[#fffdf7] p-4 text-[15.5px] leading-8 text-indigo">
            {step.paragraphTemplate.split(/(\{\{[^}]+\}\})/g).map((part, idx) => {
              const match = part.match(/^\{\{([^}]+)\}\}$/)
              if (!match) return <span key={idx}>{part}</span>
              const slotId = match[1]!
              const slot = step.slots.find((s) => s.id === slotId)
              const choiceId = assigned[slotId]
              const choice = step.choices.find((c) => c.id === choiceId)
              const ok = choiceId && slot && choiceId === slot.correctChoiceId
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={resolved}
                  onClick={() => {
                    if (choiceId) clearSlot(slotId)
                    else setActiveSlotId(slotId)
                  }}
                  className={`mx-1 inline-flex min-h-[32px] items-center rounded-[10px] border-2 px-2.5 py-0.5 text-[14px] font-bold leading-6 transition-colors ${
                    resolved
                      ? ok
                        ? 'border-lime bg-lime-soft text-indigo'
                        : 'border-coral bg-coral-soft text-navy'
                      : activeSlotId === slotId
                        ? 'border-turquoise bg-turquoise-soft text-indigo ring-2 ring-turquoise/30'
                        : choice
                          ? 'border-indigo/25 bg-yellow-soft text-indigo'
                          : 'border-dashed border-navy/30 bg-indigo-soft/60 text-navy/70'
                  }`}
                >
                  {resolved && (ok ? '✓ ' : '✕ ')}
                  {choice ? choice.text : slot?.label ?? slotId}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Card slots for cards layout */}
      {step.layout === 'cards' && (
        <ul className="flex flex-col gap-2">
          {step.slots.map((slot) => {
            const choiceId = assigned[slot.id]
            const choice = step.choices.find((c) => c.id === choiceId)
            const isTarget = activeSlotId === slot.id
            const ok = choiceId === slot.correctChoiceId
            return (
              <li key={slot.id}>
                <button
                  type="button"
                  disabled={resolved}
                  aria-pressed={!resolved ? isTarget : undefined}
                  onClick={() => {
                    if (choiceId) clearSlot(slot.id)
                    else setActiveSlotId(slot.id)
                  }}
                  className={`card-cream flex w-full flex-col gap-1.5 rounded-[20px] border-2 p-3 text-left transition-colors ${
                    resolved
                      ? ok
                        ? 'border-lime'
                        : 'border-coral'
                      : isTarget
                        ? 'border-turquoise ring-2 ring-turquoise/25'
                        : 'border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {slot.iconImage && (
                      <img
                        src={slot.iconImage}
                        alt=""
                        aria-hidden="true"
                        className="h-12 w-12 shrink-0 rounded-[12px] bg-[#fffdf7] object-contain p-1 ring-1 ring-indigo/10"
                        decoding="async"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-pill bg-indigo px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-cream">
                          {slot.label}
                        </span>
                        {resolved ? (
                          <span
                            className={`shrink-0 rounded-pill px-2 py-0.5 text-[10.5px] font-extrabold tracking-wider ${
                              ok ? 'bg-lime text-indigo' : 'bg-coral-soft text-navy'
                            }`}
                          >
                            {ok ? '✓ TAMA' : '✕ MALI'}
                          </span>
                        ) : (
                          isTarget && (
                            <span className="shrink-0 rounded-pill bg-turquoise px-2 py-0.5 text-[10.5px] font-extrabold text-on-turquoise">
                              Filling now
                            </span>
                          )
                        )}
                      </div>
                      {slot.prompt && (
                        <span className="mt-1 block text-[14px] font-semibold leading-5 text-navy">
                          {slot.prompt}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`rounded-[12px] px-3 py-2 text-[14px] font-bold ${
                      choice
                        ? resolved
                          ? ok
                            ? 'bg-lime-soft text-indigo'
                            : 'bg-coral-soft text-navy'
                          : 'bg-white text-indigo shadow-xs ring-1 ring-indigo/10'
                        : 'border-2 border-dashed border-navy/20 text-navy/55'
                    }`}
                  >
                    {choice ? choice.text : 'Tap a choice below to place here'}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* Available choices */}
      {!resolved && (
        <div className="card-cream rounded-[22px] p-3.5">
          <TrayHeader label="Answer Choices" />
          <div className="flex flex-wrap gap-2">
            {step.choices.map((choice) => {
              const used = usedChoiceIds.has(choice.id)
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={used}
                  onClick={() => pickChoice(choice.id)}
                  className={`min-h-[44px] rounded-[14px] border-2 px-3.5 py-2 text-left text-[14px] font-bold transition-all ${
                    used
                      ? 'border-navy/10 bg-indigo-soft/50 text-navy/40 line-through'
                      : 'border-indigo/15 bg-white text-indigo shadow-xs hover:-translate-y-0.5 hover:border-turquoise hover:bg-turquoise-soft active:scale-[0.98]'
                  }`}
                >
                  {choice.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {!resolved && <CheckButton label="Check Answers" onClick={check} />}
    </div>
  )
}

/* ===========================================================================
   8. TWO-STEP VAULT BODY (Step 1: Purpose -> Step 2: Evidence)
   =========================================================================== */

function TwoStepVaultBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'two-step-vault' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [step1Pick, setStep1Pick] = useState<string | null>(null)
  const [step1Unlocked, setStep1Unlocked] = useState(false)
  const [step2Pick, setStep2Pick] = useState<string | null>(null)

  useEffect(() => {
    setStep1Pick(null)
    setStep1Unlocked(false)
    setStep2Pick(null)
  }, [step.id])

  function chooseStep1(id: string) {
    if (step1Unlocked || resolved) return
    setStep1Pick(id)
    if (id === step.step1CorrectId) {
      play('correct')
      setStep1Unlocked(true)
    } else {
      onWrong('Not quite! Re-read the whole text and check why the author wrote it.')
    }
  }

  function chooseStep2(id: string) {
    if (!step1Unlocked || resolved) return
    setStep2Pick(id)
    if (id === step.step2CorrectId) {
      onSolve(step.explanation, true)
    } else {
      onWrong('Not quite! Which detail best proves the main purpose of the whole text?')
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard prompt={step.prompt} />

      {/* Step 1 */}
      <div className="card-cream flex flex-col gap-2.5 rounded-[22px] p-3.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] font-display text-[14px] font-extrabold ${
              step1Unlocked ? 'bg-lime text-indigo' : 'bg-indigo text-cream'
            }`}
          >
            {step1Unlocked ? '✓' : '1'}
          </span>
          <p className="text-[14.5px] font-extrabold leading-5 text-indigo">{step.step1Prompt}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {step.step1Options.map((opt) => {
            const ok = step1Unlocked && opt.id === step.step1CorrectId
            const bad = !step1Unlocked && step1Pick === opt.id && opt.id !== step.step1CorrectId
            return (
              <button
                key={opt.id}
                type="button"
                disabled={step1Unlocked || resolved}
                onClick={() => chooseStep1(opt.id)}
                className={`option-btn min-h-[56px] rounded-[16px] px-3 py-3 text-center text-[15px] font-bold text-indigo ${
                  ok
                    ? 'option-correct animate-correct-pop'
                    : bad
                      ? 'option-incorrect animate-shake'
                      : 'option-idle'
                }`}
              >
                {ok ? '✓ ' : bad ? '✕ ' : ''}
                {opt.text}
              </button>
            )
          })}
        </div>
      </div>

      {/* Step 2 (unlocks once Step 1 is right) */}
      {step1Unlocked ? (
        <div className="card-cream animate-slide-up flex flex-col gap-2.5 rounded-[22px] p-3.5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] font-display text-[14px] font-extrabold ${
                resolved ? 'bg-lime text-indigo' : 'bg-indigo text-cream'
              }`}
            >
              {resolved ? '✓' : '2'}
            </span>
            <p className="text-[14.5px] font-extrabold leading-5 text-indigo">{step.step2Prompt}</p>
          </div>
          <div className="flex flex-col gap-2">
            {step.step2Options.map((opt, idx) => {
              const ok = resolved && opt.id === step.step2CorrectId
              const bad = !resolved && step2Pick === opt.id && opt.id !== step.step2CorrectId
              return (
                <ChoiceButton
                  key={opt.id}
                  letter={LETTERS[idx] ?? '?'}
                  text={opt.text}
                  state={ok ? 'correct' : bad ? 'incorrect' : 'idle'}
                  disabled={resolved}
                  onClick={() => chooseStep2(opt.id)}
                />
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-[22px] border-2 border-dashed border-cream/70 bg-indigo-soft px-3.5 py-3 text-[13.5px] font-bold text-navy/70">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-navy/15 font-display text-[14px] font-extrabold text-navy/60"
          >
            2
          </span>
          Solve Step 1 to unlock the evidence question.
        </div>
      )}
    </div>
  )
}

/* ===========================================================================
   9. SENTENCE BUILDER BODY (Choose one phrase per part to form a statement)
   =========================================================================== */

function SentenceBuilderBody({
  step,
  resolved,
  onWrong,
  onSolve,
}: {
  step: Extract<SessionStep, { kind: 'sentence-builder' }>
  resolved: boolean
  onWrong: (msg: string) => void
  onSolve: (msg: string, isCorrect: boolean) => void
}) {
  const [picked, setPicked] = useState<Record<string, string>>({})

  useEffect(() => {
    setPicked({})
  }, [step.id])

  const allPicked = step.parts.every((p) => Boolean(picked[p.id]))

  function selectPart(partId: string, optionId: string) {
    if (resolved) return
    play('tap')
    setPicked((prev) => ({ ...prev, [partId]: optionId }))
  }

  function check() {
    if (!allPicked) {
      onWrong('Pick one phrase for every part before checking your sentence!')
      return
    }
    const ok = step.parts.every((p) => picked[p.id] === p.correctId)
    onSolve(step.explanation, ok)
  }

  return (
    <div className="flex flex-col gap-3">
      <PromptCard prompt={step.prompt} />

      {/* Live Assembled Preview */}
      <div className="card-cream rounded-[22px] p-3.5 text-indigo">
        <TrayHeader label={step.previewLabel ?? 'Your Sentence'} />
        <p className="rounded-[18px] border border-indigo/10 bg-[#fffdf7] p-4 text-[16px] font-bold leading-8">
          {step.parts.map((part, i) => {
            const optId = picked[part.id]
            const opt = part.options.find((o) => o.id === optId)
            const ok = optId === part.correctId
            return (
              <span key={part.id}>
                {i > 0 && ' '}
                <span
                  className={`inline-block rounded-[10px] px-2 py-0.5 ${
                    resolved
                      ? ok
                        ? 'bg-lime-soft text-indigo ring-2 ring-lime'
                        : 'bg-coral-soft text-navy ring-2 ring-coral'
                      : opt
                        ? 'bg-turquoise-soft text-indigo ring-2 ring-turquoise'
                        : 'border-2 border-dashed border-navy/25 bg-white text-navy/50'
                  }`}
                >
                  {opt ? opt.text : '________'}
                </span>
              </span>
            )
          })}
        </p>
      </div>

      {/* Phrase Parts */}
      <div className="flex flex-col gap-3">
        {step.parts.map((part, partIdx) => {
          const pickedId = picked[part.id]
          return (
            <div key={part.id} className="card-cream flex flex-col gap-2.5 rounded-[22px] p-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] font-display text-[14px] font-extrabold ${
                    pickedId ? 'bg-turquoise text-on-turquoise' : 'bg-indigo text-cream'
                  }`}
                >
                  {partIdx + 1}
                </span>
                <p className="text-[14.5px] font-extrabold leading-5 text-indigo">{part.label}</p>
              </div>
              <div className="flex flex-col gap-2">
                {part.options.map((opt, idx) => {
                  const isSel = pickedId === opt.id
                  const isRight = opt.id === part.correctId
                  const showCorrect = resolved && isRight
                  const showWrong = resolved && isSel && !isRight
                  return (
                    <ChoiceButton
                      key={opt.id}
                      pressed={isSel}
                      letter={LETTERS[idx] ?? '?'}
                      text={opt.text}
                      state={showCorrect ? 'correct' : showWrong ? 'incorrect' : isSel ? 'selected' : 'idle'}
                      disabled={resolved}
                      onClick={() => selectPart(part.id, opt.id)}
                    />
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {!resolved && <CheckButton label="Check My Generalization" onClick={check} />}
    </div>
  )
}
