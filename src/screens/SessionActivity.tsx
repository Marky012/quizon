import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CoinIcon } from '@/components/CoinPill'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { CheckGlyph, PawGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { SessionActivityFallback } from '@/components/RouteFallback'
import { ProgressBar, ScreenFrame } from '@/components/ScreenFrame'
import { StateFeedback } from '@/components/StateFeedback'
import { SessionHintSheet } from '@/components/session/SessionHintSheet'
import { SessionStepView } from '@/components/session/SessionStepView'
import { PUP_BY_ID } from '@/content/manifest'
import { getSessionSummary, loadSessionLevel, SESSION_SUMMARIES } from '@/content/sessions'
import {
  SessionStageIdSchema,
  type NewspaperPart,
  type SessionLevelData,
  type SessionStageId,
} from '@/content/sessions/types'
import { useAppBack } from '@/lib/appBack'
import { play } from '@/lib/audio'
import {
  isStageUnlocked,
  SESSION_HINTS_PER_ACTIVITY,
} from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   SESSION ACTIVITY - runs Discussion, Easy, Medium, or Hard for a level.
   ---------------------------------------------------------------------------
   Loads the level dynamically via loadSessionLevel(levelId), tracks independent
   answers vs. pup-hint-assisted answers, allows up to 3 pup hints per
   activity, awards coins + level pup on completion, and guides cleanly to the
   next stage or back to the Community Map.
   =========================================================================== */

const NEXT_STAGE: Record<SessionStageId, SessionStageId | null> = {
  discussion: 'easy',
  easy: 'medium',
  medium: 'hard',
  hard: null,
}

const PREREQ_STAGE: Record<SessionStageId, { id: SessionStageId; label: string } | null> = {
  discussion: null,
  easy: { id: 'discussion', label: 'Discussion' },
  medium: { id: 'easy', label: 'Easy Level' },
  hard: { id: 'medium', label: 'Medium Level' },
}

export function SessionActivity() {
  const { levelId = '', stage = '' } = useParams()
  const navigate = useNavigate()
  const numId = Number(levelId)
  const parsedStage = SessionStageIdSchema.safeParse(stage)
  const stageId: SessionStageId | null = parsedStage.success ? parsedStage.data : null
  const summary = Number.isInteger(numId) ? getSessionSummary(numId) : null
  const back = useAppBack(summary ? `/level/${summary.id}` : '/map')

  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const completeSessionStage = useGameStore((s) => s.completeSessionStage)
  const recordSessionHintUse = useGameStore((s) => s.recordSessionHintUse)
  const saveSessionRun = useGameStore((s) => s.saveSessionRun)
  const clearSessionRun = useGameStore((s) => s.clearSessionRun)

  const [levelData, setLevelData] = useState<SessionLevelData | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Activity run state
  const [stepIndex, setStepIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [answeredCount, setAnsweredCount] = useState(0)
  const [independentCorrect, setIndependentCorrect] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [hintRevealedSteps, setHintRevealedSteps] = useState<Record<string, boolean>>({})
  const [hintOpen, setHintOpen] = useState(false)
  const [newspaperParts, setNewspaperParts] = useState<NewspaperPart[]>([])
  const [purposeTags, setPurposeTags] = useState<string[]>([])
  const [resumedBanner, setResumedBanner] = useState<number | null>(null)
  const restoredForKey = useRef<string | null>(null)
  const [completionResult, setCompletionResult] = useState<{
    coinsEarned: number
    levelCompletedNow: boolean
    earnedPupSkillId: string | null
  } | null>(null)

  useEffect(() => {
    restoredForKey.current = null
    setLevelData(null)
    setLoadError(false)
    setStepIndex(0)
    setCorrectCount(0)
    setAnsweredCount(0)
    setIndependentCorrect(0)
    setHintsUsed(0)
    setHintRevealedSteps({})
    setNewspaperParts([])
    setPurposeTags([])
    setResumedBanner(null)
    setCompletionResult(null)

    if (!summary || !summary.playable || !stageId) return
    let active = true
    const runKey = `${summary.id}:${stageId}`

    loadSessionLevel(summary.id)
      .then((data) => {
        if (!active) return
        if (!data) {
          setLoadError(true)
          return
        }
        const saved = useGameStore.getState().activeSessionRuns[runKey]
        const stageSteps = data.stages[stageId].steps
        if (saved && saved.stepIndex > 0 && saved.stepIndex < stageSteps.length) {
          setStepIndex(saved.stepIndex)
          setCorrectCount(saved.correctCount)
          setAnsweredCount(saved.answeredCount)
          setIndependentCorrect(saved.independentCorrect)
          setHintsUsed(saved.hintsUsed)
          setHintRevealedSteps(saved.hintRevealedSteps)
          setNewspaperParts(saved.newspaperParts)
          setPurposeTags(saved.purposeTags)
          setResumedBanner(saved.stepIndex + 1)
        }
        restoredForKey.current = runKey
        setLevelData(data)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [summary?.id, summary?.playable, stageId, reloadKey])

  useEffect(() => {
    if (!summary || !stageId || !levelData || completionResult) return
    const runKey = `${summary.id}:${stageId}`
    if (restoredForKey.current !== runKey) return
    const total = levelData.stages[stageId].steps.length
    if (stepIndex === 0 && answeredCount === 0 && hintsUsed === 0) return

    saveSessionRun({
      levelId: summary.id,
      stageId,
      stepIndex,
      totalSteps: total,
      correctCount,
      answeredCount,
      independentCorrect,
      hintsUsed,
      hintRevealedSteps,
      newspaperParts,
      purposeTags,
      savedAt: Date.now(),
    })
  }, [
    summary,
    stageId,
    levelData,
    completionResult,
    stepIndex,
    correctCount,
    answeredCount,
    independentCorrect,
    hintsUsed,
    hintRevealedSteps,
    newspaperParts,
    purposeTags,
    saveSessionRun,
  ])

  if (!summary || !stageId) {
    return (
      <ScreenFrame title="Mission" onBack={back}>
        <StateFeedback
          variant="error"
          title="That mission activity does not exist"
          reason="The mission link is missing or mistyped — nothing is broken on your end."
          reassurance="Your progress and coins are safely saved."
          nextStep="Head back to the Community Map to choose an open level."
          action={{
            label: 'Back to Community Map',
            onClick: () => navigate('/map'),
          }}
        />
      </ScreenFrame>
    )
  }

  const stageUnlocked = isStageUnlocked(
    summary.id,
    stageId,
    sessionProgress,
    SESSION_SUMMARIES,
  )

  if (!stageUnlocked) {
    const prereq = PREREQ_STAGE[stageId]
    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <StateFeedback
          variant="locked"
          title={prereq ? `Finish ${prereq.label} first` : 'Complete the earlier step first'}
          reason={`Activities in ${summary.locationName} unlock in order so you learn Cardo's clues before solving the challenge.`}
          nextStep={
            prereq
              ? `Open ${prereq.label} right now to unlock this activity.`
              : `Return to Level ${summary.id} to pick an open activity.`
          }
          action={
            prereq
              ? {
                  label: `Open ${prereq.label} first`,
                  onClick: () => navigate(`/level/${summary.id}/${prereq.id}`),
                }
              : undefined
          }
          secondaryAction={{
            label: `Back to Level ${summary.id}`,
            tone: 'soft',
            onClick: () => navigate(`/level/${summary.id}`),
          }}
        />
      </ScreenFrame>
    )
  }

  if (loadError) {
    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <StateFeedback
          variant="error"
          title="Could not open this mission right now"
          reason="The story file took too long to load — that is a connection hiccup, not your fault."
          reassurance="Everything you finished earlier is safely saved on this device."
          nextStep="Try loading it again, or head back to the level menu."
          action={{
            label: 'Try again',
            onClick: () => setReloadKey((k) => k + 1),
          }}
          secondaryAction={{
            label: `Back to Level ${summary.id}`,
            tone: 'soft',
            onClick: () => navigate(`/level/${summary.id}`),
          }}
        />
      </ScreenFrame>
    )
  }

  if (!levelData) {
    return <SessionActivityFallback />
  }

  const stageData = levelData.stages[stageId]
  const totalSteps = stageData.steps.length
  const currentStep = stageData.steps[stepIndex]
  const hintsRemaining = Math.max(0, SESSION_HINTS_PER_ACTIVITY - hintsUsed)
  const canUseHint = stageId !== 'discussion' && currentStep && currentStep.kind !== 'briefing'
  const currentStepHintText =
    currentStep && 'hint' in currentStep ? currentStep.hint : null
  const currentStepHintRevealed = currentStep ? Boolean(hintRevealedSteps[currentStep.id]) : false

  function handleStepResult(correctFirstTry: boolean) {
    if (!currentStep) return
    if (currentStep.kind !== 'briefing') {
      setAnsweredCount((c) => c + 1)
      if (correctFirstTry) {
        setCorrectCount((c) => c + 1)
        if (!hintRevealedSteps[currentStep.id]) {
          setIndependentCorrect((c) => c + 1)
        }
      }
    }
    if (currentStep.kind === 'single-choice' && currentStep.newspaperPart) {
      const part = currentStep.newspaperPart
      setNewspaperParts((prev) => (prev.some((p) => p.id === part.id) ? prev : [...prev, part]))
    }
    if (currentStep.kind === 'single-choice' && currentStep.purposeBoardTag) {
      const tag = currentStep.purposeBoardTag
      setPurposeTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]))
    }
  }

  function handleAdvance() {
    if (stepIndex + 1 < totalSteps) {
      setStepIndex((i) => i + 1)
      return
    }
    const finalTotal = Math.max(1, answeredCount)
    const finalCorrect = answeredCount > 0 ? correctCount : 1
    const res = completeSessionStage(summary!.id, stageId!, {
      correct: finalCorrect,
      total: finalTotal,
      independentCorrect,
      hintsUsed,
      missedCount: Math.max(0, finalTotal - finalCorrect),
    })
    play('celebrate')
    setCompletionResult(res)
  }

  function handleUseHint(skillId: string) {
    if (!currentStep || hintsRemaining <= 0) return
    if (!hintRevealedSteps[currentStep.id]) {
      setHintsUsed((h) => h + 1)
      setHintRevealedSteps((prev) => ({ ...prev, [currentStep.id]: true }))
      recordSessionHintUse(skillId)
    }
  }

  // Completion Screen
  if (completionResult) {
    const nextStage = NEXT_STAGE[stageId]
    const rewardPup = PUP_BY_ID[summary.rewardPupId]

    return (
      <ScreenFrame title={stageData.completionTitle} subtitle={summary.locationName} onBack={back}>
        <div className="flex flex-col gap-4">
          <section className="hero-surface flex flex-col items-center gap-3 p-5 text-center">
            <img
              src={
                completionResult.levelCompletedNow
                  ? '/assets/quest/level-complete-frame.webp'
                  : '/assets/quest/cardo-victory.webp'
              }
              alt=""
              aria-hidden="true"
              className="h-32 w-auto object-contain"
            />
            <h2 className="font-display text-[24px] font-bold text-yellow">
              {completionResult.levelCompletedNow
                ? `Level ${summary.id} Complete!`
                : stageData.completionTitle}
            </h2>
            <p className="text-[15px] leading-6 text-cream/95">{stageData.completionMessage}</p>

            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-yellow px-3.5 py-1.5 font-display text-[15px] font-bold text-indigo">
                <CoinIcon className="h-4 w-4 shrink-0" />
                +{completionResult.coinsEarned} coins
              </span>
              {answeredCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-white/15 px-3.5 py-1.5 text-[14px] font-bold text-cream">
                  <StarGlyph className="h-4 w-4 text-yellow" />
                  {correctCount}/{answeredCount} first-try
                </span>
              )}
              {hintsUsed > 0 && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-white/15 px-3.5 py-1.5 text-[14px] font-bold text-cream">
                  <PawGlyph className="h-4 w-4 text-turquoise" />
                  {hintsUsed} hint{hintsUsed === 1 ? '' : 's'} used
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-pill bg-lime px-3.5 py-1.5 text-[13px] font-extrabold text-indigo">
                <CheckGlyph className="h-3.5 w-3.5" />
                Saved safely on this device
              </span>
            </div>
          </section>

          {completionResult.levelCompletedNow && rewardPup && (
            <section className="card-cream animate-slide-up rounded-[24px] border-2 border-lime p-4 text-indigo">
              <div className="flex items-center gap-3.5">
                <span className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[22px] bg-lime-soft ring-2 ring-cream shadow-[0_10px_20px_-14px_rgb(26_35_126/0.6)]">
                  <PupAvatar pup={rewardPup} size={64} plain />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-pill bg-lime px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
                    New Pup Collected!
                  </span>
                  <p className="mt-1 font-display text-[20px] font-bold leading-6">{rewardPup.name}</p>
                  <p className="text-[14px] leading-5 text-navy">
                    Visit <strong>Pup Collection</strong> to activate {rewardPup.name}&apos;s hint skill!
                  </p>
                </div>
              </div>
            </section>
          )}

          <div className="flex flex-col gap-2.5">
            {nextStage ? (
              <button
                type="button"
                onClick={() => {
                  play('tap')
                  navigate(`/level/${summary.id}/${nextStage}`)
                }}
                className="btn-chunky w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
              >
                {stageData.nextCtaLabel ?? `Continue to ${nextStage}`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  play('tap')
                  navigate('/map')
                }}
                className="btn-chunky w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
              >
                Return to Community Map
              </button>
            )}

            {completionResult.levelCompletedNow && (
              <button
                type="button"
                onClick={() => navigate('/pups')}
                className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
              >
                Open Pup Collection
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate(`/level/${summary.id}`)}
              className="btn-chunky w-full bg-indigo-soft py-3 text-indigo"
            >
              Back to Level {summary.id}
            </button>
          </div>
        </div>
        {completionResult.levelCompletedNow && <ConfettiBurst />}
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      title={stageData.title}
      subtitle={`${summary.locationName} · Step ${stepIndex + 1} of ${totalSteps}`}
      wide
      onBack={back}
      headerRight={
        canUseHint ? (
          <button
            type="button"
            onClick={() => {
              play('tap')
              setHintOpen(true)
            }}
            className="btn-chunky flex shrink-0 items-center gap-1.5 bg-yellow px-3 py-2 text-[13px] text-indigo"
          >
            <PawGlyph className="h-4 w-4" />
            <span>
              {currentStepHintRevealed
                ? 'View hint'
                : `${hintsRemaining} left`}
            </span>
          </button>
        ) : undefined
      }
      footer={
        <div className="mx-auto w-full max-w-4xl px-4 pb-2">
          <ProgressBar
            value={stepIndex + 1}
            max={totalSteps}
            label={`${stageData.title} progress`}
          />
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {resumedBanner !== null && (
          <div
            role="status"
            className="card-cream mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-[20px] border-2 border-turquoise px-3.5 py-2.5 text-[13.5px] font-bold text-indigo"
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-turquoise text-on-turquoise"
              >
                <CheckGlyph className="h-4 w-4" />
              </span>
              We saved your work at Step {resumedBanner} of {totalSteps}.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearSessionRun(summary.id, stageId)
                  setStepIndex(0)
                  setCorrectCount(0)
                  setAnsweredCount(0)
                  setIndependentCorrect(0)
                  setHintsUsed(0)
                  setHintRevealedSteps({})
                  setNewspaperParts([])
                  setPurposeTags([])
                  setResumedBanner(null)
                }}
                className="min-h-[36px] rounded-pill bg-indigo-soft px-3 py-1 text-[12px] font-extrabold text-indigo"
              >
                Start over
              </button>
              <button
                type="button"
                onClick={() => setResumedBanner(null)}
                className="min-h-[36px] rounded-pill bg-turquoise px-3.5 py-1 text-[12px] font-extrabold text-on-turquoise shadow-xs"
              >
                OK
              </button>
            </div>
          </div>
        )}

        {currentStep && (
          <SessionStepView
            step={currentStep}
            stepNumber={stepIndex + 1}
            totalSteps={totalSteps}
            collectedNewspaperParts={newspaperParts}
            collectedPurposeTags={purposeTags}
            revealedHint={currentStepHintRevealed ? currentStepHintText : null}
            onStepResult={(outcome) => handleStepResult(outcome.correctFirstTry)}
            onAdvance={handleAdvance}
            isLastStep={stepIndex + 1 >= totalSteps}
          />
        )}
      </div>

      <SessionHintSheet
        open={hintOpen}
        onClose={() => setHintOpen(false)}
        hintsRemaining={hintsRemaining}
        hintText={currentStepHintText}
        stepRevealed={currentStepHintRevealed}
        onUseHint={handleUseHint}
      />
    </ScreenFrame>
  )
}
