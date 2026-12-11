import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CommunityMap } from '@/screens/CommunityMap'
import { useGameStore } from '@/store/gameStore'

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  window.localStorage.clear()
  useGameStore.getState().resetGame()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => {
    root.unmount()
  })
  host.remove()
})

describe('CommunityMap floating pins', () => {
  it('places level numbers at bottom-center without diamond pointers and places checks at top-right when completed', async () => {
    const store = useGameStore.getState()
    const stageScore = { correct: 3, total: 3, independentCorrect: 3, hintsUsed: 0 }
    store.completeSessionStage(1, 'discussion', stageScore)
    store.completeSessionStage(1, 'easy', stageScore)
    store.completeSessionStage(1, 'medium', stageScore)
    store.completeSessionStage(1, 'hard', stageScore)

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/map']}>
          <CommunityMap />
        </MemoryRouter>,
      )
    })

    const mapSection = host.querySelector('section[aria-label="Barangay Quezon Community Map"]')!
    expect(mapSection).toBeTruthy()
    expect(mapSection.querySelectorAll('.rotate-45')).toHaveLength(0)

    const numberBadges = Array.from(mapSection.querySelectorAll('[data-pin-number]'))
    expect(numberBadges).toHaveLength(8)
    expect(numberBadges.map((el) => el.textContent?.trim())).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
    ])

    const checks = mapSection.querySelectorAll('[data-pin-check]')
    expect(checks).toHaveLength(1)
  })
})
