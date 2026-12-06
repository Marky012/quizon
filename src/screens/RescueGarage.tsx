import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinIcon, CoinPill } from '@/components/CoinPill'
import { CheckGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { StateFeedback } from '@/components/StateFeedback'
import { showToast } from '@/components/Toast'
import {
  GARAGE_ITEMS,
  GARAGE_WALLS,
  GARAGE_WALL_BY_ID,
} from '@/content/garage'
import { PUP_BY_ID, SKILLS } from '@/content/manifest'
import { buzz, play } from '@/lib/audio'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   RESCUE GARAGE - lightweight 2D station customization.
   ---------------------------------------------------------------------------
   Learners spend coins earned from Community Missions to unlock wall paints
   and 2D decorative pieces layered over the live preview canvas.
   =========================================================================== */

export function RescueGarage() {
  const navigate = useNavigate()
  const back = useBack()
  const coins = useGameStore((s) => s.coins)
  const garage = useGameStore((s) => s.garage)
  const avatarId = useGameStore((s) => s.avatarId)
  const buyGarageWall = useGameStore((s) => s.buyGarageWall)
  const selectGarageWall = useGameStore((s) => s.selectGarageWall)
  const buyGarageItem = useGameStore((s) => s.buyGarageItem)
  const toggleGarageItem = useGameStore((s) => s.toggleGarageItem)

  const [tab, setTab] = useState<'walls' | 'items'>('walls')

  const activeWall = GARAGE_WALL_BY_ID[garage.selectedWall] ?? GARAGE_WALLS[0]!
  const pup = PUP_BY_ID[avatarId] ?? SKILLS[0]!.pup
  const pupSpot = activeWall.pupPlacement ?? { left: '44%', bottom: '12%', width: '16%' }

  function showNotice(kind: 'success' | 'info', title: string, detail: string) {
    showToast(
      kind === 'success'
        ? {
            variant: 'success',
            title,
            reason: detail,
            reassurance: 'Saved to your Rescue Garage on this device.',
          }
        : {
            variant: 'locked',
            title,
            reason: detail,
            action: {
              label: 'Earn coins on Community Map',
              onClick: () => navigate('/map'),
            },
          },
    )
  }

  return (
    <ScreenFrame
      title="Rescue Garage"
      subtitle="Customize your 2D station with mission coins"
      onBack={back}
      wide
      headerRight={<CoinPill coins={coins} />}
    >
      <div className="flex flex-col gap-4">
        {/* Live 2D Garage Preview */}
        <section
          aria-label="Your Rescue Garage preview"
          className="card-cream relative mx-auto w-full max-w-[560px] overflow-hidden p-3"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-turquoise-soft/35">
            <img
              src={activeWall.image}
              alt={activeWall.name}
              className={
                activeWall.furnished
                  ? 'h-full w-full object-cover'
                  : 'h-full w-full object-contain'
              }
              decoding="async"
            />

            {!activeWall.furnished &&
              GARAGE_ITEMS.filter((item) => garage.placedItems.includes(item.id)).map(
                (item) => (
                  <img
                    key={item.id}
                    src={item.image}
                    alt={item.name}
                    style={{
                      left: item.placement.left,
                      top: item.placement.top,
                      width: item.placement.width,
                      zIndex: item.placement.zIndex,
                    }}
                    className="pointer-events-none absolute h-auto object-contain drop-shadow-[0_4px_4px_rgba(26,43,76,0.2)]"
                    decoding="async"
                  />
                ),
              )}

            {/* Learner's active pup inside the garage */}
            <div
              style={{ left: pupSpot.left, bottom: pupSpot.bottom, width: pupSpot.width }}
              className="pointer-events-none absolute z-20 drop-shadow-[0_4px_6px_rgba(26,43,76,0.22)]"
            >
              <PupAvatar pup={pup} size={96} state="happy" plain className="h-auto w-full" />
            </div>
          </div>
          <p className="mt-2 text-center text-[13px] font-bold text-navy/80">
            {activeWall.furnished
              ? `${activeWall.name} · Full furnished station theme`
              : `${activeWall.name} · ${garage.placedItems.length} of ${GARAGE_ITEMS.length} decorations placed`}
          </p>
        </section>

        {garage.placedItems.length === 0 && !activeWall.furnished && (
          <StateFeedback
            variant="empty"
            compact
            className="mx-auto w-full max-w-[560px]"
            title="Your garage has no decorations yet"
            reason="Decorations unlock with mission coins from Community Map levels."
            nextStep={
              coins >= 20
                ? 'Open the Decorations tab below to buy and place your first item!'
                : 'Finish a stage on the Community Map to earn more mission coins!'
            }
            action={
              coins >= 20 && tab === 'walls'
                ? {
                    label: 'Browse Decorations',
                    onClick: () => {
                      play('tap')
                      setTab('items')
                    },
                  }
                : {
                    label: 'Earn coins on Community Map',
                    onClick: () => navigate('/map'),
                  }
            }
          />
        )}

        {/* Shop Tabs */}
        <div className="mx-auto flex w-full max-w-[560px] gap-2">
          <button
            type="button"
            onClick={() => {
              play('tap')
              setTab('walls')
            }}
            className={`btn-chunky flex-1 py-3 text-[16px] ${
              tab === 'walls'
                ? 'bg-indigo text-cream'
                : 'bg-cream text-indigo ring-1 ring-navy/15'
            }`}
          >
            Walls & Themes ({GARAGE_WALLS.length})
          </button>
          <button
            type="button"
            onClick={() => {
              play('tap')
              setTab('items')
            }}
            className={`btn-chunky flex-1 py-3 text-[16px] ${
              tab === 'items'
                ? 'bg-indigo text-cream'
                : 'bg-cream text-indigo ring-1 ring-navy/15'
            }`}
          >
            Decorations ({GARAGE_ITEMS.length})
          </button>
        </div>

        {/* Walls Grid */}
        {tab === 'walls' && (
          <ul className="mx-auto grid w-full max-w-[560px] grid-cols-1 gap-3 sm:grid-cols-3">
            {GARAGE_WALLS.map((wall) => {
              const unlocked = garage.unlockedWalls.includes(wall.id)
              const equipped = garage.selectedWall === wall.id
              return (
                <li
                  key={wall.id}
                  className="card-cream flex flex-col justify-between gap-2.5 p-3 text-indigo"
                >
                  <img
                    src={wall.image}
                    alt={wall.name}
                    className={`h-24 w-full rounded-[12px] bg-indigo-soft/25 ${
                      wall.furnished ? 'object-cover' : 'object-contain p-1'
                    }`}
                  />
                  <div>
                    <p className="font-display text-[16px] font-bold leading-5">{wall.name}</p>
                    <p className="mt-0.5 text-[12px] leading-4 text-navy/75">{wall.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (equipped) return
                      if (unlocked) {
                        play('tap')
                        selectGarageWall(wall.id)
                        showNotice(
                          'success',
                          `${wall.name} equipped!`,
                          'Your Rescue Garage now shows this wall style.',
                        )
                      } else if (buyGarageWall(wall.id, wall.cost)) {
                        play('unlock')
                        showNotice(
                          'success',
                          `Unlocked ${wall.name}!`,
                          `Spent ${wall.cost} coins and equipped your new wall right away.`,
                        )
                      } else {
                        play('locked')
                        buzz(40)
                        showNotice(
                          'info',
                          `Need ${wall.cost - coins} more coins`,
                          `${wall.name} costs ${wall.cost} coins. Complete another stage on the Community Map to earn more!`,
                        )
                      }
                    }}
                    className={`btn-chunky flex w-full items-center justify-center gap-1.5 py-2.5 text-[14px] ${
                      equipped
                        ? 'bg-lime-soft text-indigo'
                        : unlocked
                          ? 'bg-turquoise text-on-turquoise'
                          : 'bg-yellow text-indigo'
                    }`}
                  >
                    {equipped ? (
                      '✓ Equipped'
                    ) : unlocked ? (
                      'Equip'
                    ) : (
                      <>
                        Buy · <CoinIcon className="h-4 w-4 shrink-0" /> {wall.cost}
                      </>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {/* Decorations Grid */}
        {tab === 'items' && (
          <ul className="mx-auto grid w-full max-w-[560px] grid-cols-2 gap-3 sm:grid-cols-3">
            {GARAGE_ITEMS.map((item) => {
              const unlocked = garage.unlockedItems.includes(item.id)
              const placed = garage.placedItems.includes(item.id)
              return (
                <li
                  key={item.id}
                  className="card-cream flex flex-col justify-between gap-2 p-3 text-indigo"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="mx-auto h-20 w-20 object-contain"
                  />
                  <div>
                    <p className="font-display text-[15px] font-bold leading-5">{item.name}</p>
                    <p className="mt-0.5 text-[12px] leading-4 text-navy/75">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (unlocked) {
                        play('tap')
                        toggleGarageItem(item.id)
                        showNotice(
                          'success',
                          placed ? `Removed ${item.name}` : `Placed ${item.name}!`,
                          placed
                            ? 'Stored back in your item shelf — you can place it again anytime.'
                            : activeWall.furnished
                              ? 'Saved! Switch to Cream, Blue, or Brick wall anytime to see custom decorations.'
                              : 'Now visible inside your Rescue Garage preview!',
                        )
                      } else if (buyGarageItem(item.id, item.cost)) {
                        play('unlock')
                        showNotice(
                          'success',
                          `Unlocked and placed ${item.name}!`,
                          activeWall.furnished
                            ? 'Saved! Switch to Cream, Blue, or Brick wall anytime to see custom decorations.'
                            : `Spent ${item.cost} coins — your new decoration is up in the garage.`,
                        )
                      } else {
                        play('locked')
                        buzz(40)
                        showNotice(
                          'info',
                          `Need ${item.cost - coins} more coins`,
                          `${item.name} costs ${item.cost} coins. Complete more reading missions to collect coins!`,
                        )
                      }
                    }}
                    className={`btn-chunky flex w-full items-center justify-center gap-1 py-2.5 text-[13px] ${
                      placed
                        ? 'bg-lime-soft text-indigo'
                        : unlocked
                          ? 'bg-turquoise text-on-turquoise'
                          : 'bg-yellow text-indigo'
                    }`}
                  >
                    {placed ? (
                      <>
                        <CheckGlyph className="h-4 w-4" /> Placed
                      </>
                    ) : unlocked ? (
                      'Place'
                    ) : (
                      <>
                        Buy · <CoinIcon className="h-4 w-4 shrink-0" /> {item.cost}
                      </>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </ScreenFrame>
  )
}
