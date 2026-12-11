import type { ReactNode } from 'react'
import type { CardoMood } from '@/content/sessions/types'

/* ===========================================================================
   CARDO GUIDE - the mission guide portrait + speech bubble.
   ---------------------------------------------------------------------------
   Cardo's sliced expression sprite (/assets/quest/cardo-<mood>.webp) sits on
   a soft tinted plate beside a solid cream speech bubble with a tail, so his
   lines read as dialogue rather than another info box. The tone only tints
   the plate, bubble border and name tag - the bubble itself stays solid cream
   for contrast over the sky backdrop. Scales cleanly from 320px phones up.
   =========================================================================== */

const PALETTE = {
  turquoise: {
    plate: 'bg-turquoise-soft',
    border: 'border-turquoise',
    tag: 'bg-turquoise text-on-turquoise',
  },
  lime: {
    plate: 'bg-lime-soft',
    border: 'border-lime',
    tag: 'bg-lime text-on-lime',
  },
  yellow: {
    plate: 'bg-yellow-soft',
    border: 'border-yellow',
    tag: 'bg-yellow text-indigo',
  },
  cream: {
    plate: 'bg-indigo-soft',
    border: 'border-indigo/15',
    tag: 'bg-indigo text-cream',
  },
} as const

export function CardoGuide({
  mood = 'idle',
  message,
  children,
  tone = 'turquoise',
}: {
  mood?: CardoMood
  message?: string
  children?: ReactNode
  tone?: 'turquoise' | 'lime' | 'yellow' | 'cream'
}) {
  const palette = PALETTE[tone]

  return (
    <section aria-label="Cardo says" data-cardo-tone={tone} className="flex items-end gap-3">
      <span
        className={`flex h-[76px] w-[76px] shrink-0 items-end justify-center overflow-hidden rounded-[22px] shadow-[0_10px_20px_-14px_rgb(26_35_126/0.6)] ring-2 ring-cream transition-colors sm:h-[88px] sm:w-[88px] ${palette.plate}`}
      >
        <img
          src={`/assets/quest/cardo-${mood}.webp`}
          alt={`Cardo (${mood})`}
          width={88}
          height={88}
          decoding="async"
          className="h-[72px] w-[72px] object-contain drop-shadow-[0_4px_6px_rgba(26,43,76,0.2)] sm:h-[84px] sm:w-[84px]"
        />
      </span>
      <div
        className={`relative mb-1 min-w-0 flex-1 rounded-[22px] border-2 bg-cream p-3.5 shadow-[0_10px_22px_-16px_rgb(26_35_126/0.55)] transition-colors ${palette.border}`}
      >
        {/* Speech-bubble tail pointing at Cardo */}
        <span
          aria-hidden="true"
          className={`absolute -left-[8px] bottom-5 h-3.5 w-3.5 rotate-45 border-b-2 border-l-2 bg-cream ${palette.border}`}
        />
        <div className="mb-1 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-block rounded-pill px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${palette.tag}`}
          >
            Cardo
          </span>
          <span className="text-[11px] font-bold text-navy/60">Junior Reporter Guide</span>
        </div>
        {message && <p className="text-[15px] font-semibold leading-6 text-indigo">{message}</p>}
        {children}
      </div>
    </section>
  )
}
