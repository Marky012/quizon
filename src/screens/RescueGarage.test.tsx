import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RescueGarage } from '@/screens/RescueGarage'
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

describe('RescueGarage preview', () => {
  it('renders placed decorations above furnished walls & themes (studio, wood, mint)', async () => {
    useGameStore.setState({
      garage: {
        unlockedWalls: ['cream', 'wood', 'mint', 'studio'],
        selectedWall: 'studio',
        unlockedItems: ['trophy', 'bunting'],
        placedItems: ['trophy', 'bunting'],
      },
    })

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/garage']}>
          <RescueGarage />
        </MemoryRouter>,
      )
    })

    const preview = host.querySelector('section[aria-label="Your Rescue Garage preview"]')!
    expect(preview).toBeTruthy()
    expect(preview.querySelector('img[alt="Junior Reporter Studio"]')).toBeTruthy()

    for (const alt of ['Golden Star Trophy', 'Reporter Bunting Banner']) {
      const img = preview.querySelector<HTMLImageElement>(`img[alt="${alt}"]`)
      expect(img, `${alt} should render over studio theme`).toBeTruthy()
      expect(Number(img?.style.zIndex)).toBeGreaterThanOrEqual(10)
    }

    for (const [wallId, wallName] of [
      ['wood', 'Honey-Wood Workshop'],
      ['mint', 'Mint Wainscot Workshop'],
    ] as const) {
      await act(async () => {
        useGameStore.getState().selectGarageWall(wallId)
      })
      expect(preview.querySelector(`img[alt="${wallName}"]`)).toBeTruthy()
      expect(preview.querySelector('img[alt="Golden Star Trophy"]')).toBeTruthy()
      expect(preview.querySelector('img[alt="Reporter Bunting Banner"]')).toBeTruthy()
    }
  })
})
