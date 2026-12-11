import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { CheckGlyph, LockGlyph, PawGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { Skeleton, SkeletonLines } from '@/components/Skeleton'
import { StateFeedback } from '@/components/StateFeedback'
import { showToast } from '@/components/Toast'
import { SKILLS, SKILL_BY_ID } from '@/content/manifest'
import type { Question } from '@/content/schemas'
import { SESSION_SUMMARIES } from '@/content/sessions'
import { PASSAGE_BY_ID } from '@/content/texts'
import { play } from '@/lib/audio'
import { shuffleQuestionOptions } from '@/logic/select'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   PUP COLLECTION - collect pups from Community Levels, then activate skills!
   ---------------------------------------------------------------------------
   Each Woof pup has 3 states:
     1. Locked     -> complete its matching Community Level first
     2. Collected  -> pass a quick 3-question challenge to activate its skill
     3. Active     -> ready to give up to 3 hints per level activity
   =========================================================================== */

export function PupCollection() {
  const navigate = useNavigate()
  const back = useBack()
  const skillsProgress = useGameStore((s) => s.skills)
  const pupActivated = useGameStore((s) => s.pupActivated)
  const activatePup = useGameStore((s) => s.activatePup)

  const [challengeSkillId, setChallengeSkillId] = useState<string | null>(null)
  const [challengeLoading, setChallengeLoading] = useState(false)
  const [challengeItems, setChallengeItems] = useState<Question[]>([])
  const [itemIndex, setItemIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [challengeFailedScore, setChallengeFailedScore] = useState<number | null>(null)
  const [celebrate, setCelebrate] = useState(false)

  const earnedCount = skillsProgress.filter((k) => k.pupEarned).length
  const activeCount = skillsProgress.filter(
    (k) => k.pupEarned && Boolean(pupActivated[k.id]),
  ).length

  async function startChallenge(skillId: string) {
    const skill = SKILL_BY_ID[skillId]
    if (!skill) return
    play('tap')
    setChallengeSkillId(skillId)
    setChallengeLoading(true)
    setChallengeItems([])
    setItemIndex(0)
    setCorrectCount(0)
    setPickedIndex(null)
    setChallengeFailedScore(null)
    try {
      const { getPreTest } = await import('@/content/questions')
      const raw = getPreTest(skill.name).slice(0, 3).map((q) => shuffleQuestionOptions(q))
      setChallengeItems(raw)
    } finally {
      setChallengeLoading(false)
    }
  }

  function pickOption(optIdx: number) {
    if (pickedIndex !== null) return
    const q = challengeItems[itemIndex]
    if (!q) return
    setPickedIndex(optIdx)
    const isRight = optIdx === q.correctIndex
    if (isRight) {
      play('correct')
      setCorrectCount((c) => c + 1)
    } else {
      play('incorrect')
    }

    const nextTotalCorrect = correctCount + (isRight ? 1 : 0)
    window.setTimeout(() => {
      if (itemIndex + 1 < challengeItems.length) {
        setItemIndex((i) => i + 1)
        setPickedIndex(null)
      } else if (nextTotalCorrect >= challengeItems.length && challengeSkillId) {
        const wonSkill = SKILL_BY_ID[challengeSkillId]
        activatePup(challengeSkillId)
        play('celebrate')
        showToast({
          variant: 'success',
          title: `${wonSkill?.pup.name ?? 'Your pup'} is now an active helper!`,
          reason: 'You passed the 3/3 skill check and unlocked this pup\'s hint badge. Tap the Pup Helper button during an activity to use up to 3 hints.',
          reassurance: 'Saved to your rescue team on this device.',
          action: { label: 'Use in Community Map', onClick: () => navigate('/map') },
        })
        setCelebrate(true)
        window.setTimeout(() => setCelebrate(false), 3000)
        setChallengeSkillId(null)
        setChallengeItems([])
        setPickedIndex(null)
        setChallengeFailedScore(null)
      } else {
        setChallengeFailedScore(nextTotalCorrect)
      }
    }, 900)
  }

  const activeChallengeSkill = challengeSkillId ? SKILL_BY_ID[challengeSkillId] : null
  const currentQuestion = challengeItems[itemIndex]
  const currentPassage = currentQuestion?.passageId
    ? PASSAGE_BY_ID[currentQuestion.passageId]
    : undefined

  return (
    <ScreenFrame
      title="Pup Collection"
      subtitle={`${earnedCount} of ${SKILLS.length} collected · ${activeCount} active helpers`}
      onBack={back}
      wide
    >
      <div className="flex flex-col gap-4">
        <div className="card-cream flex items-center gap-3 p-3.5 text-indigo">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-lime-soft text-indigo">
            <PawGlyph className="h-6 w-6" />
          </span>
          <p className="text-[14px] font-semibold leading-5 text-navy">
            Complete a Community Level to collect its pup, then pass a 3-question check to activate
            its hint skill for your missions!
          </p>
        </div>

        {earnedCount === 0 && (
          <StateFeedback
            variant="empty"
            compact
            title="No helper pups collected yet"
            reason="Pups join your collection when you finish every stage (Discussion, Easy, Medium, and Hard) at a Barangay Quezon stop."
            nextStep="Start Level 1: Maricangcang Lake to rescue Max first!"
            action={{
              label: 'Go to Community Map',
              onClick: () => navigate('/map'),
            }}
          />
        )}

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SKILLS.map((skill) => {
            const prog = skillsProgress.find((k) => k.id === skill.id)
            const collected = Boolean(prog?.pupEarned)
            const activated = collected && Boolean(pupActivated[skill.id])
            const summary = SESSION_SUMMARIES.find((s) => s.skillId === skill.id)

            return (
              <li
                key={skill.id}
                className={`flex flex-col justify-between gap-3 rounded-[24px] p-4 ${
                  activated
                    ? 'stage-card text-cream'
                    : collected
                      ? 'card-cream border-2 border-yellow text-indigo'
                      : 'stage-card-locked text-navy'
                }`}
              >
                <div className="flex items-center gap-3">
                  <PupAvatar
                    pup={skill.pup}
                    size={72}
                    state={activated ? 'happy' : 'idle'}
                    plain
                    className={collected ? '' : 'grayscale opacity-75'}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="font-display text-[20px] font-bold leading-6">
                        {skill.pup.name}
                      </h2>
                      <span
                        className={`rounded-pill px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                          activated
                            ? 'bg-lime text-indigo'
                            : collected
                              ? 'bg-yellow text-indigo'
                              : 'bg-navy/10 text-navy/75'
                        }`}
                      >
                        {activated ? 'Active' : collected ? 'Collected' : 'Locked'}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-[13px] font-bold ${
                        activated ? 'text-yellow' : 'text-navy/80'
                      }`}
                    >
                      Skill: {skill.name}
                    </p>
                    <p
                      className={`mt-1 text-[13px] leading-4 ${
                        activated ? 'text-cream/90' : 'text-navy/75'
                      }`}
                    >
                      {activated
                        ? skill.hint
                        : summary?.playable
                          ? `Complete Level ${summary.id}: ${summary.locationName}`
                          : summary
                            ? `Unlocks in Level ${summary.id} (Coming Soon)`
                            : skill.purpose}
                    </p>
                  </div>
                </div>

                {activated ? (
                  <div className="flex items-center justify-between rounded-[14px] bg-white/12 px-3 py-2 text-[13px] font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckGlyph className="h-4 w-4 text-lime" />
                      Ready to give hints
                    </span>
                    <span className="tabular-nums text-yellow">
                      Called {prog?.pupUses ?? 0}x
                    </span>
                  </div>
                ) : collected ? (
                  <button
                    type="button"
                    onClick={() => void startChallenge(skill.id)}
                    className="btn-chunky flex w-full items-center justify-center gap-2 bg-yellow py-3 text-[15px] text-indigo"
                  >
                    <StarGlyph className="h-4 w-4" />
                    Activate {skill.pup.name}&apos;s Skill (3/3)
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-[14px] bg-navy/10 px-3 py-2 text-[13px] font-bold text-navy/75">
                    <LockGlyph className="h-4 w-4 shrink-0" />
                    <span>
                      {summary?.playable
                        ? `Finish Level ${summary.id} to collect`
                        : 'Coming in Sessions 6–8'}
                    </span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {/* 3-Question Activation Challenge Sheet */}
      <Sheet
        open={Boolean(activeChallengeSkill && (challengeLoading || currentQuestion))}
        onClose={() => {
          setChallengeSkillId(null)
          setChallengeLoading(false)
          setChallengeItems([])
          setPickedIndex(null)
          setChallengeFailedScore(null)
        }}
        title={
          activeChallengeSkill
            ? `Activate ${activeChallengeSkill.pup.name} (${Math.min(itemIndex + 1, Math.max(1, challengeItems.length))}/${Math.max(3, challengeItems.length)})`
            : 'Activate Pup'
        }
      >
        {challengeLoading ? (
          <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading check questions">
            <Skeleton w="100%" h={84} radius="card" />
            <SkeletonLines lines={2} h={18} />
            <div className="flex flex-col gap-2">
              <Skeleton w="100%" h={48} radius="card" />
              <Skeleton w="100%" h={48} radius="card" />
              <Skeleton w="100%" h={48} radius="card" />
            </div>
          </div>
        ) : activeChallengeSkill && challengeFailedScore !== null ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5 rounded-[20px] border-2 border-yellow bg-yellow-soft/85 p-4 text-indigo">
              <PupAvatar pup={activeChallengeSkill.pup} size={76} state="idle" plain className="shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-[18px] font-bold">Almost there!</p>
                  <span className="rounded-pill bg-yellow px-2.5 py-0.5 text-[12px] font-extrabold text-indigo tabular-nums">
                    {challengeFailedScore}/{challengeItems.length}
                  </span>
                </div>
                <p className="mt-1 text-[14px] font-semibold leading-5 text-navy">
                  Get {challengeItems.length}/{challengeItems.length} to activate{' '}
                  {activeChallengeSkill.pup.name}&apos;s helper skill.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void startChallenge(activeChallengeSkill.id)}
                className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => {
                  setChallengeSkillId(null)
                  setChallengeItems([])
                  setPickedIndex(null)
                  setChallengeFailedScore(null)
                }}
                className="btn-chunky w-full bg-indigo-soft py-3 text-indigo"
              >
                Close
              </button>
            </div>
          </div>
        ) : activeChallengeSkill && currentQuestion && (
          <div className="flex flex-col gap-3">
            {/* Compact Pup Check Header + 3-Segment Tracker */}
            <div className="flex flex-col gap-2 rounded-[16px] bg-indigo-soft/35 p-3">
              <div className="flex items-center gap-2.5">
                <PupAvatar pup={activeChallengeSkill.pup} size={40} state="happy" plain className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[15px] font-bold leading-5 text-indigo">
                    {activeChallengeSkill.pup.name} · {activeChallengeSkill.name}
                  </p>
                  <p className="text-[12px] font-bold text-navy/70">
                    Question {itemIndex + 1} of {challengeItems.length}
                  </p>
                </div>
              </div>
              <div className="flex w-full gap-1.5" aria-hidden="true">
                {challengeItems.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < itemIndex
                        ? 'bg-lime'
                        : i === itemIndex
                          ? 'bg-turquoise'
                          : 'bg-indigo/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            {currentPassage && (
              <div className="rounded-[16px] border border-indigo/10 bg-yellow-soft/65 p-3 text-[14px] leading-5 text-indigo">
                <p className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-navy/75">
                  {currentPassage.title}
                </p>
                <p>{currentPassage.sentences.join(' ')}</p>
              </div>
            )}

            <div className="rounded-[18px] border border-indigo/10 bg-indigo-soft/25 p-3.5">
              <p className="font-display text-[17px] font-bold leading-6 text-indigo">
                {currentQuestion.prompt}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {currentQuestion.options.map((opt, idx) => {
                const answered = pickedIndex !== null
                const isRight = idx === currentQuestion.correctIndex
                const isPicked = idx === pickedIndex
                const letter = ['A', 'B', 'C', 'D'][idx] ?? '?'
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => pickOption(idx)}
                    className={`option-btn flex w-full items-center gap-3 rounded-[18px] px-4 py-3 text-indigo ${
                      answered && isRight
                        ? 'option-correct'
                        : answered && isPicked && !isRight
                          ? 'option-incorrect'
                          : 'option-idle'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] font-display text-[15px] font-extrabold ${
                        answered && isRight
                          ? 'bg-indigo text-cream'
                          : answered && isPicked && !isRight
                            ? 'bg-navy text-cream'
                            : 'bg-indigo-soft text-indigo'
                      }`}
                    >
                      {answered && isRight ? '✓' : answered && isPicked && !isRight ? '✕' : letter}
                    </span>
                    <span className="flex-1 text-left text-[15px] font-semibold leading-5">{opt.text}</span>
                    {answered && (isRight || isPicked) && (
                      <span
                        className={`rounded-pill bg-white/75 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${
                          isRight ? 'text-indigo' : 'text-navy'
                        }`}
                      >
                        {isRight ? 'TAMA' : 'MALI'}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </Sheet>

      {celebrate && <ConfettiBurst />}
    </ScreenFrame>
  )
}
