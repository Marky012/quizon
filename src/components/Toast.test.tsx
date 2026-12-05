import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearToasts, showToast, ToastViewport } from '@/components/Toast'

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  clearToasts()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  clearToasts()
  await act(async () => {
    root.unmount()
  })
  host.remove()
  vi.useRealTimers()
})

describe('ToastViewport & showToast', () => {
  it('renders title, reason, reassurance, and badge into document.body', async () => {
    await act(async () => {
      root.render(<ToastViewport />)
    })

    await act(async () => {
      showToast({
        variant: 'success',
        title: 'Setting updated',
        reason: 'Sound muted cleanly.',
        reassurance: 'Saved on this device.',
      })
    })

    const region = document.body.querySelector('section[aria-label="Notifications"]')
    expect(region).toBeTruthy()
    expect(host.querySelector('section[aria-label="Notifications"]')).toBeNull()
    expect(region?.textContent).toContain('Saved & ready')
    expect(region?.textContent).toContain('Setting updated')
    expect(region?.textContent).toContain('Sound muted cleanly.')
    expect(region?.textContent).toContain('Saved on this device.')
  })

  it('deduplicates toasts with the same title instead of stacking', async () => {
    await act(async () => {
      root.render(<ToastViewport />)
    })

    await act(async () => {
      showToast({
        variant: 'success',
        title: 'Setting updated',
        reason: 'Sound muted cleanly.',
      })
      showToast({
        variant: 'success',
        title: 'Setting updated',
        reason: 'Sound effects and music turned on.',
      })
    })

    const closeButtons = document.body.querySelectorAll('button[aria-label="Close notification"]')
    expect(closeButtons).toHaveLength(1)
    const region = document.body.querySelector('section[aria-label="Notifications"]')
    expect(region?.textContent).toContain('Sound effects and music turned on.')
    expect(region?.textContent).not.toContain('Sound muted cleanly.')
  })

  it('dismisses the toast after clicking the Close notification button', async () => {
    await act(async () => {
      root.render(<ToastViewport />)
    })

    await act(async () => {
      showToast({
        variant: 'success',
        title: 'Setting updated',
        reason: 'Sound muted cleanly.',
      })
    })

    const closeBtn = document.body.querySelector<HTMLButtonElement>(
      'button[aria-label="Close notification"]',
    )!
    expect(closeBtn).toBeTruthy()

    await act(async () => {
      closeBtn.click()
      vi.advanceTimersByTime(300)
    })

    expect(
      document.body.querySelector('button[aria-label="Close notification"]'),
    ).toBeNull()
  })

  it('invokes action onClick and dismisses the toast', async () => {
    const onAction = vi.fn()
    await act(async () => {
      root.render(<ToastViewport />)
    })

    await act(async () => {
      showToast({
        variant: 'locked',
        title: 'Need more coins',
        reason: 'Earn 15 more coins to unlock.',
        action: {
          label: 'Earn coins on Community Map',
          onClick: onAction,
        },
      })
    })

    const actionBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Earn coins on Community Map'),
    )!
    expect(actionBtn).toBeTruthy()

    await act(async () => {
      actionBtn.click()
      vi.advanceTimersByTime(300)
    })

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(
      document.body.querySelector('button[aria-label="Close notification"]'),
    ).toBeNull()
  })
})
