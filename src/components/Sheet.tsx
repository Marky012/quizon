import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CrossGlyph } from './LessonParts'

/* ===========================================================================
   SHEET - the modal drawer that rises from the bottom.

   Used for the helper picker, hint card, locked explanations, activation
   checks, and switch-learner confirmation. Deliberately NOT a centred dialog:
   on a 320x568 phone held in two small hands, the bottom of the screen is
   easier to reach and the thumb does not cover the content.

   PORTALLED + STABLE CALLBACKS + PINNED HEADER:
     1. Portals to `document.body` so animated ancestors (`<main>`'s
        `slide-up` transform) or sticky headers (`z-40`) never clip or trap it.
     2. `onCloseRef` keeps the keyboard/focus effect independent of inline
        parent `onClose` lambdas so re-renders never steal focus back to the
        dialog or leak `body { overflow: hidden }`.
     3. Pinned drag-handle header stays above the scrollable body so the title
        and Close button never scroll out of view on short phones.
   =========================================================================== */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const SWIPE_CLOSE_PX = 64

export function Sheet({
  open,
  onClose,
  title,
  children,
  labelClose = 'Close',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  labelClose?: string
}) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const restoreTo = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const dragStartY = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)

  const focusables = useCallback((): HTMLElement[] => {
    const panel = panelRef.current
    if (!panel) return []
    return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    )
  }, [])

  useEffect(() => {
    setDragY(0)
    dragStartY.current = null
    if (!open) return

    // Remember where focus came from BEFORE anything moves it.
    restoreTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null

    // Focus the panel, not a child. The panel is not focusable by default.
    const panel = panelRef.current
    if (panel && !panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '-1')
    panel?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return

      const items = focusables()
      // Nothing focusable in here (an empty sheet): hold focus on the panel
      // rather than letting it escape to the page behind.
      if (items.length === 0) {
        e.preventDefault()
        panelRef.current?.focus({ preventScroll: true })
        return
      }

      const first = items[0] as HTMLElement
      const last = items[items.length - 1] as HTMLElement
      const active = document.activeElement

      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey, true)

    // Stop the page behind from scrolling under the sheet.
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prevOverflow
      // Put focus back where it came from. Deferred a tick so it does not race
      // the element that is being restored into view.
      const target = restoreTo.current
      restoreTo.current = null
      if (target && document.contains(target)) {
        window.setTimeout(() => target.focus({ preventScroll: true }), 0)
      }
    }
  }, [open, focusables])

  if (!open) return null

  const overlay = (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label={labelClose}
        onClick={() => onCloseRef.current()}
        className="absolute inset-0 z-0 bg-indigo/45 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        style={
          dragY > 0
            ? { transform: `translateY(${dragY}px)`, transition: 'none' }
            : undefined
        }
        className="relative z-10 flex max-h-[85dvh] w-full max-w-2xl animate-slide-up flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-[0_-18px_38px_-14px_rgba(26,35,126,0.65)] ring-2 ring-indigo/10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1.5 bg-gradient-to-r from-turquoise via-yellow to-violet"
        />

        {/* Pinned Drawer Header (with swipe-down handle) */}
        <div
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            dragStartY.current = e.clientY
          }}
          onPointerMove={(e) => {
            if (dragStartY.current === null) return
            const delta = Math.max(0, e.clientY - dragStartY.current)
            setDragY(delta)
          }}
          onPointerUp={() => {
            if (dragStartY.current === null) return
            const shouldClose = dragY >= SWIPE_CLOSE_PX
            dragStartY.current = null
            setDragY(0)
            if (shouldClose) onCloseRef.current()
          }}
          onPointerCancel={() => {
            dragStartY.current = null
            setDragY(0)
          }}
          className="shrink-0 touch-none border-b border-indigo/10 bg-cream px-5 pt-3 pb-3"
        >
          <div className="mx-auto mb-3 h-1.5 w-14 rounded-pill bg-navy/20" />
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 flex-1 font-display text-[22px] font-bold leading-7 text-indigo">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={labelClose}
              className="btn-chunky flex h-11 w-11 shrink-0 items-center justify-center bg-indigo-soft text-indigo hover:bg-turquoise hover:text-on-turquoise"
            >
              <CrossGlyph className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay
}
