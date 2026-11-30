import { useState } from 'react'
import { CheckGlyph } from '@/components/LessonParts'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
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
  const back = useBack()
  const coins = useGameStore((s) => s.coins)
  const garage = useGameStore((s) => s.garage)
  const avatarId = useGameStore((s) => s.avatarId)
  const buyGarageWall = useGameStore((s) => s.buyGarageWall)
  const selectGarageWall = useGameStore((s) => s.selectGarageWall)
  const buyGarageItem = useGameStore((s) => s.buyGarageItem)
  const toggleGarageItem = useGameStore((s) => s.toggleGarageItem)

  const [tab, setTab] = useState<'walls' | 'items'>('walls')
  const [notice, setNotice] = useState<string | null>(null)

  const activeWall = GARAGE_WALL_BY_ID[garage.selectedWall] ?? GARAGE_WALLS[0]!
  const pup = PUP_BY_ID[avatarId] ?? SKILLS[0]!.pup

  function showNotice(msg: string) {
    setNotice(msg)
    window.setTimeout(() => setNotice(null), 2200)
  }

  return (
    <ScreenFrame
      title="Rescue Garage"
      subtitle="Customize your 2D station with mission coins"
      onBack={back}
      wide
      headerRight={
        <span
          aria-label={`${coins} coins`}
          className="rounded-pill bg-yellow px-3.5 py-1.5 font-display text-[15px] font-bold text-indigo shadow-[0_2px_0_0_rgb(26_43_76/0.15)]"
        >
          ● {coins}
        </span>
      }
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
              className="h-full w-full object-contain"
              decoding="async"
            />

            {GARAGE_ITEMS.filter((item) => garage.placedItems.includes(item.id)).map(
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
            <div className="pointer-events-none absolute bottom-[12%] left-[44%] z-20 w-[16%]">
              <PupAvatar pup={pup} size={96} state="happy" plain className="h-auto w-full" />
            </div>
          </div>
          <p className="mt-2 text-center text-[13px] font-bold text-navy/80">
            {activeWall.name} · {garage.placedItems.length} of {GARAGE_ITEMS.length} decorations placed
          </p>
        </section>

        {notice && (
          <p
            role="status"
            className="mx-auto w-full max-w-[560px] rounded-pill bg-indigo px-4 py-2 text-center text-[14px] font-bold text-yellow"
          >
            {notice}
          </p>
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
            Walls ({GARAGE_WALLS.length})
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
                    className="h-24 w-full rounded-[12px] bg-indigo-soft/25 object-contain p-1"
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
                        showNotice(`${wall.name} equipped!`)
                      } else if (buyGarageWall(wall.id, wall.cost)) {
                        play('unlock')
                        showNotice(`Unlocked ${wall.name}!`)
                      } else {
                        play('locked')
                        buzz(40)
                        showNotice(`Need ${wall.cost} coins — complete more missions!`)
                      }
                    }}
                    className={`btn-chunky w-full py-2.5 text-[14px] ${
                      equipped
                        ? 'bg-lime-soft text-indigo'
                        : unlocked
                          ? 'bg-turquoise text-on-turquoise'
                          : 'bg-yellow text-indigo'
                    }`}
                  >
                    {equipped ? '✓ Equipped' : unlocked ? 'Equip' : `Buy · ${wall.cost} coins`}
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
                      } else if (buyGarageItem(item.id, item.cost)) {
                        play('unlock')
                        showNotice(`Unlocked and placed ${item.name}!`)
                      } else {
                        play('locked')
                        buzz(40)
                        showNotice(`Need ${item.cost} coins — complete more missions!`)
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
                      `Buy · ${item.cost}`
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
