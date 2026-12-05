import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { CheckGlyph, VolumeOffGlyph, VolumeOnGlyph } from '@/components/LessonParts'
import { NetworkBadge } from '@/components/NetworkBadge'
import { PupAvatar } from '@/components/PupAvatar'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { Sheet } from '@/components/Sheet'
import { StateFeedback } from '@/components/StateFeedback'
import { SyncBadge } from '@/components/SyncBadge'
import { FEATURES, ROADMAP } from '@/constants/features'
import { PUP_BY_ID, SKILLS } from '@/content/manifest'
import { SESSION_SUMMARIES } from '@/content/sessions'
import { WORLD } from '@/content/world'
import { play } from '@/lib/audio'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { completedLevelsCount } from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'
import { formatClassCode, isValidClassCode, normalizeClassCode } from '@/sync/classCode'
import { syncConfigured } from '@/sync/client'
import { syncNow } from '@/sync/manager'

/* ===========================================================================
   SETTINGS - reached from the gear button in the Hub header.

   Organized into calm, high-clarity sections matching the Community Hub
   design system:
     1. Junior Reporter Profile hero card
     2. Gameplay & Comfort (Sound & Effects, Lighter Mode, Motion)
     3. Class & Shared Device (Teacher Sync link + Safe Switch Learner)
     4. What's Next compact roadmap chips
   =========================================================================== */

export function Settings() {
  const navigate = useNavigate()
  const back = useBack()

  const soundEnabled = useGameStore((s) => s.soundEnabled)
  const toggleSound = useGameStore((s) => s.toggleSound)
  const liteMode = useGameStore((s) => s.liteMode)
  const setLiteMode = useGameStore((s) => s.setLiteMode)
  const avatarId = useGameStore((s) => s.avatarId)
  const playerGender = useGameStore((s) => s.playerGender)
  const playerFullName = useGameStore((s) => s.playerFullName)
  const playerNickname = useGameStore((s) => s.playerNickname)
  const coins = useGameStore((s) => s.coins)
  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const classCode = useGameStore((s) => s.classCode)
  const setClassCode = useGameStore((s) => s.setClassCode)
  const resetGame = useGameStore((s) => s.resetGame)
  const reduced = useReducedMotion()

  const [codeInput, setCodeInput] = useState('')
  const [codeTouched, setCodeTouched] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [switchOpen, setSwitchOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  const playableCount = SESSION_SUMMARIES.filter((s) => s.playable).length
  const levelsDone = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)
  const activePup = PUP_BY_ID[avatarId] ?? SKILLS[0]!.pup
  const playerAvatarSrc =
    playerGender === 'boy' ? '/assets/players/boy.png' : '/assets/players/girl.png'

  const normalizedCode = normalizeClassCode(codeInput)
  const codeValid = isValidClassCode(normalizedCode)
  const codeInvalid = !codeValid && (codeInput.trim().length > 0 || codeTouched)

  /* Whether this build can sync at all. A build with no teacher dashboard
     attached must not show a class code box. */
  const canSync = syncConfigured()

  function showSaved(msg: string) {
    setSavedNotice(msg)
  }

  function joinClass() {
    setCodeTouched(true)
    const code = normalizeClassCode(codeInput)
    if (!isValidClassCode(code)) return
    setClassCode(code)
    setCodeInput('')
    setCodeTouched(false)
    play('unlock')
    showSaved(`Joined class ${formatClassCode(code)}! Your progress will sync automatically.`)
    void syncNow()
  }

  function leaveClass() {
    setClassCode(null)
    play('tap')
    showSaved('Left class link. Your progress stays saved on this device.')
  }

  async function handleSwitchLearner(syncFirst: boolean) {
    setSwitching(true)
    try {
      if (syncFirst && canSync && FEATURES.teacherSync && classCode) {
        await syncNow()
      }
      resetGame()
      setSwitchOpen(false)
      navigate('/', { replace: true })
    } finally {
      setSwitching(false)
    }
  }

  return (
    <ScreenFrame
      title="Settings"
      subtitle="Sound, performance, and learner profile"
      onBack={back}
      headerRight={<NetworkBadge />}
      bar={
        <button
          type="button"
          onClick={() => {
            play('tap')
            navigate('/hub')
          }}
          className="btn-chunky w-full bg-turquoise py-4 text-[18px] text-on-turquoise"
        >
          Back to {WORLD.gameName}
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        {/* 1. Junior Reporter Profile Hero Card */}
        <section
          aria-label="Your profile"
          className="hero-surface flex flex-col gap-3.5 p-4 sm:p-5"
        >
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-yellow-soft p-1 shadow-[inset_0_-3px_0_0_rgb(26_43_76/0.15)]">
              <img
                src={playerAvatarSrc}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
                decoding="async"
              />
              <span className="absolute -right-2 -bottom-2 rounded-full bg-cream p-0.5 shadow-xs ring-2 ring-indigo/20">
                <PupAvatar pup={activePup} size={30} plain />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block rounded-pill bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-yellow">
                  Junior Reporter Profile
                </span>
                {!FEATURES.profileEdit && (
                  <span className="rounded-pill bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-cream/85">
                    Profile editing coming soon
                  </span>
                )}
              </div>
              <h2 className="mt-1 truncate font-display text-[22px] font-bold leading-7 text-cream">
                {playerNickname || 'Reader'}
              </h2>
              <p className="truncate text-[14px] font-semibold text-cream/90">
                {playerFullName || 'No full name saved yet'}
              </p>
              <p className="text-[12px] text-cream/75">
                Only your teacher sees your full name. Your nickname stays on this device.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <CoinPill coins={coins} compact />
            <span className="rounded-pill bg-white/15 px-3 py-1 text-[12px] font-extrabold text-cream tabular-nums">
              {levelsDone}/{playableCount} missions done
            </span>
            <span className="inline-flex items-center gap-1 rounded-pill bg-lime px-3 py-1 text-[12px] font-extrabold text-indigo">
              <CheckGlyph className="h-3.5 w-3.5" />
              Saved on this device
            </span>
          </div>
        </section>

        {/* Inline Saved Notice (State 10) */}
        {savedNotice && (
          <StateFeedback
            variant="success"
            compact
            title="Setting updated"
            reason={savedNotice}
            reassurance="Saved on this device."
            secondaryAction={{
              label: 'Dismiss',
              tone: 'soft',
              onClick: () => setSavedNotice(null),
            }}
          />
        )}

        {/* 2. Gameplay & Comfort */}
        <section aria-label="Gameplay and comfort" className="card-cream rounded-[24px] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-navy/10 pb-2">
            <h2 className="font-display text-[19px] font-bold text-indigo">
              Gameplay &amp; Comfort
            </h2>
            <span className="text-[12px] font-bold text-navy/65">Device preferences</span>
          </div>

          <ul className="flex flex-col divide-y divide-navy/10">
            <li className="pb-3.5">
              <button
                type="button"
                onClick={() => {
                  /* main.tsx subscribes to the store and pushes every change
                     into audio.ts. Play the confirmation tick after turning
                     sound ON so it is audible. */
                  const next = !soundEnabled
                  toggleSound()
                  if (next) play('tap')
                  showSaved(next ? 'Sound effects and music turned on.' : 'Sound muted cleanly.')
                }}
                aria-pressed={soundEnabled}
                className="flex w-full items-center gap-3 text-left"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] shadow-[inset_0_-4px_0_0_rgb(26_43_76/0.15)] ${
                    soundEnabled ? 'bg-turquoise text-on-turquoise' : 'bg-indigo-soft text-indigo'
                  }`}
                >
                  {soundEnabled ? (
                    <VolumeOnGlyph className="h-6 w-6" />
                  ) : (
                    <VolumeOffGlyph className="h-6 w-6" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[17px] font-bold leading-6 text-indigo">
                    Sound &amp; Effects
                  </span>
                  <span className="block text-[13px] font-semibold leading-5 text-navy/80">
                    {soundEnabled ? 'Music, taps, and feedback on' : 'Music and sound effects muted'}
                  </span>
                  <span className="block text-[12px] leading-4 text-navy/65">
                    Tap anytime to allow or mute audio on this device.
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-pill px-3.5 py-1 font-display text-[13px] font-extrabold ${
                    soundEnabled ? 'bg-lime text-indigo' : 'bg-indigo-soft text-indigo'
                  }`}
                >
                  {soundEnabled ? 'On' : 'Off'}
                </span>
              </button>
            </li>

            <li className="py-3.5">
              <button
                type="button"
                onClick={() => {
                  const next = !liteMode
                  setLiteMode(next)
                  play('tap')
                  showSaved(
                    next
                      ? 'Lighter mode on — faster loading on slow Wi-Fi.'
                      : 'Standard mode on — full media warm-up for offline play.',
                  )
                }}
                aria-pressed={liteMode}
                className="flex w-full items-center gap-3 text-left"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] shadow-[inset_0_-4px_0_0_rgb(26_43_76/0.15)] ${
                    liteMode ? 'bg-yellow text-indigo' : 'bg-indigo-soft text-indigo'
                  }`}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[17px] font-bold leading-6 text-indigo">
                    Lighter Mode
                  </span>
                  <span className="block text-[13px] font-semibold leading-5 text-navy/80">
                    {liteMode
                      ? 'On — saves data on slow school Wi-Fi'
                      : 'Off — warms up all mission art for offline play'}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-pill px-3.5 py-1 font-display text-[13px] font-extrabold ${
                    liteMode ? 'bg-lime text-indigo' : 'bg-indigo-soft text-indigo'
                  }`}
                >
                  {liteMode ? 'On' : 'Off'}
                </span>
              </button>
            </li>

            <li className="pt-3.5">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-indigo-soft text-indigo"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 12h8" />
                    <path d="M12 8v8" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[17px] font-bold leading-6 text-indigo">
                    Motion
                  </p>
                  <p className="text-[13px] font-semibold leading-5 text-navy/80">
                    {reduced
                      ? 'Reduced motion is active from your device settings.'
                      : 'Follows your phone or tablet animation setting.'}
                  </p>
                </div>
                <span className="shrink-0 rounded-pill bg-indigo-soft px-3 py-1 text-[12px] font-extrabold text-indigo">
                  {reduced ? 'Reduced' : 'Standard'}
                </span>
              </div>
            </li>
          </ul>
        </section>

        {/* 3. Class Sync & Shared Device */}
        <section aria-label="Class and shared device" className="card-cream rounded-[24px] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-navy/10 pb-2">
            <h2 className="font-display text-[19px] font-bold text-indigo">
              Class &amp; Shared Device
            </h2>
            <span className="text-[12px] font-bold text-navy/65">Classroom tools</span>
          </div>

          <div className="flex flex-col divide-y divide-navy/10">
            {canSync &&
              (FEATURES.teacherSync ? (
                <div className="pb-4">
                  <p className="font-display text-[17px] font-bold leading-6 text-indigo">
                    Sync to your class
                  </p>

                  {classCode === null ? (
                    <>
                      <p className="mt-1 text-[13px] font-semibold leading-5 text-navy/80">
                        Enter the 6-character code from your teacher so your reading record syncs
                        automatically when online. You can still play offline without a code.
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <label htmlFor="class-code" className="text-[13px] font-bold text-navy/80">
                          Class code
                        </label>
                        <input
                          id="class-code"
                          type="text"
                          value={codeInput}
                          onChange={(e) => setCodeInput(e.target.value)}
                          onBlur={() => setCodeTouched(true)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (codeValid) joinClass()
                              else setCodeTouched(true)
                            }
                          }}
                          autoComplete="off"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={7}
                          enterKeyHint="done"
                          aria-label="Class code from your teacher"
                          aria-invalid={codeInvalid}
                          aria-describedby="class-code-hint"
                          placeholder="QZ-4821"
                          className={`w-full rounded-[14px] bg-white px-4 py-3 font-display text-[22px] leading-7 text-indigo shadow-[inset_0_2px_0_0_rgba(26,43,76,0.1)] placeholder:text-indigo/35 focus:outline-3 focus:outline-[var(--color-focus)] ${
                            codeInvalid
                              ? 'ring-2 ring-coral'
                              : codeValid
                                ? 'ring-2 ring-lime'
                                : 'ring-1 ring-navy/15'
                          }`}
                        />
                        <p
                          id="class-code-hint"
                          className={`text-[13px] font-semibold leading-5 ${
                            codeInvalid ? 'text-navy' : codeValid ? 'text-indigo' : 'text-navy/75'
                          }`}
                        >
                          {codeValid
                            ? '✓ Code looks ready — tap Join class below.'
                            : codeInvalid
                              ? 'Enter all 6 letters/numbers from your teacher (example: QZ-4821).'
                              : 'Ask your teacher for the 6-character code (works offline too).'}
                        </p>
                        <button
                          type="button"
                          onClick={joinClass}
                          disabled={!codeValid}
                          className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
                        >
                          Join class
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-[13px] font-semibold leading-5 text-navy/80">
                        This device sends its record to class{' '}
                        <span className="font-extrabold text-indigo">
                          {formatClassCode(classCode)}
                        </span>
                        .
                      </p>
                      <div className="mt-2 rounded-[14px] bg-indigo-soft/45 px-3 py-2">
                        <SyncBadge />
                      </div>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => {
                            play('tap')
                            void syncNow()
                          }}
                          className="btn-chunky flex-1 bg-yellow py-3 text-indigo"
                        >
                          Send now
                        </button>
                        <button
                          type="button"
                          onClick={leaveClass}
                          className="btn-chunky flex-1 bg-indigo-soft py-3 text-indigo"
                        >
                          Leave class
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3 pb-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[17px] font-bold leading-6 text-indigo">
                      Sync to your class
                    </p>
                    <p className="mt-0.5 text-[13px] font-semibold leading-5 text-navy/80">
                      Teacher sync is under development. For now, everything you finish stays saved
                      safely on this device.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-pill bg-yellow px-3 py-1 font-display text-[12px] font-bold text-indigo">
                    Coming soon
                  </span>
                </div>
              ))}

            {/* Switch Learner (HCI State 8: Save work before signing out) */}
            <div className={`flex flex-wrap items-center justify-between gap-3 ${canSync ? 'pt-4' : ''}`}>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-yellow-soft text-indigo"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M17 11l2 2 4-4" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[17px] font-bold leading-6 text-indigo">
                    Switch learner
                  </p>
                  <p className="text-[13px] font-semibold leading-5 text-navy/80">
                    Sharing a tablet in class? Save first, then start fresh for the next student.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  play('tap')
                  setSwitchOpen(true)
                }}
                className="btn-chunky shrink-0 bg-indigo-soft px-4 py-2.5 text-[14px] text-indigo"
              >
                Switch learner
              </button>
            </div>
          </div>
        </section>

        {/* 4. Compact Roadmap Chips */}
        <section aria-label="Upcoming updates" className="card-cream rounded-[24px] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-[19px] font-bold text-indigo">What&apos;s next</h2>
            <span className="rounded-pill bg-yellow px-3 py-0.5 font-display text-[12px] font-bold text-indigo">
              Coming soon
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ROADMAP.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 rounded-[12px] bg-indigo-soft/45 px-3 py-2 text-[13px] font-semibold leading-4 text-indigo"
              >
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-turquoise" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Sheet
        open={switchOpen}
        onClose={() => {
          if (!switching) setSwitchOpen(false)
        }}
        title="Save before switching learner?"
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-[18px] border-2 border-yellow bg-yellow-soft/80 p-4 text-indigo">
            <p className="font-display text-[17px] font-bold">
              Current progress on this device
            </p>
            <p className="mt-1 text-[14px] font-semibold leading-5 text-navy">
              {playerFullName || 'Current learner'} · {levelsDone} completed level
              {levelsDone === 1 ? '' : 's'} · {coins} coins
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-bold text-indigo">
              <CheckGlyph className="h-3.5 w-3.5" />
              <span>
                {canSync && FEATURES.teacherSync && classCode
                  ? 'We will sync your record to your teacher before signing out.'
                  : 'Make sure your teacher has seen your Mission Records before clearing this device.'}
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {canSync && FEATURES.teacherSync && classCode && (
              <button
                type="button"
                disabled={switching}
                onClick={() => void handleSwitchLearner(true)}
                className="btn-chunky w-full bg-turquoise py-3.5 text-on-turquoise"
              >
                {switching ? 'Saving & syncing…' : 'Save, sync to teacher & switch'}
              </button>
            )}
            <button
              type="button"
              disabled={switching}
              onClick={() => void handleSwitchLearner(false)}
              className="btn-chunky w-full bg-yellow py-3.5 text-indigo"
            >
              Start fresh for next learner
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => setSwitchOpen(false)}
              className="btn-chunky w-full bg-indigo-soft py-3 text-indigo"
            >
              Cancel — keep my progress
            </button>
          </div>
        </div>
      </Sheet>
    </ScreenFrame>
  )
}
