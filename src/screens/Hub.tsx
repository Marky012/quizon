import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { PupBench } from '@/components/PupBench'
import { SettingsButton } from '@/components/SettingsButton'
import { StageArt } from '@/components/StageArt'
import { StageCarousel, type CarouselCard } from '@/components/StageCarousel'
import { PawGlyph, StarGlyph } from '@/components/LessonParts'
import { SKILLS } from '@/content/manifest'
import { TOTAL_GARAGE_UPGRADES } from '@/content/garage'
import { SESSION_SUMMARIES } from '@/content/sessions'
import { completedLevelsCount } from '@/logic/sessionProgression'
import { play, buzz } from '@/lib/audio'
import { prefetchForPath } from '@/lazyRoutes'
import { selectLatestActiveRun, useGameStore } from '@/store/gameStore'

/* ===========================================================================
   COMMUNITY HUB - the 4-card carousel, progress strip, and the pup bench.
   ---------------------------------------------------------------------------
   Displays the four core Community Hub features requested in SESSION-1.docx:
     1. Community Map    (/map)
     2. Pup Collection   (/pups)
     3. Rescue Garage    (/garage)
     4. Mission Records  (/record)
   =========================================================================== */

const PLAYABLE_LEVELS_COUNT = SESSION_SUMMARIES.filter((s) => s.playable).length

export function Hub() {
  const navigate = useNavigate()
  const nickname = useGameStore((s) => s.playerNickname)
  const coins = useGameStore((s) => s.coins)
  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const garage = useGameStore((s) => s.garage)
  const totals = useGameStore((s) => s.totals)
  const pupsEarned = useGameStore((s) => s.skills.filter((k) => k.pupEarned).length)
  const lastEarnedPupId = useGameStore((s) => s.lastEarnedSkillId)
  const consumePupCelebration = useGameStore((s) => s.consumePupCelebration)
  const latestActiveRun = useGameStore(selectLatestActiveRun)

  const levelsDone = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)
  const answered = totals.correct + totals.incorrect
  const garageUnlockedCount =
    garage.unlockedItems.length + Math.max(0, garage.unlockedWalls.length - 1)

  const [celebrate, setCelebrate] = useState<string | null>(null)
  useEffect(() => {
    if (!lastEarnedPupId) return
    setCelebrate(lastEarnedPupId)
  }, [lastEarnedPupId])

  useEffect(() => {
    if (!celebrate) return
    play('celebrate')
    const t = window.setTimeout(() => {
      setCelebrate(null)
      consumePupCelebration()
    }, 3400)
    return () => window.clearTimeout(t)
  }, [celebrate, consumePupCelebration])

  const cards: CarouselCard[] = [
    {
      id: 'map',
      label: 'Community Map',
      art: <StageArt stage="map" image="/assets/quest/hub-map.webp" />,
      description: 'Explore Barangay Quezon locations and play each reading mission.',
      locked: false,
      accent: 'var(--color-turquoise)',
      cta: 'Open map',
      done: levelsDone >= PLAYABLE_LEVELS_COUNT,
      progress: {
        value: levelsDone,
        total: PLAYABLE_LEVELS_COUNT,
        label: 'levels done',
      },
    },
    {
      id: 'pups',
      label: 'Pup Collection',
      art: <StageArt stage="pups" image="/assets/quest/hub-pups.webp" />,
      description: 'Collect pups and pass quick checks to activate their hint skills.',
      locked: false,
      accent: 'var(--color-lime)',
      cta: 'View pups',
      done: pupsEarned === SKILLS.length,
      progress: {
        value: pupsEarned,
        total: SKILLS.length,
        label: 'pups earned',
      },
    },
    {
      id: 'garage',
      label: 'Rescue Garage',
      art: <StageArt stage="garage" image="/assets/quest/hub-garage.webp" />,
      description: 'Spend mission coins to unlock walls and decorate your 2D station.',
      locked: false,
      accent: 'var(--color-violet)',
      cta: 'Customize',
      done: garageUnlockedCount >= TOTAL_GARAGE_UPGRADES,
      progress: {
        value: garageUnlockedCount,
        total: TOTAL_GARAGE_UPGRADES,
        label: `upgrades · ${coins} coins`,
      },
    },
    {
      id: 'records',
      label: 'Mission Records',
      art: <StageArt stage="records" image="/assets/quest/hub-records.webp" />,
      description: 'Check your reading scores, independent answers, and teacher sync.',
      locked: false,
      accent: 'var(--color-yellow)',
      cta: 'See records',
      done: false,
      progress:
        answered > 0
          ? { value: totals.correct, total: answered, label: 'answers correct' }
          : undefined,
    },
  ]

  const destination: Record<string, string> = {
    map: '/map',
    pups: '/pups',
    garage: '/garage',
    records: '/record',
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header
        className="sticky top-0 z-30 px-4"
        style={{
          paddingTop: 'max(clamp(10px,3vh,26px), env(safe-area-inset-top))',
          paddingBottom: 'clamp(4px,1.5vh,12px)',
        }}
      >
        <div className="mx-auto grid w-full max-w-4xl grid-cols-[48px_1fr_48px] items-center gap-2 sm:grid-cols-[72px_1fr_72px]">
          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute h-14 w-14 rounded-full bg-yellow/30 blur-xl sm:h-20 sm:w-20"
            />
            <img
              src="/assets/brand/quizon-logo.png"
              alt=""
              width={72}
              height={72}
              aria-hidden="true"
              className="relative h-12 w-12 shrink-0 drop-shadow-[0_3px_0_rgba(26,43,76,0.35)] sm:h-[72px] sm:w-[72px]"
            />
          </div>

          <p
            className="min-w-0 truncate text-center font-display text-[26px] leading-none tracking-tight sm:text-[56px] [@media(max-height:700px)]:sm:text-[40px]"
            style={{
              textShadow: '0 2px 0 var(--color-navy), 0 0 10px rgba(26,43,76,0.55)',
            }}
          >
            <span className="text-white">Quiz</span>
            <span className="text-[#e6b800]">On!</span>
          </p>

          <SettingsButton className="h-12 w-12 justify-self-end rounded-2xl [&_svg]:h-6 [&_svg]:w-6 sm:h-[72px] sm:w-[72px] sm:rounded-button sm:[&_svg]:h-9 sm:[&_svg]:w-9" />
        </div>
      </header>

      <main className="hub-scroll-fade mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:px-8 lg:py-7 [&>*:first-child]:mt-auto [&>*:last-child]:mb-auto [@media(max-height:700px)]:gap-2 [@media(max-height:700px)]:py-2">
        <section
          aria-label="Your progress at a glance"
          className="mx-auto flex w-full max-w-[600px] shrink-0 flex-col items-stretch gap-2.5 rounded-[22px] bg-indigo/80 px-3.5 py-3 text-cream shadow-[inset_0_1px_0_0_rgb(255_255_255/0.2),0_14px_26px_-16px_rgb(8_12_52/0.7)] ring-1 ring-white/15 backdrop-blur-md sm:flex-row sm:items-center sm:gap-3 sm:py-2.5 [@media(max-height:620px)]:hidden"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <img
              src="/assets/quest/cardo-welcome.webp"
              alt=""
              aria-hidden="true"
              width={48}
              height={48}
              className="h-11 w-11 shrink-0 rounded-[14px] bg-yellow object-contain p-0.5 shadow-[inset_0_-3px_0_0_rgb(26_43_76/0.15)]"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[19px] leading-6 text-white">
                Hi, <span className="text-yellow">{nickname || 'Reader'}</span>!
              </p>
              {latestActiveRun ? (
                <button
                  type="button"
                  onClick={() => {
                    play('tap')
                    navigate(`/level/${latestActiveRun.levelId}/${latestActiveRun.stageId}`)
                  }}
                  className="mt-0.5 inline-flex items-center gap-1 rounded-pill bg-turquoise px-2.5 py-0.5 text-[12px] font-extrabold text-on-turquoise shadow-xs hover:brightness-105"
                >
                  <span>
                    Resume Level {latestActiveRun.levelId} · Step {latestActiveRun.stepIndex + 1}/
                    {latestActiveRun.totalSteps}
                  </span>
                </button>
              ) : (
                <p className="text-[13px] leading-[1.35] text-cream/85">
                  Community Hub · Ready for your next mission?
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-white/12 pt-2.5 sm:flex sm:shrink-0 sm:items-center sm:justify-end sm:gap-1.5 sm:border-t-0 sm:pt-0">
            <CoinPill coins={coins} compact className="w-full justify-center py-1.5 sm:w-auto sm:py-1" />
            <span className="flex w-full items-center justify-center gap-1.5 rounded-pill bg-white/12 px-2.5 py-1.5 text-[13px] font-extrabold ring-1 ring-inset ring-white/15 tabular-nums sm:w-auto sm:gap-1 sm:py-1">
              <PawGlyph className="h-3.5 w-3.5 text-turquoise" />
              {pupsEarned}/{SKILLS.length}
            </span>
            <span className="flex w-full items-center justify-center gap-1.5 rounded-pill bg-white/12 px-2.5 py-1.5 text-[13px] font-extrabold ring-1 ring-inset ring-white/15 tabular-nums sm:w-auto sm:gap-1 sm:py-1">
              <StarGlyph className="h-3.5 w-3.5 text-yellow" />
              {levelsDone}/{PLAYABLE_LEVELS_COUNT}
            </span>
          </div>
        </section>

        <StageCarousel
          cards={cards}
          onOpen={(card) => {
            if (card.locked) {
              play('locked')
              buzz(40)
              return
            }
            play('tap')
            const to = destination[card.id]!
            navigate(to)
          }}
          onIntent={(card) => {
            if (!card.locked) prefetchForPath(destination[card.id]!)
          }}
        />
      </main>

      <PupBench />

      {celebrate && <ConfettiBurst />}
    </div>
  )
}
