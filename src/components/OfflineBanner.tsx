import { useEffect, useState } from 'react'

/* ===========================================================================
   OFFLINE BANNER (HCI State 4: No Internet)
   ---------------------------------------------------------------------------
   Non-blocking global notice when the device has no internet connection.
   Keeps all cached lessons, missions, pups, and Rescue Garage interactive on
   screen while explicitly reassuring learners what still works offline.
   =========================================================================== */

export function OfflineBanner() {
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const onOnline = () => {
      setOnline(true)
      setDismissed(false)
    }
    const onOffline = () => {
      setOnline(false)
      setDismissed(false)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  if (online || dismissed) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b-2 border-indigo/20 bg-yellow-soft px-3 py-2 text-indigo"
    >
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-[13px] font-semibold leading-4">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo"
          />
          <p className="min-w-0">
            <strong>You&apos;re offline</strong> — all lessons, missions, pups, and Rescue Garage still
            work! Your progress is saved here and syncs when Wi-Fi returns.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="shrink-0 rounded-pill bg-indigo-soft px-3 py-1.5 text-[12px] font-extrabold text-indigo hover:bg-white"
        >
          Hide
        </button>
      </div>
    </div>
  )
}
