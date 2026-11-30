import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { CheckGlyph, LockGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { StateFeedback } from '@/components/StateFeedback'
import { CardoGuide } from '@/components/session/CardoGuide'
import { PUP_BY_ID } from '@/content/manifest'
import { getSessionSummary, SESSION_SUMMARIES } from '@/content/sessions'
import type { SessionStageId } from '@/content/sessions/types'
import { prefetchForPath } from '@/lazyRoutes'
import { useAppBack } from '@/lib/appBack'
import { buzz, play } from '@/lib/audio'
import {
  isLevelComplete,
  isLevelUnlocked,
  isStageCompleted,
  isStageUnlocked,
} from '@/logic/sessionProgression'
import { selectLevelActiveRun, useGameStore } from '@/store/gameStore'

/* ===========================================================================
   LEVEL HUB - self-contained lesson + Easy / Medium / Hard activities.
   ---------------------------------------------------------------------------
   Displays the location banner, Cardo's welcome, and the 4 ordered boxes:
     1. Discussion          (must finish first!)
     2. Easy Level Activity
     3. Medium Level Activity
     4. Hard Level Activity
   =========================================================================== */

const STAGE_META: ReadonlyArray<{
  id: SessionStageId
  title: string
  description: string
  badge: string
}> = [
  {
    id: 'discussion',
    title: 'Discussion',
    description: 'Read the mission story with Cardo and learn the key reading rule first.',
    badge: 'Start Here',
  },
  {
    id: 'easy',
    title: 'Easy Level Activity',
    description: 'Practice the skill step by step on a new story.',
    badge: 'Activity 1',
  },
  {
    id: 'medium',
    title: 'Medium Level Activity',
    description: 'Sort, compare, and organize details with less help.',
    badge: 'Activity 2',
  },
  {
    id: 'hard',
    title: 'Hard Level Activity',
    description: 'Solve the final challenge independently to unlock the next level!',
    badge: 'Final Mission',
  },
]

const PREREQ_STAGE: Record<SessionStageId, { id: SessionStageId; label: string } | null> = {
  discussion: null,
  easy: { id: 'discussion', label: 'Discussion' },
  medium: { id: 'easy', label: 'Easy Level' },
  hard: { id: 'medium', label: 'Medium Level' },
}

const STAGE_LABEL: Record<SessionStageId, string> = {
  discussion: 'Discussion',
  easy: 'Easy Level',
  medium: 'Medium Level',
  hard: 'Hard Level',
}

export function LevelHub() {
  const { levelId = '' } = useParams()
  const navigate = useNavigate()
  const back = useAppBack('/map')
  const numId = Number(levelId)
  const summary = Number.isInteger(numId) ? getSessionSummary(numId) : null

  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const coins = useGameStore((s) => s.coins)
  const savedRun = useGameStore((s) => (summary ? selectLevelActiveRun(s, summary.id) : null))
  const [lockedStage, setLockedStage] = useState<SessionStageId | null>(null)

  if (!summary) {
    return (
      <ScreenFrame title="Level" onBack={back}>
        <StateFeedback
          variant="error"
          title="That community level does not exist"
          reason="The level link could not be found on this map — nothing was broken on your device."
          reassurance="Your progress and coins are safely saved."
          nextStep="Head back to the Community Map to pick an open Barangay Quezon mission."
          action={{
            label: 'Back to Community Map',
            onClick: () => navigate('/map'),
          }}
        />
      </ScreenFrame>
    )
  }

  const levelUnlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
  if (!levelUnlocked) {
    const prevPlayable = SESSION_SUMMARIES.filter(
      (s) => s.playable && isLevelUnlocked(s.id, sessionProgress, SESSION_SUMMARIES),
    ).pop()

    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <StateFeedback
          variant="locked"
          title={
            !summary.playable
              ? `Level ${summary.id} is coming soon`
              : `Finish Level ${summary.id - 1} first`
          }
          reason={
            !summary.playable
              ? `Level ${summary.id}: ${summary.locationName} belongs to Sessions 6–8 and will unlock once teachers add the new stories.`
              : `We lock ${summary.locationName} until Level ${summary.id - 1} is complete so you build every reading clue in order.`
          }
          nextStep={
            prevPlayable
              ? `Open Level ${prevPlayable.id}: ${prevPlayable.locationName} or return to the Community Map.`
              : 'Return to the Community Map to start an open mission.'
          }
          action={
            prevPlayable
              ? {
                  label: `Open Level ${prevPlayable.id}`,
                  onClick: () => navigate(`/level/${prevPlayable.id}`),
                }
              : undefined
          }
          secondaryAction={{
            label: 'Back to Community Map',
            tone: 'soft',
            onClick: () => navigate('/map'),
          }}
        />
      </ScreenFrame>
    )
  }

  const lp = sessionProgress[summary.id]
  const levelDone = isLevelComplete(lp)
  const rewardPup = PUP_BY_ID[summary.rewardPupId]

  return (
    <ScreenFrame
      title={summary.locationName}
      subtitle={`Level ${summary.id} · ${summary.shortTopic}`}
      onBack={back}
      headerRight={<CoinPill coins={coins} />}
    >
      <div className="flex flex-col gap-4">
        {/* Destination Hero Banner */}
        <section className="overflow-hidden rounded-[24px] bg-cream shadow-[0_16px_30px_-18px_rgb(26_35_126/0.55)] ring-1 ring-navy/10">
          <img
            src={summary.sceneImage}
            alt={summary.locationName}
            className="h-44 w-full object-cover sm:h-52"
            decoding="async"
          />
          <div className="p-4">
            <span className="inline-block rounded-pill bg-turquoise-soft px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
              Level {summary.id} Mission
            </span>
            <h2 className="mt-1 font-display text-[22px] font-bold text-indigo">
              {summary.locationName}
            </h2>
            <p className="mt-0.5 text-[14px] text-navy/85">{summary.competencyTitle}</p>
          </div>
        </section>

        {/* Cardo Guidance */}
        <CardoGuide
          mood={levelDone ? 'victory' : lp?.discussionDone ? 'celebrate' : 'welcome'}
          message={
            levelDone
              ? `Mission Accomplished! You finished every activity at ${summary.locationName}!`
              : lp?.discussionDone
                ? 'Awesome! You finished the Discussion. Now complete Easy, Medium, and Hard in order!'
                : 'Start with the Discussion box first so we can learn the clues together before trying the activities!'
          }
          tone={levelDone ? 'lime' : 'turquoise'}
        />

        {/* Resume Interrupted Activity Banner (HCI State 8) */}
        {savedRun && (
          <section className="card-cream flex flex-col gap-2.5 border-2 border-turquoise bg-turquoise-soft/80 p-4 text-indigo">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-navy/80">
                  Saved progress ready
                </p>
                <p className="font-display text-[18px] font-bold leading-6">
                  Continue {STAGE_LABEL[savedRun.stageId]} at Step {savedRun.stepIndex + 1} of{' '}
                  {savedRun.totalSteps}
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-navy/80">
                  We saved your answers so you can pick up right where you left off.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                play('tap')
                navigate(`/level/${summary.id}/${savedRun.stageId}`)
              }}
              className="btn-chunky w-full bg-turquoise py-3 text-[15px] text-on-turquoise"
            >
              Resume where I left off
            </button>
          </section>
        )}

        {/* Mission Accomplished Card if complete */}
        {levelDone && (
          <section className="card-cream border-2 border-lime bg-lime-soft/75 p-4 text-center text-indigo">
            <img
              src="/assets/quest/level-complete-frame.webp"
              alt=""
              aria-hidden="true"
              className="mx-auto h-28 w-auto object-contain"
            />
            <p className="mt-2 font-display text-[20px] font-bold">
              MISSION ACCOMPLISHED!
            </p>
            {rewardPup && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-pill bg-cream px-3 py-1.5 shadow-xs">
                <PupAvatar pup={rewardPup} size={36} plain />
                <span className="text-[14px] font-bold">
                  {rewardPup.name} joined your Pup Collection!
                </span>
              </div>
            )}
          </section>
        )}

        {/* The 4 Boxes: Discussion + Easy + Medium + Hard */}
        <ul className="flex flex-col gap-3">
          {STAGE_META.map((stage, idx) => {
            const unlocked = isStageUnlocked(
              summary.id,
              stage.id,
              sessionProgress,
              SESSION_SUMMARIES,
            )
            const done = isStageCompleted(lp, stage.id)
            const rec = stage.id === 'discussion' ? null : lp?.[stage.id]
            const targetPath = `/level/${summary.id}/${stage.id}`

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (!unlocked) {
                      play('locked')
                      buzz(40)
                      setLockedStage(stage.id)
                      return
                    }
                    play('tap')
                    navigate(targetPath)
                  }}
                  onPointerEnter={() => {
                    if (unlocked) prefetchForPath(targetPath)
                  }}
                  aria-disabled={!unlocked}
                  className={`flex w-full items-center gap-3.5 rounded-[24px] p-4 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${
                    unlocked ? 'stage-card text-cream' : 'stage-card-locked text-navy'
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] font-display text-[19px] font-extrabold ${
                      done
                        ? 'bg-lime text-indigo'
                        : unlocked
                          ? 'bg-yellow text-indigo'
                          : 'bg-navy/15 text-navy/70'
                    }`}
                  >
                    {done ? (
                      <CheckGlyph className="h-6 w-6" />
                    ) : unlocked ? (
                      idx + 1
                    ) : (
                      <LockGlyph className="h-5 w-5" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[18px] font-bold leading-6">
                        {stage.title}
                      </span>
                      <span
                        className={`rounded-pill px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                          done
                            ? 'bg-lime text-indigo'
                            : unlocked
                              ? 'bg-white/15 text-yellow'
                              : 'bg-navy/10 text-navy/70'
                        }`}
                      >
                        {done ? 'Completed' : unlocked ? stage.badge : 'Locked'}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-[13px] leading-5 ${
                        unlocked ? 'text-cream/85' : 'text-navy/75'
                      }`}
                    >
                      {unlocked
                        ? stage.description
                        : stage.id === 'easy'
                          ? 'Finish Discussion first to unlock Easy Level.'
                          : stage.id === 'medium'
                            ? 'Complete Easy Level first to unlock Medium Level.'
                            : 'Complete Medium Level first to unlock Hard Level.'}
                    </p>
                    {rec && rec.completed && (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-pill bg-white/15 px-2.5 py-0.5 text-[12px] font-bold text-cream">
                        <StarGlyph className="h-3.5 w-3.5 text-yellow" />
                        Best: {rec.bestScore}%
                      </p>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <Sheet
        open={lockedStage !== null}
        onClose={() => setLockedStage(null)}
        title={lockedStage ? `${STAGE_LABEL[lockedStage]} is locked` : 'Locked'}
      >
        {lockedStage && (() => {
          const prereq = PREREQ_STAGE[lockedStage]
          const nextUnlockedStageId: SessionStageId = !lp?.discussionDone
            ? 'discussion'
            : !lp?.easy.completed
              ? 'easy'
              : !lp?.medium.completed
                ? 'medium'
                : 'hard'
          const actionStage =
            prereq && isStageUnlocked(summary.id, prereq.id, sessionProgress, SESSION_SUMMARIES)
              ? prereq
              : { id: nextUnlockedStageId, label: STAGE_LABEL[nextUnlockedStageId] }

          return (
            <StateFeedback
              variant="locked"
              compact
              title={
                prereq
                  ? `Finish ${prereq.label} first`
                  : 'Complete the earlier step first'
              }
              reason={
                prereq
                  ? `Activities unlock step by step so Cardo's clues stay clear. Finish ${prereq.label} to unlock ${STAGE_LABEL[lockedStage]}.`
                  : 'Complete the previous step to open this activity.'
              }
              nextStep={
                actionStage.id !== prereq?.id
                  ? `Your next open step here is ${actionStage.label}.`
                  : undefined
              }
              action={{
                label: `Open ${actionStage.label} now`,
                onClick: () => {
                  setLockedStage(null)
                  navigate(`/level/${summary.id}/${actionStage.id}`)
                },
              }}
              secondaryAction={{
                label: 'Stay here',
                tone: 'soft',
                onClick: () => setLockedStage(null),
              }}
            />
          )
        })()}
      </Sheet>
    </ScreenFrame>
  )
}
