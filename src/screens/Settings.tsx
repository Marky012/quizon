import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoinPill } from '@/components/CoinPill'
import { CheckGlyph, VolumeOffGlyph, VolumeOnGlyph } from '@/components/LessonParts'
import { NetworkBadge } from '@/components/NetworkBadge'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { StateFeedback } from '@/components/StateFeedback'
import { SyncBadge } from '@/components/SyncBadge'
import { FEATURES, ROADMAP } from '@/constants/features'
import { SESSION_SUMMARIES } from '@/content/sessions'
import { WORLD } from '@/content/world'
import { play } from '@/lib/audio'
import { completedLevelsCount } from '@/logic/sessionProgression'
import { useGameStore } from '@/store/gameStore'
import { formatClassCode, isValidClassCode, normalizeClassCode } from '@/sync/classCode'
import { syncConfigured } from '@/sync/client'
import { syncNow } from '@/sync/manager'

/* ===========================================================================
   SETTINGS - reached from the gear button in the Hub header.

   Keeps only safe, meaningful controls for Grade 5 learners:
     1. Junior Reporter Profile hero card
     2. Sound & Effects toggle
     3. Optional Class Sync form (only when teacherSync is enabled)
     4. What's Next compact roadmap chips (including Lighter mode toggle &
        teacher-protected Switch learner)

   Lighter mode optimization and OS reduced-motion support run automatically
   under the hood for smooth play; destructive Switch Learner is disabled here
   to prevent accidental progress wipes.
   =========================================================================== */

export function Settings() {
  const navigate = useNavigate()
  const back = useBack()

  const soundEnabled = useGameStore((s) => s.soundEnabled)
  const toggleSound = useGameStore((s) => s.toggleSound)
  const playerGender = useGameStore((s) => s.playerGender)
  const playerFullName = useGameStore((s) => s.playerFullName)
  const playerNickname = useGameStore((s) => s.playerNickname)
  const coins = useGameStore((s) => s.coins)
  const sessionProgress = useGameStore((s) => s.sessionProgress)
  const classCode = useGameStore((s) => s.classCode)
  const setClassCode = useGameStore((s) => s.setClassCode)

  const [codeInput, setCodeInput] = useState('')
  const [codeTouched, setCodeTouched] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [roadmapOpen, setRoadmapOpen] = useState(false)

  const playableCount = SESSION_SUMMARIES.filter((s) => s.playable).length
  const levelsDone = completedLevelsCount(sessionProgress, SESSION_SUMMARIES)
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

  return (
    <ScreenFrame
      title="Settings"
      subtitle="Sound and learner profile"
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
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-yellow-soft p-1 shadow-[inset_0_-3px_0_0_rgb(26_43_76/0.15)]">
              <img
                src={playerAvatarSrc}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
                decoding="async"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-[22px] font-bold leading-7 text-cream">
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

        {/* 2. Sound & Effects */}
        <section aria-label="Sound settings" className="card-cream rounded-[24px] p-4 sm:p-5">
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
              <span className="block font-display text-[18px] font-bold leading-6 text-indigo">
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
        </section>

        {/* 3. Teacher Sync Link (shown only when teacherSync flag opens) */}
        {canSync && FEATURES.teacherSync && (
          <section aria-label="Sync to your class" className="card-cream rounded-[24px] p-4 sm:p-5">
            <p className="font-display text-[18px] font-bold leading-6 text-indigo">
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
          </section>
        )}

        {/* 4. Compact Roadmap Chips (What's Next / Future Updates) */}
        <section aria-label="Upcoming updates" className="card-cream rounded-[24px] p-2 sm:p-3">
          <h2 className="m-0">
            <button
              type="button"
              aria-expanded={roadmapOpen}
              aria-controls="roadmap-panel"
              onClick={() => {
                play('tap')
                setRoadmapOpen((open) => !open)
              }}
              className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-[18px] px-2 py-1.5 text-left transition-colors hover:bg-indigo-soft/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-turquoise/50 sm:px-3"
            >
              <span className="flex flex-col">
                <span className="font-display text-[19px] font-bold text-indigo">What&apos;s next</span>
                <span className="text-[12px] font-semibold text-navy/70">
                  {ROADMAP.length} updates coming soon
                </span>
              </span>
              <span className="flex items-center gap-2">
                <span className="rounded-pill bg-yellow px-3 py-0.5 font-display text-[12px] font-bold text-indigo">
                  Coming soon
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo text-cream shadow-[0_3px_0_0_rgb(0_0_0/0.18)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${roadmapOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </span>
            </button>
          </h2>
          <div
            id="roadmap-panel"
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${roadmapOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            inert={!roadmapOpen}
          >
          <div className="overflow-hidden">
          <ul className="grid grid-cols-1 gap-2 px-2 pb-2 pt-2 sm:grid-cols-2 sm:px-3">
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
          </div>
          </div>
        </section>
      </div>
    </ScreenFrame>
  )
}
