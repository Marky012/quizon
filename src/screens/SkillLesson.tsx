import { useState, type CSSProperties } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScreenFrame, useBack } from '@/components/ScreenFrame'
import { SkillSymbol } from '@/components/SkillSymbol'
import { PupAvatar } from '@/components/PupAvatar'
import { TeacherNote, BookGlyph, CheckGlyph } from '@/components/LessonParts'
import { SKILL_BY_ID } from '@/content/manifest'
import { PASSAGE_BY_ID } from '@/content/texts'
import { accentGlowVar, accentInk, accentVar } from '@/lib/accents'
import { play } from '@/lib/audio'
import { useGameStore } from '@/store/gameStore'

/* ===========================================================================
   THE INTERACTIVE LESSON (2026-10-24 Woof School Modernization)

   THE PEDAGOGY:
     1. THE RULE: Plain, high-contrast, supported by the helper pup's mnemonic & hint.
     2. WORKED EXAMPLE: Demonstrated directly on real passages from the bank.
     3. THE CHECK: The 5-item pre-test where perfection earns the helper pup.

   VISUAL LANGUAGE:
     Matches the Woof School Indigo Depth card (.school-card) with the lit corner
     accent glow, hairline border, floating cut-out pup sticker with halo,
     and clear step navigation.
   =========================================================================== */

export function SkillLesson() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const back = useBack()
  const [step, setStep] = useState<0 | 1>(0)

  const skill = SKILL_BY_ID[id]
  const completeLesson = useGameStore((s) => s.completeLesson)
  const isEarned = useGameStore((s) => s.skills.find((k) => k.id === id)?.pupEarned ?? false)

  if (!skill) {
    return (
      <ScreenFrame title="Lesson" onBack={back}>
        <p className="card-cream p-4 text-indigo">That lesson does not exist.</p>
      </ScreenFrame>
    )
  }

  const example = PASSAGE_BY_ID.T1
  const glow = accentGlowVar(skill.pup.accent)
  const accent = accentVar(skill.pup.accent)
  const ink = accentInk(skill.pup.accent)

  const finish = () => {
    play('unlock')
    completeLesson(skill.id)
    navigate(`/pretest/${skill.id}`)
  }

  return (
    <ScreenFrame
      title={skill.name}
      subtitle={skill.purpose}
      onBack={back}
      bar={
        <button
          type="button"
          onClick={() => {
            play('tap')
            if (step >= 1) finish()
            else setStep(1)
          }}
          className="btn-chunky flex w-full items-center justify-center gap-2 bg-turquoise py-4 text-[19px] text-on-turquoise shadow-[0_12px_24px_-10px_rgb(0_210_196/0.5)] transition-transform active:scale-[0.98]"
        >
          <span>{step >= 1 ? 'Take the check (5 items)' : 'Show me an example'}</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      }
    >
      <div className="flex flex-col gap-5 pb-4">
        {/* STEP TRAIL: 3 sequential steps, done steps turn lime with a check */}
        <ol aria-label="Lesson steps" className="flex flex-wrap items-center gap-1.5 px-0.5">
          {(['The Rule', 'Example', 'Pre-Test'] as const).map((label, idx) => {
            const done = idx < step
            const current = idx === step
            return (
              <li key={label} className="flex items-center gap-1.5">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`h-1 w-4 rounded-full ${idx <= step ? 'bg-lime' : 'bg-navy/15'}`}
                  />
                )}
                <span
                  aria-current={current ? 'step' : undefined}
                  className={`flex h-8 items-center gap-1.5 rounded-pill pl-1 pr-3 text-[12px] font-extrabold tracking-wide transition-colors ${
                    current
                      ? 'bg-indigo text-cream shadow-sm'
                      : done
                        ? 'bg-lime text-on-lime'
                        : 'bg-cream/80 text-navy/60 ring-1 ring-navy/10'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 items-center justify-center rounded-full font-display text-[12px] ${
                      current ? 'bg-yellow text-indigo' : done ? 'bg-white/60' : 'bg-indigo-soft'
                    }`}
                  >
                    {done ? <CheckGlyph className="h-3.5 w-3.5" /> : idx + 1}
                  </span>
                  {label}
                </span>
              </li>
            )
          })}
        </ol>

        {/* HERO RULE CARD: mt-6 headroom ensures the floating pup (-top-11) never collides with or covers the step trail */}
        <section
          className="school-card halo-right group relative mt-6 overflow-visible rounded-[24px] p-5 pt-6 text-cream"
          style={{ '--skill-accent': glow } as CSSProperties}
        >
          {/* FLOATING PUP CUT-OUT STICKER */}
          <div className="pointer-events-none absolute -top-11 right-2 z-20 block animate-float">
            <div className="school-pup block">
              <PupAvatar
                pup={skill.pup}
                size={144}
                plain
                className="drop-shadow-[0_4px_0_rgba(26,43,76,0.55)] drop-shadow-[0_14px_18px_rgba(8,12,52,0.45)]"
              />
            </div>
          </div>

          {/* HELPER HEADER BAND */}
          <div className="relative z-10 flex max-w-[calc(100%-110px)] flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] shadow-sm"
                style={{ backgroundColor: accent, color: ink }}
              >
                <SkillSymbol id={skill.symbol} size={18} color="currentColor" />
              </span>
              <span className="text-[12px] font-bold uppercase tracking-wider text-cream/70">
                Your Skill Helper
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight text-white">
                {skill.pup.name}
              </h1>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-cream/80 backdrop-blur-sm">
                {skill.pup.breed}
              </span>
            </div>
          </div>

          {/* RULE BODY */}
          <div className="relative z-10 mt-5 border-t border-white/15 pt-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-yellow ring-1 ring-yellow/40">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="h-3 w-3">
                  <path d="M12 2l2.4 7.2h7.6l-6.1 4.5 2.3 7.3-6.2-4.6-6.2 4.6 2.3-7.3-6.1-4.5h7.6z" />
                </svg>
                The Core Rule
              </span>
              {isEarned && (
                <span className="inline-flex items-center gap-1 rounded-full bg-lime/20 px-2 py-0.5 text-[10px] font-bold text-lime ring-1 ring-lime/40">
                  Pup Earned <CheckGlyph className="h-3 w-3" />
                </span>
              )}
            </div>

            <p className="rounded-[18px] bg-white/[0.08] p-3.5 text-[17px] font-semibold leading-[26px] text-white ring-1 ring-inset ring-white/15">
              {skill.rule}
            </p>

            {/* PUP'S READING TIP */}
            {skill.hint && (
              <div className="mt-4 rounded-[16px] bg-white/[0.07] p-3 ring-1 ring-inset ring-white/10 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-yellow">
                  {skill.pup.name}&apos;s Quick Tip
                </p>
                <p className="mt-1 text-[13px] leading-5 text-cream/90">
                  {skill.hint}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* WORKED EXAMPLE (Shown when step >= 1) */}
        {step >= 1 && example && (
          <section className="card-cream animate-slide-up rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-navy/10 pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-yellow text-indigo shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.14)]"
                >
                  <BookGlyph className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-[20px] font-bold leading-6 text-indigo">
                    Worked Example
                  </h2>
                  <p className="truncate text-[12.5px] font-semibold text-navy/70">{example.title}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                <span className="rounded-pill bg-turquoise-soft px-2.5 py-1 text-indigo">
                  {example.textType}
                </span>
                <span className="rounded-pill bg-yellow-soft px-2.5 py-1 text-indigo">
                  to {example.purpose}
                </span>
              </div>
            </div>

            <div className="passage rounded-[18px] border border-indigo/10 bg-[#fffdf7] p-4 text-[15.5px] leading-[1.7] text-indigo sm:text-[16px]">
              {example.sentences.slice(0, 3).join(' ')}
            </div>

            <div className="mt-3 flex items-start gap-2.5 rounded-[16px] bg-lime-soft p-3 text-[13.5px] leading-5 text-indigo">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-indigo"
              >
                <CheckGlyph className="h-4 w-4" />
              </span>
              <p>
                Notice how the text matches the rule for{' '}
                <span className="font-bold">{skill.name}</span>. Use this same strategy when you answer
                the 5 check questions!
              </p>
            </div>
          </section>
        )}

        {/* TEACHER REYES GUIDANCE NOTE (Dynamic Emotion: idle for Rule, hint for Worked Example) */}
        <TeacherNote emotion={step >= 1 ? 'hint' : 'idle'}>
          <p className="text-[14px] leading-snug text-indigo font-medium">
            {step >= 1 ? (
              <>
                Notice how the rule guides your reading in the example above.
                When you&apos;re ready, let&apos;s start the check!
              </>
            ) : (
              <>
                Do well on the check (get all 5 right) and{' '}
                <strong className="font-bold text-indigo">{skill.pup.name}</strong> joins your roster for good.
                You can retry as many times as you like!
              </>
            )}
          </p>
        </TeacherNote>
      </div>
    </ScreenFrame>
  )
}