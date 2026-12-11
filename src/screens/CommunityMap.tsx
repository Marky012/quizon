import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { CheckGlyph, LockGlyph, StarGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { StateFeedback } from '@/components/StateFeedback'
import { PUP_BY_ID } from '@/content/manifest'
import { getSessionSummary, SESSION_SUMMARIES } from '@/content/sessions'
import type { SessionSummary } from '@/content/sessions/types'
import { prefetchForPath } from '@/lazyRoutes'
import { buzz, play } from '@/lib/audio'
import { searchItems, type SearchableItem } from '@/lib/fuzzySearch'
import { useReducedMotion } from '@/lib/useReducedMotion'
import {
  completedLevelsCount,
  isLevelComplete,
  isLevelUnlocked,
} from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'

interface SearchableLevel extends SearchableItem {
  summary: SessionSummary
}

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
  const reduced = useReducedMotion()
  const [lockedInfo, setLockedInfo] = useState<SessionSummary | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const playableCount = SESSION_SUMMARIES.filter((s) => s.playable).length
  const doneCount = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)

  const frontierLevelId = useMemo(() => {
    const nextOpen = SESSION_SUMMARIES.find(
      (s) =>
        s.playable &&
        isLevelUnlocked(s.id, sessionProgress, SESSION_SUMMARIES) &&
        !isLevelComplete(sessionProgress[s.id]),
    )
    return nextOpen?.id ?? null
  }, [sessionProgress])

  const searchableLevels = useMemo<SearchableLevel[]>(
    () =>
      SESSION_SUMMARIES.map((summary) => {
        const pupName = PUP_BY_ID[summary.rewardPupId]?.name ?? ''
        return {
          id: summary.id,
          title: summary.locationName,
          topic: summary.shortTopic,
          keywords: [
            `level ${summary.id}`,
            summary.competencyTitle,
            pupName,
            summary.playable ? 'open playable' : 'coming soon',
          ],
          summary,
        }
      }),
    [],
  )

  const searchResult = useMemo(
    () => searchItems(searchQuery, searchableLevels),
    [searchQuery, searchableLevels],
  )
  const visibleSummaries = searchResult.matches.map((m) => m.summary)

  const highestUnlockedPlayable = useMemo(() => {
    const unlocked = SESSION_SUMMARIES.filter(
      (s) => s.playable && isLevelUnlocked(s.id, sessionProgress, SESSION_SUMMARIES),
    )
    return unlocked[unlocked.length - 1] ?? SESSION_SUMMARIES[0]!
  }, [sessionProgress])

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
      headerRight={<CoinPill coins={coins} />}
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

          {SESSION_SUMMARIES.map((summary, idx) => {
            const lp = sessionProgress[summary.id]
            const unlocked = isLevelUnlocked(summary.id, sessionProgress, SESSION_SUMMARIES)
            const done = isLevelComplete(lp)
            const isFrontier = frontierLevelId === summary.id
            const stagger = reduced ? undefined : { animationDelay: `${idx * 220}ms` }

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
                className="group absolute -translate-x-1/2 -translate-y-[84%] flex flex-col items-center focus:outline-none"
              >
                {/* Floating pin badge hovering above the map pad */}
                <span
                  style={stagger}
                  className={`relative flex flex-col items-center transition-transform duration-150 group-hover:-translate-y-1.5 group-hover:scale-110 group-focus-visible:-translate-y-1.5 group-focus-visible:scale-110 group-active:translate-y-0.5 group-active:scale-95 ${
                    !reduced
                      ? unlocked && !done
                        ? 'map-pin-float-active'
                        : 'map-pin-float'
                      : ''
                  }`}
                >
                  {isFrontier && (
                    <span className="mb-0.5 rounded-pill border-2 border-indigo bg-yellow px-1.5 py-[1px] font-display text-[9px] font-extrabold leading-none tracking-wide text-indigo shadow-xs">
                      GO
                    </span>
                  )}

                  <span
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] font-display text-[17px] font-extrabold sm:h-12 sm:w-12 ${
                      done
                        ? 'border-indigo bg-lime text-indigo shadow-[0_4px_0_0_rgb(26_43_76/0.35)]'
                        : unlocked
                          ? 'border-indigo bg-yellow text-indigo ring-[3px] ring-turquoise/90 shadow-[0_4px_0_0_rgb(26_43_76/0.35)]'
                          : summary.playable
                            ? 'border-indigo/65 bg-cream text-indigo shadow-[0_3px_0_0_rgb(26_43_76/0.25)]'
                            : 'border-navy/40 bg-cream/95 text-navy/75 shadow-[0_3px_0_0_rgb(26_43_76/0.2)]'
                    }`}
                  >
                    {summary.badgeImage ? (
                      <>
                        <img
                          src={summary.badgeImage}
                          alt=""
                          aria-hidden="true"
                          className={`h-full w-full rounded-full object-cover ${
                            !unlocked ? 'grayscale opacity-55' : ''
                          }`}
                          decoding="async"
                        />
                        {!unlocked && (
                          <LockGlyph className="absolute h-4 w-4 text-indigo drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]" />
                        )}
                        {done && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-indigo bg-lime text-indigo"
                          >
                            <CheckGlyph className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Top gloss sheen */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1 left-2 right-2 h-2 rounded-full bg-white/45"
                        />

                        {done ? (
                          <CheckGlyph className="relative h-5 w-5" />
                        ) : unlocked ? (
                          <span className="relative">{summary.id}</span>
                        ) : (
                          <LockGlyph className="relative h-4 w-4" />
                        )}
                      </>
                    )}

                    {/* Number corner chip on badge, completed, and locked pins so level order stays readable */}
                    {(summary.badgeImage || done || !unlocked) && (
                      <span
                        aria-hidden="true"
                        className={`absolute -top-1 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full border-2 px-1 font-display text-[10px] font-extrabold leading-none ${
                          done
                            ? 'border-indigo bg-lime text-indigo'
                            : unlocked
                              ? 'border-indigo bg-yellow text-indigo'
                              : summary.playable
                                ? 'border-indigo/65 bg-yellow-soft text-indigo'
                                : 'border-navy/40 bg-cream text-navy/75'
                        }`}
                      >
                        {summary.id}
                      </span>
                    )}
                  </span>

                  {/* Pin pointer triangle pointing down to the map pad */}
                  <span
                    aria-hidden="true"
                    className={`-mt-1.5 h-2.5 w-2.5 rotate-45 border-r-[2.5px] border-b-[2.5px] ${
                      done
                        ? 'border-indigo bg-lime'
                        : unlocked
                          ? 'border-indigo bg-yellow'
                          : summary.playable
                            ? 'border-indigo/65 bg-cream'
                            : 'border-navy/40 bg-cream/95'
                    }`}
                  />
                </span>

                {/* Ground anchor on the tan pad: beacon halo + synced shadow */}
                <span aria-hidden="true" className="relative mt-1 flex items-center justify-center">
                  {isFrontier && !reduced && (
                    <span className="map-pin-halo absolute h-6 w-12 rounded-full border-2 border-turquoise bg-turquoise/30" />
                  )}
                  <span
                    style={stagger}
                    className={`block h-2.5 w-8 rounded-full bg-indigo/35 blur-[1.5px] ${
                      !reduced
                        ? unlocked && !done
                          ? 'map-pin-shadow-active'
                          : 'map-pin-shadow'
                        : ''
                    }`}
                  />
                </span>
              </button>
            )
          })}
        </section>

        {/* Accessible 8-Level Mission Cards + Fuzzy Search */}
        <section aria-label="All Community Levels">
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-[20px] text-indigo">
              Barangay Quezon Missions
            </h2>
            <div className="relative w-full sm:max-w-[290px]">
              <label htmlFor="map-mission-search" className="sr-only">
                Search community missions
              </label>
              <input
                id="map-mission-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location, topic, or pup…"
                className="w-full rounded-pill border-2 border-indigo/15 bg-cream py-2 pr-9 pl-4 text-[14px] font-semibold text-indigo placeholder:text-navy/50 focus:border-turquoise focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-indigo-soft text-[13px] font-extrabold text-indigo hover:bg-turquoise-soft"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {visibleSummaries.length === 0 ? (
            <div className="card-cream flex flex-col gap-3 border-2 border-indigo/15 p-4 text-indigo">
              <div>
                <p className="font-display text-[18px] font-bold">
                  No missions matched &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <p className="mt-0.5 text-[14px] text-navy/80">
                  Check the spelling or pick a quick topic below.
                </p>
              </div>

              {searchResult.didYouMean && (
                <button
                  type="button"
                  onClick={() => {
                    play('tap')
                    setSearchQuery(searchResult.didYouMean!)
                  }}
                  className="btn-chunky w-full bg-yellow py-3 text-[15px] text-indigo"
                >
                  Did you mean &ldquo;{searchResult.didYouMean}&rdquo;?
                </button>
              )}

              <div>
                <p className="mb-1.5 text-[12px] font-extrabold uppercase tracking-wider text-navy/70">
                  Try searching for
                </p>
                <div className="flex flex-wrap gap-2">
                  {searchResult.suggestedQueries.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        play('tap')
                        setSearchQuery(chip)
                      }}
                      className="rounded-pill border-2 border-indigo/15 bg-turquoise-soft px-3 py-1.5 text-[13px] font-bold text-indigo hover:border-turquoise"
                    >
                      {chip}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      play('tap')
                      setSearchQuery('')
                    }}
                    className="rounded-pill bg-indigo-soft px-3 py-1.5 text-[13px] font-bold text-indigo"
                  >
                    Show all 8 missions
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleSummaries.map((summary) => {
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
                    {summary.badgeImage ? (
                      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                        <img
                          src={summary.badgeImage}
                          alt=""
                          aria-hidden="true"
                          className={`h-12 w-12 rounded-full border-2 object-cover ${
                            done
                              ? 'border-lime'
                              : unlocked
                                ? 'border-yellow'
                                : 'border-navy/25 grayscale opacity-60'
                          }`}
                          decoding="async"
                        />
                        {!unlocked && (
                          <LockGlyph className="absolute h-4 w-4 text-indigo drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]" />
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 px-1 font-display text-[10px] font-extrabold leading-none ${
                            done
                              ? 'border-indigo bg-lime text-indigo'
                              : unlocked
                                ? 'border-indigo bg-yellow text-indigo'
                                : 'border-navy/35 bg-cream text-navy/75'
                          }`}
                        >
                          {done ? <CheckGlyph className="h-3 w-3" /> : summary.id}
                        </span>
                      </span>
                    ) : (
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
                    )}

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
          )}
        </section>
      </div>

      <Sheet
        open={lockedInfo !== null}
        onClose={() => setLockedInfo(null)}
        title={lockedInfo ? `Level ${lockedInfo.id}: ${lockedInfo.locationName}` : 'Locked'}
      >
        {lockedInfo && (() => {
          const prevSummary =
            lockedInfo.playable && lockedInfo.id > 1
              ? getSessionSummary(lockedInfo.id - 1)
              : null
          const targetLevel =
            prevSummary &&
            isLevelUnlocked(prevSummary.id, sessionProgress, SESSION_SUMMARIES)
              ? prevSummary
              : highestUnlockedPlayable

          return (
            <StateFeedback
              variant="locked"
              compact
              title={
                !lockedInfo.playable
                  ? 'This mission is coming soon!'
                  : `Finish Level ${lockedInfo.id - 1} first`
              }
              reason={
                !lockedInfo.playable
                  ? 'Sessions 6–8 will unlock here once your teachers finish adding the next community stories.'
                  : `To unlock ${lockedInfo.locationName}, finish Discussion, Easy, Medium, and Hard in Level ${lockedInfo.id - 1} first.`
              }
              nextStep={`Jump straight to Level ${targetLevel.id}: ${targetLevel.locationName} to keep unlocking the map!`}
              action={{
                label: `Go to Level ${targetLevel.id}: ${targetLevel.locationName}`,
                onClick: () => {
                  setLockedInfo(null)
                  navigate(`/level/${targetLevel.id}`)
                },
              }}
              secondaryAction={{
                label: 'Stay on Map',
                tone: 'soft',
                onClick: () => setLockedInfo(null),
              }}
            />
          )
        })()}
      </Sheet>
    </ScreenFrame>
  )
}
