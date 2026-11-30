import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckGlyph, LockGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { PUP_BY_ID } from '@/content/manifest'
import { SESSION_SUMMARIES } from '@/content/sessions'
import type { SessionSummary } from '@/content/sessions/types'
import { prefetchForPath } from '@/lazyRoutes'
import { buzz, play } from '@/lib/audio'
import {
  completedLevelsCount,
  isLevelComplete,
  isLevelUnlocked,
} from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   COMMUNITY MAP - interactive Barangay Quezon map + accessible level list.
   ---------------------------------------------------------------------------
   Displays all 8 Community Levels on the illustrated map along the winding
   path (Levels 1-4 playable; Levels 5-8 locked Coming Soon placeholders).
   =========================================================================== */

export function CommunityMap() {
  const navigate = useNavigate()
  const back = useBack()
  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const coins = useGameStore((s) => s.coins)
  const [lockedInfo, setLockedInfo] = useState<SessionSummary | null>(null)

  const playableCount = SESSION_SUMMARIES.filter((s) => s.playable).length
  const doneCount = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)

  function openLevel(summary: SessionSummary) {
    const unlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
    if (!unlocked) {
      play('locked')
      buzz(40)
      setLockedInfo(summary)
      return
    }
    play('tap')
    navigate(`/level/${summary.id}`)
  }

  return (
    <ScreenFrame
      title="Community Map"
      subtitle={`${doneCount} of ${playableCount} active levels completed`}
      onBack={back}
      wide
      headerRight={
        <span
          aria-label={`${coins} coins`}
          className="rounded-pill bg-yellow px-3 py-1.5 font-display text-[15px] font-bold text-indigo shadow-[0_2px_0_0_rgb(26_43_76/0.15)]"
        >
          ● {coins}
        </span>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Interactive Illustrated Map */}
        <section
          aria-label="Barangay Quezon Community Map"
          className="relative mx-auto w-full max-w-[520px] overflow-hidden rounded-[26px] bg-cream shadow-[0_18px_36px_-18px_rgb(26_35_126/0.6)] ring-2 ring-indigo/15"
        >
          <img
            src="/assets/quest/community-map.webp"
            alt="Illustrated map of Barangay Quezon showing 8 mission stops along a winding path"
            className="block h-auto w-full select-none"
            decoding="async"
          />

          {SESSION_SUMMARIES.map((summary) => {
            const lp = sessionProgress[summary.id]
            const unlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
            const done = isLevelComplete(lp)

            return (
              <button
                key={summary.id}
                type="button"
                onClick={() => openLevel(summary)}
                onPointerEnter={() => {
                  if (unlocked) prefetchForPath(`/level/${summary.id}`)
                }}
                aria-label={`Level ${summary.id}: ${summary.locationName}. ${
                  done ? 'Completed' : unlocked ? 'Open' : 'Locked'
                }`}
                style={{
                  left: `${summary.mapPos.x}%`,
                  top: `${summary.mapPos.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-3 font-display text-[17px] font-extrabold shadow-[0_4px_0_0_rgb(26_43_76/0.35)] transition-transform hover:scale-110 active:scale-95 sm:h-12 sm:w-12 ${
                  done
                    ? 'border-indigo bg-lime text-indigo'
                    : unlocked
                      ? 'animate-pulse-badge border-indigo bg-yellow text-indigo ring-4 ring-turquoise/75'
                      : 'border-navy/40 bg-cream/90 text-navy/70'
                }`}
              >
                {done ? (
                  <CheckGlyph className="h-5 w-5" />
                ) : unlocked ? (
                  summary.id
                ) : (
                  <LockGlyph className="h-4 w-4" />
                )}
              </button>
            )
          })}
        </section>

        {/* Accessible 8-Level Mission Cards */}
        <section aria-label="All Community Levels">
          <h2 className="mb-3 font-display text-[20px] text-indigo">
            Barangay Quezon Missions
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SESSION_SUMMARIES.map((summary) => {
              const lp = sessionProgress[summary.id]
              const unlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
              const done = isLevelComplete(lp)
              const rewardPup = PUP_BY_ID[summary.rewardPupId]

              return (
                <li key={summary.id}>
                  <button
                    type="button"
                    onClick={() => openLevel(summary)}
                    onPointerEnter={() => {
                      if (unlocked) prefetchForPath(`/level/${summary.id}`)
                    }}
                    className={`flex w-full items-center gap-3 rounded-[22px] p-3.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${
                      unlocked ? 'stage-card text-cream' : 'stage-card-locked text-navy'
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] font-display text-[20px] font-extrabold ${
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
                        summary.id
                      ) : (
                        <LockGlyph className="h-5 w-5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-[17px] font-bold leading-5">
                          Level {summary.id}: {summary.locationName}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 truncate text-[13px] leading-4 ${
                          unlocked ? 'text-cream/85' : 'text-navy/75'
                        }`}
                      >
                        {summary.shortTopic}
                      </p>

                      {summary.playable ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(
                            [
                              ['Discussion', Boolean(lp?.discussionDone)],
                              ['Easy', Boolean(lp?.easy.completed)],
                              ['Medium', Boolean(lp?.medium.completed)],
                              ['Hard', Boolean(lp?.hard.completed)],
                            ] as const
                          ).map(([label, ok]) => (
                            <span
                              key={label}
                              className={`rounded-pill px-2 py-0.5 text-[11px] font-extrabold ${
                                ok
                                  ? 'bg-lime text-indigo'
                                  : unlocked
                                    ? 'bg-white/15 text-cream/85'
                                    : 'bg-navy/10 text-navy/60'
                              }`}
                            >
                              {ok ? '✓ ' : ''}
                              {label}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-pill bg-navy/10 px-2.5 py-0.5 text-[11px] font-extrabold text-navy/75">
                          <StarGlyph className="h-3 w-3" filled={false} />
                          Coming Soon
                        </span>
                      )}
                    </div>

                    {rewardPup && (
                      <PupAvatar
                        pup={rewardPup}
                        size={48}
                        plain
                        className={done ? 'shrink-0' : 'shrink-0 grayscale opacity-75'}
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <Sheet
        open={lockedInfo !== null}
        onClose={() => setLockedInfo(null)}
        title={lockedInfo ? `Level ${lockedInfo.id}: ${lockedInfo.locationName}` : 'Locked'}
      >
        {lockedInfo && (
          <div className="flex flex-col gap-4">
            <p className="text-[15px] leading-6 text-navy">
              {!lockedInfo.playable
                ? 'This community stop belongs to Sessions 5–8 and is coming soon once your teachers add the new mission!'
                : `Complete all four parts of Level ${lockedInfo.id - 1} (Discussion, Easy, Medium, and Hard) to unlock ${lockedInfo.locationName}.`}
            </p>
            <button
              type="button"
              onClick={() => setLockedInfo(null)}
              className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
            >
              Got it
            </button>
          </div>
        )}
      </Sheet>
    </ScreenFrame>
  )
}
