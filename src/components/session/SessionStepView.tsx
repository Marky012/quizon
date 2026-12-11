import { useEffect, useState } from 'react'
import { CheckGlyph, CrossGlyph } from '@/components/LessonParts'
import type { NewspaperPart, PyramidTierId, SessionStep } from '@/content/sessions/types'
import { play } from '@/lib/audio'
import { CardoGuide } from './CardoGuide'
import { ClueBadgeCard } from './ClueBadgeCard'

/* ===========================================================================
   SESSION STEP VIEW - renders all 8 interactive mission step types.
   ---------------------------------------------------------------------------
   Touch-first tap-to-place interactions (no fragile touch drag-and-drop),
   48px+ touch targets, 320px-safe wrapping, and three-channel feedback
   (color + icon + TAMA/MALI text).
   =========================================================================== */

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const

export interface StepOutcome {
  correctFirstTry: boolean
}

export function SessionStepView({
  step,
  collectedNewspaperParts = [],
  collectedPurposeTags = [],
  revealedHint,
  onStepResult,
  onAdvance,
  isLastStep,
}: {
  step: SessionStep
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

  return (
    <div className="flex flex-col gap-4">
      {/* Step Header */}
      {step.title && (
        <h2 className="font-display text-[21px] font-bold leading-7 text-indigo">
          {step.title}
        </h2>
      )}

      {/* Scene banner if present on briefing */}
      {step.kind === 'briefing' && step.sceneImage && (
        <div className="overflow-hidden rounded-[22px] bg-cream shadow-[0_14px_26px_-18px_rgb(26_35_126/0.55)] ring-1 ring-navy/10">
          <img
            src={step.sceneImage}
            alt=""
            aria-hidden="true"
            className="h-44 w-full object-cover sm:h-52"
            decoding="async"
          />
        </div>
      )}

      {/* Optional Cardo Prompt */}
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

      {/* Optional Purpose Detective Board status pills (Level 3 Discussion) */}
      {collectedPurposeTags.length > 0 && (
        <div className="card-cream p-3">
          <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-navy/70">
            Purpose Detective Board
          </p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(['TO ENTERTAIN', 'TO INFORM', 'TO EXPLAIN', 'TO DESCRIBE'] as const).map((tag) => {
              const lit = collectedPurposeTags.includes(tag)
              return (
                <span
                  key={tag}
                  className={`rounded-[12px] px-2 py-1.5 text-center text-[12px] font-extrabold transition-colors ${
                    lit
                      ? 'bg-lime-soft text-indigo ring-2 ring-lime'
                      : 'bg-indigo-soft/50 text-navy/50'
                  }`}
                >
                  {lit ? '✓ ' : ''}
                  {tag}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Optional Progressive Newspaper Preview (Level 2 Discussion) */}
      {collectedNewspaperParts.length > 0 && (
        <div className="card-cream border-2 border-indigo/15 p-3.5">
          <div className="mb-2 flex items-center justify-between border-b border-navy/15 pb-1.5">
            <span className="font-display text-[15px] font-bold text-indigo">
              DAILY NEWS · Junior Reporter
            </span>
            <span className="rounded-pill bg-turquoise-soft px-2 py-0.5 text-[11px] font-extrabold text-indigo">
              {collectedNewspaperParts.length} of 4 parts
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {collectedNewspaperParts.map((part) => (
              <li key={part.id} className="rounded-[12px] bg-yellow-soft/60 px-3 py-2">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-navy/75">
                  {part.label}
                </span>
                <span className="block text-[14px] font-semibold leading-5 text-indigo">
                  {part.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Optional Clue Illustration or Gallery */}
      {step.clueImage && (
        <figure className="mx-auto flex w-full max-w-[240px] flex-col items-center overflow-hidden rounded-[20px] border-2 border-indigo/15 bg-cream p-2 shadow-[0_12px_22px_-16px_rgb(26_35_126/0.5)]">
          <img
            src={step.clueImage}
            alt={step.clueImageAlt ?? ''}
            aria-hidden={step.clueImageAlt ? undefined : true}
            className="max-h-44 w-full rounded-[14px] object-contain"
            decoding="async"
          />
        </figure>
      )}

      {step.clueGallery && step.clueGallery.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {step.clueGallery.map((entry) => (
            <div
              key={entry.label}
              className="card-cream flex flex-col items-center gap-1.5 rounded-[18px] p-2.5 text-center"
            >
              <img
                src={entry.image}
                alt=""
                aria-hidden="true"
                className="h-16 w-16 object-contain sm:h-20 sm:w-20"
                decoding="async"
              />
              <span className="text-[11px] font-extrabold leading-3.5 text-indigo sm:text-[12px]">
                {entry.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Optional Reading Passage */}
      {step.passage && (
        <section className="card-cream p-4">
          {step.passageTitle && (
            <p className="mb-1.5 text-[12px] font-extrabold uppercase tracking-wider text-navy/70">
              {step.passageTitle}
            </p>
          )}
          <div className="whitespace-pre-line text-[16px] leading-[26px] text-indigo">
            {step.passage}
          </div>
        </section>
      )}

      {/* Pup Hint Banner when unlocked for this step */}
      {revealedHint && (
        <div
          role="note"
          className="animate-slide-up rounded-[18px] border-2 border-turquoise bg-turquoise-soft px-3.5 py-2.5 text-[14px] font-semibold leading-5 text-indigo"
        >
          <span className="mr-1.5 font-extrabold uppercase tracking-wide text-navy">
            Pup Hint:
          </span>
          {revealedHint}
        </div>
      )}

      {/* Interactive Mechanic Body */}
      {step.kind === 'briefing' && (
        <BriefingBody step={step} onContinue={onAdvance} />
      )}

      {step.kind === 'single-choice' && (
        <SingleChoiceBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, gradedWrong) => {
            if (gradedWrong) {
              play('incorrect')
              setHadWrongAttempt(true)
              setFeedback({ correct: false, text: msg })
              markComplete(false)
            } else {
              play('correct')
              setFeedback({ correct: true, text: msg })
              markComplete(true)
            }
          }}
        />
      )}

      {step.kind === 'multi-select' && (
        <MultiSelectBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'sort-groups' && (
        <SortGroupsBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'pyramid' && (
        <PyramidBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'order-rank' && (
        <OrderRankBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'match-slots' && (
        <MatchSlotsBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'two-step-vault' && (
        <TwoStepVaultBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {step.kind === 'sentence-builder' && (
        <SentenceBuilderBody
          step={step}
          resolved={resolved}
          onWrong={(msg) => {
            play('incorrect')
            setHadWrongAttempt(true)
            setFeedback({ correct: false, text: msg })
          }}
          onSolve={(msg, isCorrect) => {
            play(isCorrect ? 'correct' : 'incorrect')
            if (!isCorrect) setHadWrongAttempt(true)
            setFeedback({ correct: isCorrect, text: msg })
            markComplete(isCorrect)
          }}
        />
      )}

      {/* Three-Channel Feedback Panel */}
      {feedback && (
        <div
          role={feedback.correct ? 'status' : 'alert'}
          className={`animate-feedback-spring flex items-start gap-3 rounded-[20px] border-2 p-3.5 text-indigo ${
            feedback.correct
              ? 'border-lime bg-lime-soft'
              : 'border-coral bg-coral-soft'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-cream ${
              feedback.correct ? 'bg-indigo' : 'bg-navy'
            }`}
          >
            {feedback.correct ? (
              <CheckGlyph className="h-5 w-5" />
            ) : (
              <CrossGlyph className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-extrabold uppercase tracking-wider">
              {feedback.correct ? 'TAMA' : 'MALI'}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold leading-6">{feedback.text}</p>
          </div>
        </div>
      )}

      {/* Clue Discovered Card after resolving */}
      {resolved && 'clueBadge' in step && step.clueBadge && (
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
          className="btn-chunky w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
        >
          {isLastStep ? 'Finish Mission' : 'Continue'}
        </button>
      )}
    </div>
  )
}

/* ===========================================================================
   1. BRIEFING BODY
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
      <p className="card-cream p-4 text-[16px] font-semibold leading-6 text-indigo">
        {step.body}
      </p>

      {step.reviewCards && step.reviewCards.length > 0 && (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {step.reviewCards.map((rc) => (
            <li
              key={rc.title}
              className="card-cream border-2 border-indigo/10 bg-yellow-soft/60 p-3.5 text-indigo"
            >
              <p className="font-display text-[17px] font-bold">{rc.title}</p>
              <p className="mt-1 text-[14px] leading-5 text-navy">{rc.body}</p>
              {rc.clues && (
                <p className="mt-1.5 text-[13px] font-semibold leading-4 text-indigo/85">
                  {rc.clues}
                </p>
              )}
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
        className="btn-chunky w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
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
    <div className="flex flex-col gap-2.5">
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>
      <div role="radiogroup" aria-label={step.prompt} className="flex flex-col gap-2.5">
        {step.options.map((opt, idx) => {
          const isCorrect = opt.id === step.correctId
          const showCorrect = resolved && isCorrect
          const showWrong =
            (resolved && picked === opt.id && !isCorrect) ||
            (!resolved && wrongIds.includes(opt.id))
          const stateClass = showCorrect
            ? 'option-correct animate-correct-pop'
            : showWrong
              ? 'option-incorrect animate-shake'
              : 'option-idle'
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={picked === opt.id}
              disabled={resolved}
              onClick={() => choose(opt.id)}
              className={`option-btn ${stateClass} flex w-full items-center gap-3 px-4 py-3 text-indigo`}
            >
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-[15px] font-extrabold ${
                  showCorrect
                    ? 'bg-indigo text-cream'
                    : showWrong
                      ? 'bg-navy text-cream'
                      : 'bg-indigo-soft text-indigo'
                }`}
              >
                {showCorrect ? '✓' : showWrong ? '✕' : LETTERS[idx]}
              </span>
              <span className="flex-1 text-left leading-6">{opt.text}</span>
              {(showCorrect || showWrong) && (
                <span className="shrink-0 text-[12px] font-extrabold tracking-wide">
                  {showCorrect ? 'TAMA' : 'MALI'}
                </span>
              )}
            </button>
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
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>
        <span className="shrink-0 rounded-pill bg-indigo-soft px-2.5 py-0.5 text-[12px] font-extrabold text-indigo tabular-nums">
          {selected.length}/{step.selectCount}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {step.items.map((item, idx) => {
          const isSel = selected.includes(item.id)
          const isRight = step.correctIds.includes(item.id)
          const showCorrect = resolved && isRight
          const showWrong = resolved && isSel && !isRight
          const stateClass = showCorrect
            ? 'option-correct'
            : showWrong
              ? 'option-incorrect'
              : isSel
                ? 'bg-turquoise-soft ring-2 ring-turquoise'
                : 'option-idle'
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isSel}
              disabled={resolved}
              onClick={() => toggle(item.id)}
              className={`option-btn ${stateClass} flex w-full items-center gap-3 px-4 py-3 text-indigo`}
            >
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-extrabold ${
                  showCorrect
                    ? 'bg-indigo text-cream'
                    : showWrong
                      ? 'bg-navy text-cream'
                      : isSel
                        ? 'bg-turquoise text-on-turquoise'
                        : 'bg-indigo-soft text-indigo'
                }`}
              >
                {showCorrect ? '✓' : showWrong ? '✕' : isSel ? '✓' : LETTERS[idx]}
              </span>
              <span className="flex-1 text-left text-[15px] leading-5">{item.text}</span>
            </button>
          )
        })}
      </div>

      {!resolved && (
        <button
          type="button"
          onClick={submit}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check Answer
        </button>
      )}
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
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Active card tray */}
      {!allPlaced && (
        <div className="card-cream p-3">
          <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wider text-navy/75">
            1. Pick a card, then tap its box below ({unplacedCards.length} left)
          </p>
          <div className="flex flex-col gap-2">
            {unplacedCards.map((card) => {
              const selected = activeCardId === card.id
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    play('tap')
                    setActiveCardId(card.id)
                  }}
                  className={`rounded-[16px] border-2 px-3 py-2.5 text-left text-[14px] font-semibold leading-5 text-indigo transition-colors ${
                    selected
                      ? 'border-turquoise bg-turquoise-soft shadow-sm'
                      : 'border-navy/15 bg-white hover:border-turquoise/60'
                  }`}
                >
                  {card.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Group Buckets */}
      <div
        className={`grid gap-2.5 ${
          step.groups.length === 4 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {step.groups.map((group) => {
          const groupCards = step.cards.filter((c) => placed[c.id] === group.id)
          return (
            <div
              key={group.id}
              className="flex flex-col gap-2 rounded-[20px] border-2 border-indigo/20 bg-cream p-3"
            >
              <button
                type="button"
                disabled={resolved || (!activeCardId && allPlaced)}
                onClick={() => assignToGroup(group.id)}
                className="btn-chunky flex items-center justify-between gap-2 bg-indigo px-3 py-2.5 text-left text-[15px] text-cream disabled:opacity-75"
              >
                <span>{group.label}</span>
                {!resolved && !allPlaced && (
                  <span className="rounded-pill bg-yellow px-2 py-0.5 text-[11px] font-extrabold text-indigo">
                    + Place here
                  </span>
                )}
              </button>

              {groupCards.length === 0 ? (
                <p className="py-2 text-center text-[13px] text-navy/55">No cards placed yet</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {groupCards.map((c) => {
                    const ok = c.correctGroupId === group.id
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          disabled={resolved}
                          onClick={() => removeCard(c.id)}
                          className={`w-full rounded-[12px] border px-2.5 py-2 text-left text-[13px] font-semibold leading-4 ${
                            resolved
                              ? ok
                                ? 'border-lime bg-lime-soft text-indigo'
                                : 'border-coral bg-coral-soft text-navy'
                              : 'border-navy/15 bg-white text-indigo hover:bg-yellow-soft/60'
                          }`}
                        >
                          {resolved ? (ok ? '✓ ' : '✕ ') : ''}
                          {c.text}
                          {!resolved && (
                            <span className="ml-1.5 text-[11px] font-bold text-navy/55">
                              (tap to move)
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {!resolved && (
        <button
          type="button"
          onClick={check}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check Boxes
        </button>
      )}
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
    middle: 'w-[91%]',
    bottom: 'w-[80%]',
  }

  const tierTones: Record<PyramidTierId, string> = {
    top: 'border-yellow bg-yellow-soft/75',
    middle: 'border-turquoise bg-turquoise-soft/70',
    bottom: 'border-violet bg-violet-soft/75',
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Inverted Pyramid Organizer (wide top -> narrow bottom) */}
      <div className="card-cream flex flex-col items-center gap-2.5 p-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-navy/70">
          Inverted Pyramid Organizer
        </p>
        {step.tiers.map((tier) => {
          const cardsInTier = step.cards.filter((c) => placed[c.id] === tier.id)
          return (
            <div
              key={tier.id}
              className={`${tierWidths[tier.id]} rounded-[18px] border-2 p-2.5 transition-all ${tierTones[tier.id]}`}
            >
              <button
                type="button"
                disabled={resolved || (!activeCardId && allPlaced)}
                onClick={() => placeInTier(tier.id)}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <span className="font-display text-[15px] font-bold text-indigo">
                  {tier.label}
                </span>
                {!resolved && !allPlaced && (
                  <span className="rounded-pill bg-indigo px-2.5 py-0.5 text-[11px] font-extrabold text-cream">
                    Tap to drop
                  </span>
                )}
              </button>

              {cardsInTier.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1.5">
                  {cardsInTier.map((card) => {
                    const ok = card.correctTier === tier.id
                    return (
                      <li key={card.id}>
                        <button
                          type="button"
                          disabled={resolved}
                          onClick={() => removeCard(card.id)}
                          className={`w-full rounded-[12px] border px-2.5 py-2 text-left text-[13px] font-semibold leading-4 ${
                            resolved
                              ? ok
                                ? 'border-lime bg-lime-soft text-indigo'
                                : 'border-coral bg-coral-soft text-navy'
                              : 'border-navy/15 bg-cream text-indigo hover:bg-white'
                          }`}
                        >
                          {resolved ? (ok ? '✓ ' : '✕ ') : ''}
                          {card.text}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {/* Unplaced Card Tray */}
      {!allPlaced && (
        <div className="card-cream p-3">
          <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wider text-navy/75">
            Information Cards ({unplaced.length} left)
          </p>
          <div className="flex flex-col gap-2">
            {unplaced.map((card) => {
              const active = activeCardId === card.id
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    play('tap')
                    setActiveCardId(card.id)
                  }}
                  className={`rounded-[16px] border-2 px-3 py-2.5 text-left text-[14px] font-semibold leading-5 text-indigo ${
                    active
                      ? 'border-turquoise bg-turquoise-soft'
                      : 'border-navy/15 bg-white hover:border-turquoise/60'
                  }`}
                >
                  {card.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {!resolved && (
        <button
          type="button"
          onClick={check}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check Pyramid
        </button>
      )}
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
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Numbered Slots */}
      <ol className="card-cream flex flex-col gap-2 p-3">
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
                className={`flex w-full items-start gap-2.5 rounded-[16px] border-2 px-3 py-2.5 text-left ${
                  resolved && card
                    ? ok
                      ? 'border-lime bg-lime-soft text-indigo'
                      : 'border-coral bg-coral-soft text-navy'
                    : card
                      ? 'border-indigo/25 bg-white text-indigo'
                      : 'border-dashed border-navy/25 bg-indigo-soft/25 text-navy/60'
                }`}
              >
                <span className="shrink-0 rounded-pill bg-indigo px-2 py-0.5 text-[11px] font-extrabold text-cream">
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
              </button>
            </li>
          )
        })}
      </ol>

      {/* Remaining cards */}
      {remaining.length > 0 && (
        <div className="flex flex-col gap-2">
          {remaining.map((card) => (
            <button
              key={card.id}
              type="button"
              disabled={resolved}
              onClick={() => pick(card.id)}
              className="option-btn option-idle flex w-full flex-col items-start gap-1 px-4 py-3 text-indigo"
            >
              {card.label && (
                <span className="rounded-pill bg-indigo-soft px-2 py-0.5 text-[11px] font-extrabold text-indigo">
                  {card.label}
                </span>
              )}
              <span className="text-[15px] leading-5">{card.text}</span>
            </button>
          ))}
        </div>
      )}

      {!resolved && (
        <button
          type="button"
          onClick={check}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check Order
        </button>
      )}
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
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Paragraph preview for paragraph layout */}
      {step.layout === 'paragraph' && step.paragraphTemplate && (
        <div className="card-cream p-4 text-[15px] leading-7 text-indigo">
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
                className={`mx-1 inline-flex rounded-[10px] border-2 px-2.5 py-0.5 text-[14px] font-bold transition-colors ${
                  resolved
                    ? ok
                      ? 'border-lime bg-lime-soft text-indigo'
                      : 'border-coral bg-coral-soft text-navy'
                    : activeSlotId === slotId
                      ? 'border-turquoise bg-turquoise-soft text-indigo'
                      : choice
                        ? 'border-indigo/30 bg-yellow-soft text-indigo'
                        : 'border-dashed border-navy/35 bg-indigo-soft/35 text-navy/70'
                }`}
              >
                {choice ? choice.text : slot?.label ?? slotId}
              </button>
            )
          })}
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
                  onClick={() => {
                    if (choiceId) clearSlot(slot.id)
                    else setActiveSlotId(slot.id)
                  }}
                  className={`flex w-full flex-col gap-1 rounded-[18px] border-2 p-3 text-left transition-colors ${
                    resolved
                      ? ok
                        ? 'border-lime bg-lime-soft text-indigo'
                        : 'border-coral bg-coral-soft text-navy'
                      : isTarget
                        ? 'border-turquoise bg-turquoise-soft/60 text-indigo'
                        : 'border-navy/15 bg-cream text-indigo'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {slot.iconImage && (
                      <img
                        src={slot.iconImage}
                        alt=""
                        aria-hidden="true"
                        className="h-12 w-12 shrink-0 rounded-[12px] bg-white/80 p-1 object-contain"
                        decoding="async"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-pill bg-indigo px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-cream">
                          {slot.label}
                        </span>
                        {!resolved && isTarget && (
                          <span className="text-[11px] font-extrabold text-navy/70">
                            Active slot
                          </span>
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
                    className={`mt-1 rounded-[12px] px-2.5 py-1.5 text-[14px] font-bold ${
                      choice
                        ? 'bg-white text-indigo shadow-xs'
                        : 'border border-dashed border-navy/25 text-navy/55'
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
        <div className="card-cream p-3">
          <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wider text-navy/75">
            Answer Choices
          </p>
          <div className="flex flex-wrap gap-2">
            {step.choices.map((choice) => {
              const used = usedChoiceIds.has(choice.id)
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={used}
                  onClick={() => pickChoice(choice.id)}
                  className={`rounded-[14px] border-2 px-3 py-2 text-left text-[14px] font-bold transition-all ${
                    used
                      ? 'border-navy/10 bg-indigo-soft/30 text-navy/40 line-through'
                      : 'border-indigo/20 bg-white text-indigo hover:border-turquoise hover:bg-turquoise-soft'
                  }`}
                >
                  {choice.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {!resolved && (
        <button
          type="button"
          onClick={check}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check Answers
        </button>
      )}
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
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Step 1 */}
      <div className="card-cream flex flex-col gap-2 p-3.5">
        <p className="text-[14px] font-extrabold text-indigo">{step.step1Prompt}</p>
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
                className={`rounded-[16px] border-2 px-3 py-3 text-center text-[15px] font-bold transition-colors ${
                  ok
                    ? 'border-lime bg-lime-soft text-indigo'
                    : bad
                      ? 'border-coral bg-coral-soft text-navy'
                      : 'border-indigo/15 bg-white text-indigo hover:border-turquoise hover:bg-turquoise-soft'
                }`}
              >
                {ok ? '✓ ' : ''}
                {opt.text}
              </button>
            )
          })}
        </div>
      </div>

      {/* Step 2 (unlocks once Step 1 is right) */}
      {step1Unlocked && (
        <div className="card-cream animate-slide-up flex flex-col gap-2 p-3.5">
          <p className="text-[14px] font-extrabold text-indigo">{step.step2Prompt}</p>
          <div className="flex flex-col gap-2">
            {step.step2Options.map((opt, idx) => {
              const ok = resolved && opt.id === step.step2CorrectId
              const bad = !resolved && step2Pick === opt.id && opt.id !== step.step2CorrectId
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={resolved}
                  onClick={() => chooseStep2(opt.id)}
                  className={`option-btn ${
                    ok
                      ? 'option-correct'
                      : bad
                        ? 'option-incorrect'
                        : 'option-idle'
                  } flex w-full items-center gap-3 px-4 py-3 text-indigo`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-indigo-soft text-[14px] font-extrabold text-indigo">
                    {ok ? '✓' : bad ? '✕' : LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-left text-[15px] leading-5">{opt.text}</span>
                </button>
              )
            })}
          </div>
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
    <div className="flex flex-col gap-3.5">
      <p className="font-display text-[18px] font-bold leading-6 text-indigo">{step.prompt}</p>

      {/* Live Assembled Preview */}
      <div className="card-cream border-2 border-indigo/20 bg-yellow-soft/65 p-4 text-indigo">
        <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-navy/75">
          {step.previewLabel ?? 'Your Sentence'}
        </p>
        <p className="text-[16px] font-bold leading-7">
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
                        ? 'bg-lime-soft text-indigo ring-1 ring-lime'
                        : 'bg-coral-soft text-navy ring-1 ring-coral'
                      : opt
                        ? 'bg-turquoise-soft text-indigo ring-1 ring-turquoise'
                        : 'border border-dashed border-navy/35 bg-white/80 text-navy/55'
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
        {step.parts.map((part) => {
          const pickedId = picked[part.id]
          return (
            <div key={part.id} className="card-cream flex flex-col gap-2 p-3.5">
              <p className="text-[14px] font-extrabold text-indigo">{part.label}</p>
              <div className="flex flex-col gap-2">
                {part.options.map((opt, idx) => {
                  const isSel = pickedId === opt.id
                  const isRight = opt.id === part.correctId
                  const showCorrect = resolved && isRight
                  const showWrong = resolved && isSel && !isRight
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={resolved}
                      aria-pressed={isSel}
                      onClick={() => selectPart(part.id, opt.id)}
                      className={`option-btn ${
                        showCorrect
                          ? 'option-correct'
                          : showWrong
                            ? 'option-incorrect'
                            : isSel
                              ? 'bg-turquoise-soft ring-2 ring-turquoise'
                              : 'option-idle'
                      } flex w-full items-center gap-3 px-4 py-3 text-indigo`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-extrabold ${
                          showCorrect
                            ? 'bg-indigo text-cream'
                            : showWrong
                              ? 'bg-navy text-cream'
                              : isSel
                                ? 'bg-turquoise text-on-turquoise'
                                : 'bg-indigo-soft text-indigo'
                        }`}
                      >
                        {showCorrect ? '✓' : showWrong ? '✕' : LETTERS[idx]}
                      </span>
                      <span className="flex-1 text-left text-[15px] leading-5">{opt.text}</span>
                      {(showCorrect || showWrong) && (
                        <span className="shrink-0 text-[12px] font-extrabold tracking-wide">
                          {showCorrect ? 'TAMA' : 'MALI'}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {!resolved && (
        <button
          type="button"
          onClick={check}
          className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
        >
          Check My Generalization
        </button>
      )}
    </div>
  )
}
