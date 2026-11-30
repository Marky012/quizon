/* ===========================================================================
   COIN PILL - consistent coin balance badge across all Community Hub headers.
   =========================================================================== */

export function CoinPill({
  coins,
  compact = false,
  className = '',
}: {
  coins: number
  compact?: boolean
  className?: string
}) {
  return (
    <span
      aria-label={`${coins} coins`}
      className={`inline-flex shrink-0 items-center gap-1 rounded-pill bg-yellow font-display font-bold text-indigo shadow-[0_2px_0_0_rgb(26_43_76/0.15)] tabular-nums ${
        compact ? 'px-2.5 py-1 text-[13px]' : 'px-3.5 py-1.5 text-[15px]'
      } ${className}`}
    >
      <span aria-hidden="true">●</span>
      <span>{coins}</span>
    </span>
  )
}
