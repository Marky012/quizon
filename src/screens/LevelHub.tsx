import { useNavigate, useParams } from 'react-router-dom'
import { CheckGlyph, LockGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame } from '@/components/ScreenFrame'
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
import { useGameStore } from '@/store/gameStore'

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

export function LevelHub() {
  const { levelId = '' } = useParams()
  const navigate = useNavigate()
  const back = useAppBack('/map')
  const numId = Number(levelId)
  const summary = Number.isInteger(numId) ? getSessionSummary(numId) : null

  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const coins = useGameStore((s) => s.coins)

  if (!summary) {
    return (
      <ScreenFrame title="Level" onBack={back}>
        <div className="card-cream p-4 text-indigo">
          <p>That community level does not exist.</p>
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

  const levelUnlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
  if (!levelUnlocked) {
    return (
      <ScreenFrame title={summary.locationName} onBack={back}>
        <div className="card-cream flex flex-col gap-3 p-4 text-indigo">
          <p className="text-[16px] font-semibold leading-6">
            {!summary.playable
              ? `Level ${summary.id}: ${summary.locationName} is part of Sessions 5–8 and is coming soon.`
              : `Complete Level ${summary.id - 1} first to unlock ${summary.locationName}.`}
          </p>
          <button
            type="button"
            onClick={() => navigate('/map')}
            className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
          >
            Back to Community Map
          </button>
        </div>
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
      headerRight={
        <span className="rounded-pill bg-yellow px-3 py-1.5 font-display text-[15px] font-bold text-indigo shadow-xs">
          ● {coins}
        </span>
      }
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
    </ScreenFrame>
  )
}
