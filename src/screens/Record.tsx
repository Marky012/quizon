import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { CheckGlyph, LockGlyph, PawGlyph, StarGlyph } from '@/components/LessonParts'
import { ProgressBar, ScreenFrame, useBack } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { SkillSymbol } from '@/components/SkillSymbol'
import { StateFeedback } from '@/components/StateFeedback'
import { SyncBadge } from '@/components/SyncBadge'
import { FEATURES } from '@/constants/features'
import { SKILLS } from '@/content/manifest'
import { SESSION_SUMMARIES } from '@/content/sessions'
import { TIER_ORDER, WORLD } from '@/content/world'
import { play } from '@/lib/audio'
import { attemptsLeft, bestScore, isPassing } from '@/logic/scoring'
import {
  completedLevelsCount,
  completedStagesCount,
  isLevelComplete,
  isLevelUnlocked,
} from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'
import { syncNow } from '@/sync/manager'

/* ===========================================================================
   THE RECORD - what the learner sees, and what the teacher dashboard reads.

   A real <table> rather than a grid of cards: the columns are the point, and a
   table keeps them aligned at every width.

   EIGHT ROWS, ONE PER SKILL, because the whole point of the product is that a
   teacher can see which of the eight things a learner needs help with. A single
   overall percentage tells them nothing they can act on.

   NO NAMES ANYWHERE ON THIS PAGE, and no learner code either. The code is
   still generated for the sync record, but it is not shown here.
   =========================================================================== */

type RecordView = 'all' | 'missions' | 'skills'

export function Record() {
  const navigate = useNavigate()
  const back = useBack()
  const [syncInfoOpen, setSyncInfoOpen] = useState(false)
  const [view, setView] = useState<RecordView>('all')

  const skills = useGameStore((s) => s.skills)
  const pupActivated = useGameStore((s) => s.pupActivated)
  const tiers = useGameStore((s) => s.tiers)
  const missed = useGameStore((s) => s.skillMissedCount)
  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const coins = useGameStore((s) => s.coins)
  const classCode = useGameStore((s) => s.classCode)

  const playableSummaries = useMemo(
    () => SESSION_SUMMARIES.filter((s) => s.playable),
    [],
  )
  const playableCount = playableSummaries.length
  const levelsDone = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)
  const totalStages = playableCount * 4
  const stagesDone = Math.min(totalStages, completedStagesCount(sessionProgress))

  const rows = useMemo(
    () =>
      SKILLS.map((skill) => {
        const state = skills.find((k) => k.id === skill.id)
        const review = missed[skill.name] ?? 0
        const earned = state?.pupEarned ?? false
        const activated = earned && Boolean(pupActivated[skill.id])
        const preTest = state?.bestPreTestScore ?? 0
        return {
          skill,
          earned,
          activated,
          uses: state?.pupUses ?? 0,
          preTest: preTest > 0 || earned ? preTest : null,
          review,
        }
      }),
    [skills, pupActivated, missed],
  )

  const totalReview = Object.values(missed).reduce((a, b) => a + b, 0)
  const reviewList = useMemo(
    () =>
      rows
        .filter((r) => r.review > 0)
        .sort((a, b) => b.review - a.review)
        .slice(0, 3),
    [rows],
  )

  const earnedTotal = rows.filter((r) => r.earned).length
  const scoredChecks = rows.filter((r) => r.preTest !== null)
  const avgCheck = scoredChecks.length
    ? Math.round(scoredChecks.reduce((a, r) => a + (r.preTest ?? 0), 0) / scoredChecks.length)
    : null

  const missionTotals = useMemo(() => {
    let independent = 0
    let answered = 0
    for (const s of playableSummaries) {
      const lp = sessionProgress[s.id]
      if (!lp) continue
      independent +=
        lp.easy.independentCorrect + lp.medium.independentCorrect + lp.hard.independentCorrect
      answered += lp.easy.totalAnswered + lp.medium.totalAnswered + lp.hard.totalAnswered
    }
    return { independent, answered }
  }, [playableSummaries, sessionProgress])

  const independentRate =
    missionTotals.answered > 0
      ? Math.round((missionTotals.independent / missionTotals.answered) * 100)
      : avgCheck

  const totalTrailAttempts = useMemo(
    () =>
      TIER_ORDER.reduce((sum, id) => sum + (tiers[id]?.attempts.length ?? 0), 0),
    [tiers],
  )

  const hasAnyMissionProgress = stagesDone > 0

  const pctOf = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) : 0)
  const kpiTiles: {
    label: string
    value: string
    accent: string
    track: string
    icon: ReactNode
    pct: number | null
    note: string
  }[] = [
    {
      label: 'Missions Done',
      value: `${levelsDone}/${playableCount}`,
      accent: 'bg-turquoise',
      track: 'bg-turquoise-soft',
      icon: <StarGlyph className="h-5 w-5 text-indigo" filled />,
      pct: pctOf(levelsDone, playableCount),
      note: levelsDone === playableCount ? 'All missions done!' : 'Keep exploring',
    },
    {
      label: 'Pups Earned',
      value: `${earnedTotal}/${rows.length}`,
      accent: 'bg-lime',
      track: 'bg-lime-soft',
      icon: <PawGlyph className="h-5 w-5 text-indigo" />,
      pct: pctOf(earnedTotal, rows.length),
      note: earnedTotal === rows.length ? 'Full pack!' : 'More pups to find',
    },
    {
      label: 'Independent',
      value: independentRate === null ? '—' : `${independentRate}%`,
      accent: 'bg-yellow',
      track: 'bg-yellow-soft',
      icon: <CheckGlyph className="h-5 w-5 text-indigo" />,
      pct: independentRate,
      note: independentRate === null ? 'No answers yet' : 'Answered without hints',
    },
    {
      label: 'To Review',
      value: String(totalReview),
      accent: totalReview > 0 ? 'bg-coral' : 'bg-lime',
      track: totalReview > 0 ? 'bg-coral-soft' : 'bg-lime-soft',
      icon:
        totalReview > 0 ? (
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-indigo"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        ) : (
          <CheckGlyph className="h-5 w-5 text-indigo" />
        ),
      pct: null,
      note: totalReview > 0 ? 'Practice these next' : 'All clear!',
    },
  ]

  return (
    <ScreenFrame
      title="My reading record"
      subtitle={`${levelsDone} of ${playableCount} missions done · ${earnedTotal} of ${rows.length} pups`}
      onBack={back}
      wide
      headerRight={<CoinPill coins={coins} />}
      bar={
        <>
          <button
            type="button"
            onClick={() => {
              play('tap')
              navigate('/hub')
            }}
            className="btn-chunky flex-1 bg-indigo-soft py-3.5 text-[16px] text-indigo"
          >
            Community Hub
          </button>
          <button
            type="button"
            onClick={() => {
              play('tap')
              if (FEATURES.teacherSync) {
                void syncNow()
              } else {
                setSyncInfoOpen(true)
              }
            }}
            className="btn-chunky flex flex-1 items-center justify-center gap-2 bg-turquoise py-3.5 text-[16px] text-on-turquoise"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 16V4" />
              <path d="M7 9l5-5 5 5" />
              <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>
            Sync record
          </button>
        </>
      }
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        {/* Hero Progress Banner */}
        <section className="hero-surface flex flex-col gap-3.5 p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-white/15 p-1.5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.25)]">
              <img
                src="/assets/quest/hub-records.webp"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
                decoding="async"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-pill bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-yellow">
                Junior Reporter Log
              </span>
              <h2 className="mt-1 font-display text-[21px] font-bold leading-6 text-cream">
                Mission Progress
              </h2>
              <p className="mt-0.5 text-[13px] font-semibold leading-5 text-cream/85 tabular-nums">
                {stagesDone} of {totalStages} mission steps completed across Barangay Quezon
              </p>
            </div>
          </div>

          <ProgressBar
            value={stagesDone}
            max={totalStages}
            label="Overall community mission progress"
          />

          {classCode && FEATURES.teacherSync ? (
            <div className="rounded-[14px] bg-cream/95 px-3 py-2 text-indigo">
              <SyncBadge />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold text-cream/90">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-lime px-3 py-1 text-[12px] font-extrabold text-indigo">
                <CheckGlyph className="h-3.5 w-3.5" />
                Saved safely on this device
              </span>
              <span className="text-cream/80">
                Your teacher will see this record once synced.
              </span>
            </div>
          )}
        </section>

        {/* 4-KPI Summary Strip */}
        <ul aria-label="Record highlights" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {kpiTiles.map((t) => (
            <li
              key={t.label}
              className="card-cream relative flex flex-col gap-2 overflow-hidden rounded-[20px] px-3 pb-3 pt-4"
            >
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${t.accent}`} />
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${t.accent} shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]`}
                >
                  {t.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[22px] font-bold leading-6 text-indigo tabular-nums">
                    {t.value}
                  </p>
                  <p className="truncate text-[12px] font-extrabold leading-4 text-navy/80">
                    {t.label}
                  </p>
                </div>
              </div>
              {t.pct !== null ? (
                <div
                  role="progressbar"
                  aria-label={`${t.label} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={t.pct}
                  className={`h-2 w-full overflow-hidden rounded-pill ${t.track}`}
                >
                  <div
                    className={`h-full rounded-pill ${t.accent} transition-[width] duration-500 motion-reduce:transition-none`}
                    style={{ width: `${t.pct}%` }}
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className={`h-2 w-full rounded-pill ${totalReview === 0 ? t.accent : t.track}`}
                />
              )}
              <p className="text-[11px] font-bold leading-4 text-navy/65">{t.note}</p>
            </li>
          ))}
        </ul>

        {/* Empty State (State 1) */}
        {!hasAnyMissionProgress && earnedTotal === 0 && totalTrailAttempts === 0 && (
          <StateFeedback
            variant="empty"
            compact
            title="Your mission record is waiting for your first stop"
            reason="Scores and badges appear here as soon as you finish your first discussion or activity on the Community Map."
            nextStep="Start Level 1: Maricangcang Lake with Cardo to record your first progress check!"
            action={{
              label: 'Start Level 1',
              onClick: () => navigate('/level/1'),
            }}
          />
        )}

        {/* Segmented Filter Tabs (reduces visual load on small phones) */}
        <div role="tablist" aria-label="Record sections" className="grid grid-cols-3 gap-2">
          {(
            [
              ['all', 'All'],
              ['missions', 'Missions'],
              ['skills', 'Skills'],
            ] as const
          ).map(([id, label]) => {
            const active = view === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  play('tap')
                  setView(id)
                }}
                className={`btn-chunky py-2.5 text-[15px] ${
                  active
                    ? 'bg-indigo text-cream'
                    : 'bg-cream text-indigo ring-1 ring-navy/15'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Community Missions Breakdown */}
        {(view === 'all' || view === 'missions') && (
          <section className="card-cream rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-navy/10 pb-2.5">
              <div>
                <h2 className="font-display text-[20px] font-bold text-indigo">
                  Community Missions
                </h2>
                <p className="text-[13px] font-semibold text-navy/75">
                  Tap any open mission to continue or improve your score
                </p>
              </div>
              <span className="rounded-pill bg-turquoise-soft px-3 py-1 text-[12px] font-extrabold text-indigo tabular-nums">
                {levelsDone}/{playableCount} complete
              </span>
            </div>

            <ul className="flex flex-col gap-2.5">
              {playableSummaries.map((summary) => {
                const lp = sessionProgress[summary.id]
                const unlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
                const done = isLevelComplete(lp)
                const indep =
                  (lp?.easy.independentCorrect ?? 0) +
                  (lp?.medium.independentCorrect ?? 0) +
                  (lp?.hard.independentCorrect ?? 0)
                const totalAns =
                  (lp?.easy.totalAnswered ?? 0) +
                  (lp?.medium.totalAnswered ?? 0) +
                  (lp?.hard.totalAnswered ?? 0)
                const hints =
                  (lp?.easy.hintsUsed ?? 0) +
                  (lp?.medium.hintsUsed ?? 0) +
                  (lp?.hard.hintsUsed ?? 0)

                return (
                  <li
                    key={summary.id}
                    className={`flex flex-col gap-2.5 rounded-[18px] border-2 p-3 sm:flex-row sm:items-center sm:justify-between ${
                      done
                        ? 'border-lime bg-lime-soft/35'
                        : unlocked
                          ? 'border-indigo/15 bg-white/80'
                          : 'border-navy/10 bg-indigo-soft/35'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] font-display text-[17px] font-extrabold ${
                          done
                            ? 'bg-lime text-indigo'
                            : unlocked
                              ? 'bg-yellow text-indigo'
                              : 'bg-navy/15 text-navy/70'
                        }`}
                      >
                        {done ? (
                          <CheckGlyph className="h-5 w-5" />
                        ) : unlocked ? (
                          summary.id
                        ) : (
                          <LockGlyph className="h-4 w-4" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[16px] font-bold leading-5 text-indigo">
                          Level {summary.id}: {summary.locationName}
                        </p>
                        <p className="mt-0.5 text-[12px] font-semibold text-navy/75">
                          {summary.shortTopic} ·{' '}
                          {done
                            ? 'Completed'
                            : lp?.discussionDone
                              ? 'In progress'
                              : unlocked
                                ? 'Ready to start'
                                : `Finish Level ${summary.id - 1} first`}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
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
                                  : 'bg-indigo-soft/70 text-navy/65'
                              }`}
                            >
                              {ok ? '✓ ' : ''}
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                      <div className="text-left text-[12px] font-bold text-indigo tabular-nums sm:text-right">
                        {totalAns > 0 ? (
                          <>
                            <span className="block">{indep}/{totalAns} independent</span>
                            <span className="block text-navy/70">
                              {hints} pup hint{hints === 1 ? '' : 's'}
                            </span>
                          </>
                        ) : (
                          <span className="text-navy/60">Not attempted</span>
                        )}
                      </div>

                      {unlocked && (
                        <button
                          type="button"
                          onClick={() => {
                            play('tap')
                            navigate(`/level/${summary.id}`)
                          }}
                          className={`btn-chunky shrink-0 px-3.5 py-2 text-[13px] ${
                            done
                              ? 'bg-indigo-soft text-indigo'
                              : 'bg-turquoise text-on-turquoise'
                          }`}
                        >
                          {done ? 'Replay' : lp?.discussionDone ? 'Continue' : 'Start'}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* 8-Skill Mastery Table (semantic <table> kept for alignment + assistive tech) */}
        {(view === 'all' || view === 'skills') && (
          <>
            <section className="card-cream rounded-[24px] p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-navy/10 pb-2.5">
                <div>
                  <h2 className="font-display text-[20px] font-bold text-indigo">
                    Reading Skills Mastery
                  </h2>
                  <p className="text-[13px] font-semibold text-navy/75">
                    All 8 comprehension skills tracked for your teacher
                  </p>
                </div>
                <span className="rounded-pill bg-lime-soft px-3 py-1 text-[12px] font-extrabold text-indigo tabular-nums">
                  {earnedTotal}/{rows.length} pups collected
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[300px] border-collapse text-left">
                  <caption className="sr-only">
                    Reading record: one row per reading skill, showing whether the helper is
                    earned, how often it was called, and how many items need review.
                  </caption>
                  <thead>
                    <tr className="border-b-2 border-navy/20">
                      <th
                        scope="col"
                        className="px-1.5 py-2 text-[11px] font-extrabold uppercase tracking-wide text-navy/80 sm:text-xs"
                      >
                        Skill
                      </th>
                      <th
                        scope="col"
                        className="px-1.5 py-2 text-right text-[11px] font-extrabold uppercase leading-3 tracking-wide text-navy/80 sm:px-2 sm:text-xs"
                      >
                        Skill check
                      </th>
                      <th
                        scope="col"
                        className="px-1.5 py-2 text-right text-[11px] font-extrabold uppercase leading-3 tracking-wide text-navy/80 sm:px-2 sm:text-xs"
                      >
                        Called
                      </th>
                      <th
                        scope="col"
                        className="px-1.5 py-2 text-right text-[11px] font-extrabold uppercase leading-3 tracking-wide text-navy/80 sm:px-2 sm:text-xs"
                      >
                        Review
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ skill, earned, activated, uses, preTest, review }) => (
                      <tr
                        key={skill.id}
                        className="border-b border-navy/12 align-middle even:bg-indigo-soft/20"
                      >
                        <th scope="row" className="py-2.5 pr-2 text-[14px] font-bold text-indigo sm:text-[15px]">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-indigo-soft/75">
                              <SkillSymbol id={skill.symbol} size={18} />
                            </span>
                            <div className="min-w-0">
                              <span className="block leading-5">{skill.name}</span>
                              <span className="block text-[11px] font-bold text-navy/65">
                                {activated
                                  ? `${skill.pup.name} active`
                                  : earned
                                    ? `${skill.pup.name} collected`
                                    : `${skill.pup.name} locked`}
                              </span>
                            </div>
                          </div>
                        </th>
                        <td className="px-1.5 py-2.5 text-right tabular-nums sm:px-2">
                          {preTest === null ? (
                            <span className="text-[14px] font-bold text-navy/45">—</span>
                          ) : (
                            <span
                              className={`inline-block rounded-pill px-2.5 py-0.5 text-[12px] font-extrabold ${
                                preTest >= 100
                                  ? 'bg-lime-soft text-indigo'
                                  : 'bg-yellow-soft text-indigo'
                              }`}
                            >
                              {Math.round(preTest)}%
                            </span>
                          )}
                        </td>
                        <td className="px-1.5 py-2.5 text-right tabular-nums sm:px-2">
                          <span className="inline-block rounded-pill bg-indigo-soft/65 px-2 py-0.5 text-[12px] font-bold text-indigo">
                            {uses}×
                          </span>
                        </td>
                        <td className="px-1.5 py-2.5 text-right tabular-nums sm:px-2">
                          {review > 0 ? (
                            <span className="inline-block rounded-pill bg-coral-soft px-2.5 py-0.5 text-[12px] font-extrabold text-navy">
                              {review}
                            </span>
                          ) : earned ? (
                            <span className="inline-block rounded-pill bg-lime-soft px-2 py-0.5 text-[12px] font-extrabold text-indigo">
                              ✓
                            </span>
                          ) : (
                            <span className="text-[14px] font-bold text-navy/45">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Review Focus Card */}
            {totalReview === 0 ? (
              <section className="card-cream flex items-center gap-3 rounded-[24px] p-4 text-indigo sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-lime text-indigo">
                  <CheckGlyph className="h-5 w-5" />
                </span>
                <p className="text-[14px] font-bold leading-5">
                  Nothing needs reviewing yet — keep reading carefully on the Community Map!
                </p>
              </section>
            ) : (
              <section className="card-cream flex flex-col gap-3 rounded-[24px] p-4 text-indigo sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy/10 pb-2.5">
                  <div>
                    <h2 className="font-display text-[20px] font-bold text-indigo">
                      Skills to review next
                    </h2>
                    <p className="text-[13px] font-semibold text-navy/75">
                      Practicing these skills will boost your independent rate
                    </p>
                  </div>
                  <span className="rounded-pill bg-coral-soft px-3 py-1 text-[12px] font-extrabold text-navy tabular-nums">
                    {totalReview} missed
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {reviewList.map(({ skill, review }) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-pill border border-coral bg-coral-soft px-3 py-1 text-[12px] font-extrabold text-navy"
                    >
                      <SkillSymbol id={skill.symbol} size={14} />
                      {skill.name}: {review}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    play('tap')
                    navigate('/map')
                  }}
                  className="btn-chunky w-full bg-yellow py-3 text-[15px] text-indigo"
                >
                  Practice on Community Map
                </button>
              </section>
            )}

            {/* Reading Trail Checks (Legacy Tiers) */}
            <section className="card-cream rounded-[24px] p-4 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="font-display text-[19px] font-bold text-indigo">
                  Reading Trail Checks
                </h2>
                <span className="text-[12px] font-bold text-navy/70">Bonus practice</span>
              </div>
              <ul className="flex flex-col gap-2">
                {TIER_ORDER.map((id) => {
                  const state = tiers[id]
                  if (!state) return null
                  const best = bestScore(state.attempts)
                  const passed = isPassing(best)
                  const left = attemptsLeft(state.attempts)
                  const label = WORLD.tiers[id]?.name ?? state.id
                  return (
                    <li
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-navy/10 bg-white/75 px-3 py-2.5"
                    >
                      <span className="font-display text-[15px] font-bold text-indigo">
                        {label}
                      </span>
                      <span
                        className={`rounded-pill px-2.5 py-0.5 text-[12px] font-extrabold tabular-nums ${
                          state.attempts.length === 0
                            ? 'bg-indigo-soft/65 text-navy/70'
                            : passed
                              ? 'bg-lime-soft text-indigo'
                              : 'bg-yellow-soft text-indigo'
                        }`}
                      >
                        {state.attempts.length === 0
                          ? 'Not attempted'
                          : `${best}% · ${state.attempts.length} of 3 used${
                              passed ? ' · Passed' : `, ${left} left`
                            }`}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}
      </div>

      <Sheet
        open={syncInfoOpen}
        onClose={() => setSyncInfoOpen(false)}
        title="Sync is coming soon"
      >
        <StateFeedback
          variant="success"
          compact
          badgeLabel="Offline safe"
          title="Your reading record is saved here"
          reason="Every completed mission, pup badge, and score is stored safely on this device right now."
          reassurance="Nothing is lost when you close the app or go offline."
          nextStep="Soon, your teacher will give you a class code in Settings so your progress syncs automatically."
          action={{
            label: 'Got it',
            onClick: () => setSyncInfoOpen(false),
          }}
        />
      </Sheet>
    </ScreenFrame>
  )
}
