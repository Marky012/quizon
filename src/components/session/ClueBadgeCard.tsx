import type { ClueBadge } from '@/content/sessions/types'

/* ===========================================================================
   CLUE BADGE CARD - highlights a reading concept discovered in Discussion.
   =========================================================================== */

export function ClueBadgeCard({ badge }: { badge: ClueBadge }) {
  return (
    <div
      role="status"
      className="animate-slide-up flex items-center gap-3 rounded-[20px] border-2 border-yellow bg-yellow-soft p-3.5 text-indigo shadow-[0_6px_16px_-10px_rgb(26_35_126/0.35)]"
    >
      <img
        src="/assets/quest/clue-discovered.webp"
        alt=""
        aria-hidden="true"
        width={56}
        height={56}
        decoding="async"
        className="h-14 w-14 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <p className="font-display text-[17px] font-bold leading-5 text-indigo">{badge.title}</p>
        <p className="mt-1 text-[14px] leading-5 text-navy">{badge.definition}</p>
      </div>
    </div>
  )
}
