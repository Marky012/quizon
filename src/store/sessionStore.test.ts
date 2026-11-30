import { beforeEach, describe, expect, it } from 'vitest'
import { LEVEL_COMPLETE_BONUS_COINS } from '@/logic/sessionProgression'
import { selectActivatedPups, useGameStore } from './gameStore'

describe('Community Hub & Session store actions', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useGameStore.getState().resetGame()
  })

  it('completes Level 1 stages in order, awards coins, and collects Max', () => {
    const store = useGameStore.getState()

    const r1 = store.completeSessionStage(1, 'discussion', {
      correct: 3,
      total: 3,
      independentCorrect: 3,
      hintsUsed: 0,
    })
    expect(r1.levelCompletedNow).toBe(false)
    expect(useGameStore.getState().sessionProgress[1]?.discussionDone).toBe(true)
    expect(useGameStore.getState().skills.find((k) => k.id === 'main-topic')?.lessonComplete).toBe(
      true,
    )

    store.completeSessionStage(1, 'easy', {
      correct: 4,
      total: 4,
      independentCorrect: 3,
      hintsUsed: 1,
    })
    store.completeSessionStage(1, 'medium', {
      correct: 4,
      total: 4,
      independentCorrect: 4,
      hintsUsed: 0,
    })
    const r4 = store.completeSessionStage(1, 'hard', {
      correct: 3,
      total: 3,
      independentCorrect: 3,
      hintsUsed: 0,
    })

    expect(r4.levelCompletedNow).toBe(true)
    expect(r4.earnedPupSkillId).toBe('main-topic')
    expect(r4.coinsEarned).toBeGreaterThanOrEqual(LEVEL_COMPLETE_BONUS_COINS)

    const s = useGameStore.getState()
    expect(s.coins).toBeGreaterThan(200)
    expect(s.skills.find((k) => k.id === 'main-topic')?.pupEarned).toBe(true)
    expect(s.lastEarnedSkillId).toBe('main-topic')
  })

  it('activates a collected pup and tracks session hint uses', () => {
    const s = useGameStore.getState()
    expect(selectActivatedPups(s)).toHaveLength(0)

    s.activatePup('main-topic')
    s.recordSessionHintUse('main-topic')

    const updated = useGameStore.getState()
    expect(selectActivatedPups(updated).map((k) => k.id)).toEqual(['main-topic'])
    expect(updated.skills.find((k) => k.id === 'main-topic')?.pupUses).toBe(1)
  })

  it('buys and equips Rescue Garage walls and items using earned coins', () => {
    useGameStore.setState({ coins: 120 })
    const s = useGameStore.getState()

    expect(s.buyGarageWall('brick', 100)).toBe(true)
    expect(useGameStore.getState().coins).toBe(20)
    expect(useGameStore.getState().garage.selectedWall).toBe('brick')

    // Not enough coins for 40-coin crate
    expect(s.buyGarageItem('box', 40)).toBe(false)
    expect(useGameStore.getState().garage.unlockedItems).toEqual([])

    useGameStore.setState({ coins: 50 })
    expect(useGameStore.getState().buyGarageItem('plant', 30)).toBe(true)
    expect(useGameStore.getState().garage.placedItems).toEqual(['plant'])

    useGameStore.getState().toggleGarageItem('plant')
    expect(useGameStore.getState().garage.placedItems).toEqual([])
  })

  it('resets sessionProgress, coins, pupActivated, and garage on resetGame', () => {
    useGameStore.setState({ coins: 500 })
    useGameStore.getState().activatePup('main-topic')
    useGameStore.getState().resetGame()

    const s = useGameStore.getState()
    expect(s.coins).toBe(0)
    expect(s.pupActivated).toEqual({})
    expect(s.garage.selectedWall).toBe('cream')
    expect(s.sessionProgress[1]?.discussionDone).toBe(false)
  })
})
