import type { ReactNode } from 'react'
import { CheckGlyph, LockGlyph, PawGlyph, RetryGlyph, StarGlyph } from './LessonParts'

/* ===========================================================================
   STATE FEEDBACK - standardized Empty, Error, Locked, and Success cards.
   ---------------------------------------------------------------------------
   Implements consistent visual hierarchy and non-fatiguing HCI copy across
   every screen:
     - empty:   says WHY it is empty + 1 clear next-step CTA
     - error:   what went wrong + whose fault (reassure progress saved) + fix
     - locked:  why access/prerequisite is needed + direct way back/prereq
     - success: confirm what happened + reassure saved + what happens next
   =========================================================================== */

export type StateFeedbackVariant = 'empty' | 'error' | 'locked' | 'success'

export interface StateAction {
  label: string
  onClick: () => void
  tone?: 'turquoise' | 'yellow' | 'soft'
}

const VARIANT_STYLE: Record<
  StateFeedbackVariant,
  {
    surface: string
    iconBg: string
    badge: string
  }
> = {
  empty: {
    surface: 'border-2 border-indigo/15 bg-cream',
    iconBg: 'bg-turquoise text-on-turquoise',
    badge: 'Nothing here yet',
  },
  error: {
    surface: 'border-2 border-coral bg-coral-soft/45',
    iconBg: 'bg-navy text-cream',
    badge: 'Our hiccup — work saved',
  },
  locked: {
    surface: 'border-2 border-yellow bg-yellow-soft/85',
    iconBg: 'bg-yellow text-indigo',
    badge: 'Unlock step needed',
  },
  success: {
    surface: 'border-2 border-lime bg-lime-soft/85',
    iconBg: 'bg-indigo text-cream',
    badge: 'Saved & ready',
  },
}

function defaultIcon(variant: StateFeedbackVariant): ReactNode {
  switch (variant) {
    case 'empty':
      return <PawGlyph className="h-6 w-6" />
    case 'error':
      return <RetryGlyph className="h-6 w-6" />
    case 'locked':
      return <LockGlyph className="h-6 w-6" />
    case 'success':
      return <CheckGlyph className="h-6 w-6" />
  }
}

/** Shared with <ToastViewport> so toasts use the exact same icons. */
export const stateFeedbackIcon = defaultIcon

function toneClass(tone: StateAction['tone'] = 'turquoise'): string {
  switch (tone) {
    case 'yellow':
      return 'bg-yellow text-indigo'
    case 'soft':
      return 'bg-indigo-soft text-indigo'
    default:
      return 'bg-turquoise text-on-turquoise'
  }
}

export function StateFeedback({
  variant,
  title,
  reason,
  reassurance,
  nextStep,
  action,
  secondaryAction,
  badgeLabel,
  icon,
  compact = false,
  className = '',
}: {
  variant: StateFeedbackVariant
  title: string
  reason: string
  reassurance?: string
  nextStep?: string
  action?: StateAction
  secondaryAction?: StateAction
  badgeLabel?: string
  icon?: ReactNode
  compact?: boolean
  className?: string
}) {
  const style = VARIANT_STYLE[variant]

  return (
    <section
      role={variant === 'error' ? 'alert' : 'status'}
      className={`card-cream flex flex-col gap-3 text-indigo ${style.surface} ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] shadow-[inset_0_-3px_0_0_rgb(26_43_76/0.15)] ${style.iconBg}`}
        >
          {icon ?? defaultIcon(variant)}
        </span>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-pill bg-white/80 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-navy/80">
            {variant === 'success' && <StarGlyph className="h-3 w-3 text-yellow" />}
            {badgeLabel ?? style.badge}
          </span>
          <h2 className="mt-1 font-display text-[19px] font-bold leading-6 text-indigo">
            {title}
          </h2>
          <p className="mt-1 text-[14px] font-semibold leading-5 text-navy">{reason}</p>
          {reassurance && (
            <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-bold leading-5 text-indigo">
              <CheckGlyph className="h-3.5 w-3.5 shrink-0 text-indigo" />
              <span>{reassurance}</span>
            </p>
          )}
          {nextStep && (
            <p className="mt-1 text-[13px] leading-5 text-navy/80">{nextStep}</p>
          )}
        </div>
      </div>

      {(action || secondaryAction) && (
        <div className="flex flex-col gap-2 sm:flex-row">
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className={`btn-chunky flex-1 px-4 py-3 text-[15px] ${toneClass(action.tone ?? 'turquoise')}`}
            >
              {action.label}
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className={`btn-chunky flex-1 px-4 py-3 text-[15px] ${toneClass(secondaryAction.tone ?? 'soft')}`}
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
