import type { ReactNode } from 'react'
import type { CardoMood } from '@/content/sessions/types'

/* ===========================================================================
   CARDO GUIDE - the mission guide portrait + speech card.
   ---------------------------------------------------------------------------
   Displays Cardo's sliced expression sprite (/assets/quest/cardo-<mood>.webp)
   beside a friendly speech bubble. Scales cleanly from 320px phones upward.
   =========================================================================== */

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
  const palette = {
    turquoise: { bg: 'bg-turquoise-soft', border: 'border-turquoise', tagBg: 'bg-turquoise text-on-turquoise' },
    lime: { bg: 'bg-lime-soft', border: 'border-lime', tagBg: 'bg-lime text-on-lime' },
    yellow: { bg: 'bg-yellow-soft', border: 'border-yellow', tagBg: 'bg-yellow text-indigo' },
    cream: { bg: 'bg-cream', border: 'border-indigo/15', tagBg: 'bg-indigo text-cream' },
  }[tone]

  return (
    <section
      aria-label="Cardo says"
      className={`flex items-end gap-2.5 rounded-[22px] border-2 p-3 shadow-[0_6px_18px_-12px_rgb(26_35_126/0.45)] ${palette.bg} ${palette.border}`}
    >
      <img
        src={`/assets/quest/cardo-${mood}.webp`}
        alt={`Cardo (${mood})`}
        width={80}
        height={80}
        decoding="async"
        className="h-18 w-18 shrink-0 object-contain drop-shadow-[0_4px_6px_rgba(26,43,76,0.2)] sm:h-20 sm:w-20"
      />
      <div className="min-w-0 flex-1">
        <span
          className={`mb-1 inline-block rounded-pill px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${palette.tagBg}`}
        >
          Cardo
        </span>
        {message && (
          <p className="text-[15px] font-semibold leading-6 text-indigo">{message}</p>
        )}
        {children}
      </div>
    </section>
  )
}
