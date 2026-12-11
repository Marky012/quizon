import type { ClueBadge } from '@/content/sessions/types'

/* ===========================================================================
   CLUE BADGE CARD - highlights a reading concept discovered in a mission.
   Solid cream surface (no translucent tint over the sky) with a yellow
   border, a "Clue Discovered" tag, and the badge art on a warm plate.
   =========================================================================== */

export function ClueBadgeCard({ badge }: { badge: ClueBadge }) {
  return (
    <div
      role="status"
      className="card-cream animate-slide-up flex items-center gap-3 rounded-[22px] border-2 border-yellow p-3.5 text-indigo"
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-yellow-soft shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.08)]">
        <img
          src="/assets/quest/clue-discovered.webp"
          alt=""
          aria-hidden="true"
          width={56}
          height={56}
          decoding="async"
          className="h-14 w-14 object-contain"
        />
      </span>
      <div className="min-w-0 flex-1">
        <span className="inline-block rounded-pill bg-yellow px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
          Clue Discovered
        </span>
        <p className="mt-1 font-display text-[17px] font-bold leading-6 text-indigo">{badge.title}</p>
        <p className="mt-0.5 text-[14px] leading-5 text-navy">{badge.definition}</p>
      </div>
    </div>
  )
}
