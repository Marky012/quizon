import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { PawGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ProgressBar, ScreenFrame } from '@/components/ScreenFrame'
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

  const [levelData, setLevelData] = useState<SessionLevelData | null>(null)
  const [loadError, setLoadError] = useState(false)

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
  const [completionResult, setCompletionResult] = useState<{
    coinsEarned: number
    levelCompletedNow: boolean
    earnedPupSkillId: string | null
  } | null>(null)

  useEffect(() => {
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
    setCompletionResult(null)

    if (!summary || !summary.playable) return
    let active = true
    loadSessionLevel(summary.id)
      .then((data) => {
        if (!active) return
        if (!data) setLoadError(true)
        else setLevelData(data)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [summary?.id, summary?.playable, stageId])

  if (!summary || !stageId) {
    return (
      <ScreenFrame title="Mission" onBack={back}>
        <div className="card-cream p-4 text-indigo">
          <p>That mission activity does not exist.</p>
          <button
            type="button"
            onClick={() => navigate('/map')}
            className="btn-chunky mt-3 w-full bg-turquoise py-3 text-on-turquoise"
          >
            Back to Community Map
          </button>
        </div>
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
    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <div className="card-cream flex flex-col gap-3 p-4 text-indigo">
          <p className="text-[16px] font-semibold leading-6">
            Complete the earlier step in {summary.locationName} first to unlock this activity.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/level/${summary.id}`)}
            className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
          >
            Back to Level {summary.id}
          </button>
        </div>
      </ScreenFrame>
    )
  }

  if (loadError) {
    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <p className="card-cream p-4 text-indigo">
          Could not load this mission right now. Please try again.
        </p>
      </ScreenFrame>
    )
  }

  if (!levelData) {
    return (
      <ScreenFrame title={summary.locationName} subtitle="Loading mission..." onBack={back}>
        <p className="card-cream p-4 text-indigo">Opening mission materials…</p>
      </ScreenFrame>
    )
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
              <span className="rounded-pill bg-yellow px-3.5 py-1.5 font-display text-[15px] font-bold text-indigo">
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
            </div>
          </section>

          {completionResult.levelCompletedNow && rewardPup && (
            <section className="card-cream border-2 border-lime bg-lime-soft/75 p-4 text-indigo">
              <div className="flex items-center gap-3">
                <PupAvatar pup={rewardPup} size={64} plain />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-extrabold uppercase tracking-wider text-navy/75">
                    New Pup Collected!
                  </p>
                  <p className="font-display text-[20px] font-bold">{rewardPup.name}</p>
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
        <div className="mx-auto w-full max-w-2xl px-4 pb-2">
          <ProgressBar
            value={stepIndex + 1}
            max={totalSteps}
            label={`${stageData.title} progress`}
          />
        </div>
      }
    >
      {currentStep && (
        <SessionStepView
          step={currentStep}
          collectedNewspaperParts={newspaperParts}
          collectedPurposeTags={purposeTags}
          revealedHint={currentStepHintRevealed ? currentStepHintText : null}
          onStepResult={(outcome) => handleStepResult(outcome.correctFirstTry)}
          onAdvance={handleAdvance}
          isLastStep={stepIndex + 1 >= totalSteps}
        />
      )}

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
