import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CheckGlyph, StarGlyph } from './LessonParts'
import {
  stateFeedbackIcon,
  type StateAction,
  type StateFeedbackVariant,
} from './StateFeedback'

/* ===========================================================================
   TOAST NOTIFICATIONS - transient in-game responses ("Setting updated",
   "Wall unlocked", "Pup activated", ...).
   ---------------------------------------------------------------------------
   Same visual language as <StateFeedback> (icon tile, badge pill, title,
   reason, saved reassurance) but floating at the top of the screen instead of
   pushing the page layout around. Persistent states (empty / locked pages,
   error boundaries) stay inline as <StateFeedback>; only action RESPONSES
   become toasts.

   HCI rules:
     - Auto-dismiss (4.5s, or 7s when there is an action to read & tap),
       paused while hovered or focused so slower readers are never rushed.
     - Always has a 44px close button; tapping the action also closes it.
     - Max 3 visible; a toast with the same title replaces the old one, so
       rapid toggling never stacks duplicates.
     - Announced once via a persistent polite live region.
     - Motion respects prefers-reduced-motion.
   =========================================================================== */

export interface ToastOptions {
  variant: StateFeedbackVariant
  title: string
  reason: string
  reassurance?: string
  badgeLabel?: string
  action?: StateAction
  /** Milliseconds before auto-dismiss. */
  duration?: number
}

interface ToastItem extends ToastOptions {
  id: number
}

let toasts: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return toasts
}

/** Show a floating toast notification. Returns its id. */
export function showToast(options: ToastOptions): number {
  const id = nextId++
  toasts = [...toasts.filter((t) => t.title !== options.title), { ...options, id }].slice(-3)
  emit()
  return id
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

/** Test helper: clear every toast. */
export function clearToasts() {
  toasts = []
  emit()
}

const TOAST_STYLE: Record<
  StateFeedbackVariant,
  { surface: string; iconBg: string; badge: string }
> = {
  empty: {
    surface: 'border-indigo/20 bg-cream',
    iconBg: 'bg-turquoise text-on-turquoise',
    badge: 'Heads up',
  },
  error: {
    surface: 'border-coral bg-coral-soft',
    iconBg: 'bg-navy text-cream',
    badge: 'Our hiccup \u2014 work saved',
  },
  locked: {
    surface: 'border-yellow bg-yellow-soft',
    iconBg: 'bg-yellow text-indigo',
    badge: 'Unlock step needed',
  },
  success: {
    surface: 'border-lime bg-lime-soft',
    iconBg: 'bg-indigo text-cream',
    badge: 'Saved & ready',
  },
}

function actionTone(tone: StateAction['tone'] = 'turquoise'): string {
  switch (tone) {
    case 'yellow':
      return 'bg-yellow text-indigo'
    case 'soft':
      return 'bg-indigo-soft text-indigo'
    default:
      return 'bg-turquoise text-on-turquoise'
  }
}

const EXIT_MS = 220

function ToastCard({ toast }: { toast: ToastItem }) {
  const style = TOAST_STYLE[toast.variant]
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const leavingRef = useRef(false)
  const pausedRef = useRef(false)
  const remainingRef = useRef(toast.duration ?? (toast.action ? 7000 : 4500))
  const startedRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const close = useCallback(() => {
    if (leavingRef.current) return
    leavingRef.current = true
    clearTimer()
    setLeaving(true)
    exitTimerRef.current = window.setTimeout(() => dismissToast(toast.id), EXIT_MS)
  }, [clearTimer, toast.id])

  const startTimer = useCallback(() => {
    clearTimer()
    startedRef.current = Date.now()
    timerRef.current = window.setTimeout(close, remainingRef.current)
  }, [clearTimer, close])

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setShown(true))
    startTimer()
    return () => {
      window.cancelAnimationFrame(raf)
      clearTimer()
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
        exitTimerRef.current = null
      }
    }
  }, [clearTimer, startTimer])

  const pause = () => {
    if (pausedRef.current) return
    pausedRef.current = true
    clearTimer()
    remainingRef.current = Math.max(1200, remainingRef.current - (Date.now() - startedRef.current))
  }

  const resume = () => {
    if (!pausedRef.current || leaving) return
    pausedRef.current = false
    startTimer()
  }

  const visible = shown && !leaving

  return (
    <div
      onPointerEnter={pause}
      onPointerLeave={resume}
      onFocus={pause}
      onBlur={resume}
      className={`card-cream pointer-events-auto w-full max-w-[420px] border-2 p-3 text-indigo shadow-[0_12px_28px_-8px_rgb(26_35_126/0.45)] transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${style.surface} ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] shadow-[inset_0_-3px_0_0_rgb(26_43_76/0.15)] ${style.iconBg}`}
        >
          {stateFeedbackIcon(toast.variant)}
        </span>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-pill bg-white/80 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-navy/80">
            {toast.variant === 'success' && <StarGlyph className="h-3 w-3 text-yellow" />}
            {toast.badgeLabel ?? style.badge}
          </span>
          <p className="mt-1 font-display text-[17px] font-bold leading-5 text-indigo">
            {toast.title}
          </p>
          <p className="mt-0.5 text-[13px] font-semibold leading-5 text-navy">{toast.reason}</p>
          {toast.reassurance && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-bold leading-4 text-indigo">
              <CheckGlyph className="h-3.5 w-3.5 shrink-0 text-indigo" />
              <span>{toast.reassurance}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close notification"
          className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy/70 transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-turquoise/50"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.8}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick()
            close()
          }}
          className={`btn-chunky mt-2.5 w-full px-4 py-2.5 text-[14px] ${actionTone(toast.action.tone)}`}
        >
          {toast.action.label}
        </button>
      )}
    </div>
  )
}

/** Mount once near the app root. Renders the floating toast stack. */
export function ToastViewport() {
  const list = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  if (typeof document === 'undefined') return null
  return createPortal(
    <section
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex flex-col items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+12px)]"
    >
      {list.map((t) => (
        <ToastCard key={t.id} toast={t} />
      ))}
    </section>,
    document.body,
  )
}
