/* ===========================================================================
   COIN ICON & COIN PILL - bold 2D gold coin emblem used everywhere coins appear.
   =========================================================================== */

export function CoinIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Crisp game outline */}
      <circle cx="12" cy="12" r="10.5" fill="#d97706" stroke="#1a2b4c" strokeWidth="1.6" />
      {/* Bright inner gold face */}
      <circle cx="12" cy="12" r="8" fill="#fde047" stroke="#b45309" strokeWidth="1.1" />
      {/* Subtle top-left specular shine */}
      <path
        d="M7.2 8.2a6.4 6.4 0 0 1 6.8-2.3"
        fill="none"
        stroke="#fffbeb"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Center embossed star/diamond emblem */}
      <path
        d="M12 7.5l1.35 3.15 3.15 1.35-3.15 1.35L12 16.5l-1.35-3.15L7.5 12l3.15-1.35Z"
        fill="#f59e0b"
        stroke="#92400e"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-yellow font-display font-bold text-indigo shadow-[0_2px_0_0_rgb(26_43_76/0.15)] tabular-nums ${
        compact ? 'px-2.5 py-1 text-[13px]' : 'px-3.5 py-1.5 text-[15px]'
      } ${className}`}
    >
      <CoinIcon className={compact ? 'h-4 w-4 shrink-0' : 'h-5 w-5 shrink-0'} />
      <span>{coins}</span>
    </span>
  )
}
