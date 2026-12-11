import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScreenFrame } from '@/components/ScreenFrame'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { PupAvatar } from '@/components/PupAvatar'
import { SkillSymbol } from '@/components/SkillSymbol'
import { SyncBadge } from '@/components/SyncBadge'
import { CheckGlyph, StarGlyph, TeacherNote } from '@/components/LessonParts'
import { SKILLS } from '@/content/manifest'
import { TIER_ORDER, WORLD, type TierId } from '@/content/world'
import { attemptsLeft, bestScore, isPassing } from '@/logic/scoring'
import { play } from '@/lib/audio'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   RESULTS.

   UNDER 70% IS STILL WARM. Never a red screen, never the word FAILED, never
   "defeated". Art bible 13.3 bans the harsh vocabulary outright and this is
   where it would otherwise all land. The score is shown honestly, the specific
   skills to review are listed with links, and a retry is offered.

   THE ONLY PLACE THE OPPONENTS USED TO APPEAR. Their slot is now a plain
   statement of what the learner needs, because there is nothing to have beaten.

   TEACHER REYES APPEARS HERE, AND ONLY AFTER THREE FAILED ATTEMPTS. She is
   never a scoreboard and never a punishment: she offers to go over the weakest
   skill together. She never appears mid-quiz.
   =========================================================================== */

export function Result() {
  const { level = '' } = useParams()
  const navigate = useNavigate()
  const tierId = TIER_ORDER.includes(level as TierId) ? (level as TierId) : null
  const tier = tierId ? WORLD.tiers[tierId] : null

  const state = useGameStore((s) => (tierId ? s.tiers[tierId] : undefined))
  const missed = useGameStore((s) => s.skillMissedCount)
  /* The in-game alias. The full name is on the teacher's dashboard; this is
     the only name the game ever says out loud. */
  const nickname = useGameStore((s) => s.playerNickname)
  const reduced = useReducedMotion()

  /* The celebration fires here and ONLY here.
     Quiz used to play it too as it navigated here, so passing a level played the
     sound twice, half a second apart, which reads as a glitch rather than a
     reward. Whoever navigates to this screen owns the sound.

     Firing exactly once needs a ref, not just the dependency array: `state` is
     a fresh object every time the tier is written, so [state] alone can replay
     the sound on any later store change. */
  const celebrated = useRef(false)
  useEffect(() => {
    if (celebrated.current) return
    if (state && state.attempts.length > 0) {
      celebrated.current = true
      play('celebrate')
    }
  }, [state])

  if (!tierId || !tier || !state) {
    return (
      <ScreenFrame title="Results">
        <p className="card-cream p-4 text-indigo">There is no result for that level yet.</p>
      </ScreenFrame>
    )
  }

  const last = state.attempts[state.attempts.length - 1]
  const score = last?.score ?? 0
  const passed = isPassing(score)
  const left = attemptsLeft(state.attempts)
  const best = bestScore(state.attempts)

  const weak = SKILLS.filter((s) => (missed[s.name] ?? 0) > 0).sort(
    (a, b) => (missed[b.name] ?? 0) - (missed[a.name] ?? 0),
  )

  const nextTier = TIER_ORDER[TIER_ORDER.indexOf(tierId) + 1]
  const nextUnlocked = passed && nextTier !== undefined

  return (
    <ScreenFrame
      title={`${tier.name} results`}
      subtitle={tier.tagalog}
      wide
      bar={
        <div className="flex w-full gap-3">
          {/* When a level unlocks, going there is what the learner wants to do
              next, so it takes the primary slot. "Back to Reading Trail" stays
              available but stops competing for the same emphasis. Previously the
              screen said "Medium is now unlocked" and then offered nothing but
              the way back - the news and the action were on different screens. */}
          {nextUnlocked ? (
            <button
              type="button"
              onClick={() => navigate(`/quiz/${nextTier}`)}
              className="btn-chunky flex-1 bg-lime py-4 text-indigo"
            >
              Start {WORLD.tiers[nextTier].name}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/arena')}
              className="btn-chunky flex-1 bg-turquoise py-4 text-on-turquoise"
            >
              Back to Reading Trail
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Indigo hero band. */}
        <section className="hero-surface rounded-[26px] p-5 text-center text-cream sm:p-6">
          <div className="mb-2 flex justify-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-[12px] font-extrabold uppercase tracking-wider ${
                passed ? 'bg-lime text-indigo' : 'bg-yellow text-indigo'
              }`}
            >
              {passed ? (
                <CheckGlyph className="h-3.5 w-3.5" />
              ) : (
                <StarGlyph className="h-3.5 w-3.5" />
              )}
              {passed ? 'Passed! Level Complete' : 'Keep Practicing'}
            </span>
          </div>
          {passed && nickname && (
            <p className="font-display text-[22px] leading-7 text-turquoise">Well done, {nickname}!</p>
          )}
          <p className="font-display text-[48px] leading-14 tabular-nums">
            {Math.round(score / 5) * 5}
            <span className="text-[26px]">%</span>
          </p>
          <p className="text-cream/90">
            {passed
              ? `Passed. You needed 70% and you got ${Math.round(score)}%.`
              : left > 0
                ? `You needed 70%. You have ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`
                : 'You needed 70%. Let us look at this together.'}
          </p>
        </section>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="card-cream flex items-center gap-3 rounded-[20px] px-3.5 py-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-yellow text-indigo shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]"
            >
              <StarGlyph className="h-5 w-5" filled />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[22px] font-bold leading-6 text-indigo tabular-nums">
                {best}%
              </p>
              <p className="truncate text-[12px] font-extrabold text-navy/80">Best Score</p>
            </div>
          </div>

          <div className="card-cream flex items-center gap-3 rounded-[20px] px-3.5 py-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-turquoise text-on-turquoise shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]"
            >
              <CheckGlyph className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[22px] font-bold leading-6 text-indigo tabular-nums">
                {state.attempts.length} of 3
              </p>
              <p className="truncate text-[12px] font-extrabold text-navy/80">Attempts Used</p>
            </div>
          </div>
        </div>

        {passed && nextUnlocked && (
          <TeacherNote emotion="happy" tone="lime">
            <p className="text-[15px] font-medium leading-snug text-indigo/90">
              Outstanding reading! <span className="font-bold">{WORLD.tiers[nextTier].name}</span> is now unlocked on your Reading Trail.
            </p>
          </TeacherNote>
        )}

        {/* Teacher Reyes, after three spent attempts. Not a scoreboard. */}
        {!passed && left === 0 && (
          <TeacherNote emotion="support">
            <p className="text-[15px] font-medium leading-relaxed text-indigo/90">
              Not yet, and that is fine. Let&apos;s go over{' '}
              <span className="font-bold underline decoration-turquoise decoration-2">{weak[0]?.name ?? 'the passage'}</span> together.
            </p>
          </TeacherNote>
        )}

        {/* What to review. Specific, linked, never a generic rule.

            The heading used to read "What you got right" over a list of the
            learner's WEAKEST skills. It is the one piece of copy in the app that
            actively contradicted its own contents, and it sat on the screen a
            struggling learner is most likely to be looking at hard. */}
        {weak.length > 0 && (
          <section className="card-cream rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-navy/10 pb-2.5">
              <h2 className="font-display text-[20px] font-bold text-indigo">What to practise next</h2>
              <span className="text-[12px] font-bold text-navy/70">Tap a skill to review</span>
            </div>
            <ul className="flex flex-col gap-2">
              {weak.slice(0, 5).map((skill) => {
                const count = missed[skill.name] ?? 0
                return (
                  <li key={skill.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/skill/${skill.id}`)}
                      className="flex w-full items-center gap-3 rounded-[16px] border border-navy/10 bg-white/70 px-3 py-2.5 text-left transition-colors hover:bg-indigo-soft/45"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-indigo-soft/75">
                        <SkillSymbol id={skill.symbol} size={20} />
                      </span>
                      <span className="min-w-0 flex-1 font-bold text-indigo">{skill.name}</span>
                      <span className="shrink-0 rounded-pill bg-coral-soft px-2.5 py-0.5 text-[12px] font-extrabold text-navy">
                        {count} {count === 1 ? 'item' : 'items'} to review
                      </span>
                      <span aria-hidden="true" className="text-navy/50 font-bold">
                        ›
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {state.hintSkillId &&
          (() => {
            const helper = SKILLS.find((s) => s.id === state.hintSkillId)?.pup
            if (!helper) return null
            return (
              <div className="card-cream flex items-center gap-3 rounded-[20px] p-3.5">
                <PupAvatar pup={helper} size={56} state="happy" />
                <p className="text-[15px] text-indigo">
                  <span className="font-bold">{helper.name}</span> helped you on this attempt.
                </p>
              </div>
            )
          })()}

        {/* The record travels by itself. The learner does not save a file and
            hand it over; the device sends it to the teacher's dashboard when
            it can. Printing lives in the teacher dashboard, not here. */}
        <SyncBadge className="justify-center text-center" />
      </div>
      {passed && !reduced && <ConfettiBurst />}
    </ScreenFrame>
  )
}