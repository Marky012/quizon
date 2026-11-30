import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Sheet } from '@/components/Sheet'

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  document.body.style.overflow = ''
})

afterEach(async () => {
  await act(async () => {
    root.unmount()
  })
  host.remove()
  document.body.style.overflow = ''
})

describe('Sheet drawer', () => {
  it('portals to document.body and closes on Close button, backdrop, and Escape', async () => {
    const onClose = vi.fn()
    await act(async () => {
      root.render(
        <Sheet open onClose={onClose} title="Helper Drawer">
          <button type="button">Inside action</button>
        </Sheet>,
      )
    })

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).toBeTruthy()
    expect(host.querySelector('[role="dialog"]')).toBeNull()
    expect(document.body.style.overflow).toBe('hidden')

    // Escape closes via ref
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledTimes(1)

    // Backdrop button closes
    const closeButtons = document.body.querySelectorAll<HTMLButtonElement>('button[aria-label="Close"]')
    expect(closeButtons.length).toBeGreaterThanOrEqual(2)
    await act(async () => {
      closeButtons[0]!.click()
    })
    expect(onClose).toHaveBeenCalledTimes(2)

    // Header close X button closes
    await act(async () => {
      closeButtons[1]!.click()
    })
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('does not steal focus on parent re-renders with inline onClose and restores body scroll on close', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      const [tick, setTick] = useState(0)
      return (
        <Sheet open={open} onClose={() => setOpen(false)} title="Stable Drawer">
          <input aria-label="Type here" />
          <button type="button" onClick={() => setTick((t) => t + 1)}>
            Rerender {tick}
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            Done
          </button>
        </Sheet>
      )
    }

    await act(async () => {
      root.render(<Harness />)
    })

    const input = document.body.querySelector<HTMLInputElement>('input[aria-label="Type here"]')!
    const rerenderBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Rerender'),
    )!

    await act(async () => {
      input.focus()
    })
    expect(document.activeElement).toBe(input)

    // Clicking button triggers parent re-render with a fresh inline onClose lambda; focus must stay in Sheet, NOT jump back to panel
    await act(async () => {
      rerenderBtn.focus()
      rerenderBtn.click()
    })
    expect(document.activeElement).toBe(rerenderBtn)

    const doneBtn = Array.from(document.body.querySelectorAll('button')).find(
      (b) => b.textContent === 'Done',
    )!
    await act(async () => {
      doneBtn.click()
    })

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })
})
