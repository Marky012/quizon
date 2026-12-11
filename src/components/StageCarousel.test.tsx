import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StageCarousel, type CarouselCard } from '@/components/StageCarousel'

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

let host: HTMLDivElement
let root: Root

const CARDS: CarouselCard[] = [
  {
    id: 'map',
    label: 'Community Map',
    art: <span>Map</span>,
    description: 'Explore Barangay Quezon locations.',
    locked: false,
    done: false,
  },
  {
    id: 'pups',
    label: 'Pup Collection',
    art: <span>Pups</span>,
    description: 'Collect pups and pass checks.',
    locked: false,
    done: false,
  },
  {
    id: 'garage',
    label: 'Rescue Garage',
    art: <span>Garage</span>,
    description: 'Spend mission coins to unlock walls.',
    locked: false,
    done: false,
  },
  {
    id: 'records',
    label: 'Mission Records',
    art: <span>Records</span>,
    description: 'Check your reading scores.',
    locked: false,
    done: false,
  },
]

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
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

describe('StageCarousel dynamic labels & numbering', () => {
  it('shows number and label only for the focused card and updates dynamically on arrow and focus navigation', async () => {
    await act(async () => {
      root.render(<StageCarousel cards={CARDS} onOpen={vi.fn()} />)
    })

    const mobileBanner = () => host.querySelector('[data-mobile-stage-label]')!
    expect(mobileBanner()).toBeTruthy()
    expect(mobileBanner().textContent).toContain('1')
    expect(mobileBanner().textContent).toContain('Community Map')
    expect(mobileBanner().textContent).not.toContain('Pup Collection')
    expect(mobileBanner().textContent).not.toContain('Rescue Garage')
    expect(mobileBanner().textContent).not.toContain('Mission Records')

    const desktopLabels = Array.from(host.querySelectorAll('[data-card-label]'))
    expect(desktopLabels).toHaveLength(4)
    expect(desktopLabels[0]!.getAttribute('data-visible')).toBe('true')
    for (const idx of [1, 2, 3]) {
      expect(desktopLabels[idx]!.getAttribute('data-visible')).toBeNull()
      expect(desktopLabels[idx]!.className).toContain('opacity-0')
    }

    // Advance with Next arrow -> card 2 becomes focused
    const nextBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Next"]')!
    await act(async () => {
      nextBtn.click()
    })

    expect(mobileBanner().textContent).toContain('2')
    expect(mobileBanner().textContent).toContain('Pup Collection')
    const cardItems = Array.from(host.querySelectorAll('[data-card]'))
    expect(cardItems[1]!.getAttribute('data-active')).toBe('true')
    expect(desktopLabels[1]!.getAttribute('data-visible')).toBe('true')
    expect(desktopLabels[0]!.getAttribute('data-visible')).toBeNull()

    // Keyboard focus on card 4 (Mission Records) -> dynamically updates to 4 & Mission Records
    const cardButtons = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-card] button'))
    await act(async () => {
      cardButtons[3]!.focus()
    })

    expect(mobileBanner().textContent).toContain('4')
    expect(mobileBanner().textContent).toContain('Mission Records')
    expect(desktopLabels[3]!.getAttribute('data-visible')).toBe('true')
    expect(desktopLabels[1]!.getAttribute('data-visible')).toBeNull()
  })
})
