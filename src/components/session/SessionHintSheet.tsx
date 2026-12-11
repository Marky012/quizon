import { useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { PupAvatar } from '@/components/PupAvatar'
import { PawGlyph } from '@/components/LessonParts'
import { Sheet } from '@/components/Sheet'
import { StateFeedback } from '@/components/StateFeedback'
import { SKILL_BY_ID } from '@/content/manifest'
import { selectActivatedPups, useGameStore } from '@/store/gameStore'

/* ===========================================================================
   SESSION HINT SHEET - pick an activated pup to reveal the step hint.
   ---------------------------------------------------------------------------
   Each activity allows up to 3 pup hints (SESSION_HINTS_PER_ACTIVITY). Only
   pups collected AND activated via Pup Collection appear as active helpers.
   =========================================================================== */

export function SessionHintSheet({
  open,
  onClose,
  hintsRemaining,
  hintText,
  stepRevealed,
  onUseHint,
}: {
  open: boolean
  onClose: () => void
  hintsRemaining: number
  hintText: string | null
  stepRevealed: boolean
  onUseHint: (skillId: string) => void
}) {
  const navigate = useNavigate()
  const activatedSkills = useGameStore(useShallow(selectActivatedPups))

  return (
    <Sheet open={open} onClose={onClose} title="Pup Helper Hint">
      {stepRevealed && hintText ? (
        <div className="flex flex-col gap-4">
          <div className="card-cream flex items-start gap-3 rounded-[20px] border-2 border-turquoise p-4 text-indigo">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-turquoise text-on-turquoise shadow-xs"
            >
              <PawGlyph className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-pill bg-turquoise-soft px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo">
                Pup Hint
              </span>
              <p className="mt-1.5 text-[16px] font-semibold leading-6">{hintText}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-chunky min-h-[52px] w-full bg-turquoise py-3 text-on-turquoise"
          >
            Back to mission
          </button>
        </div>
      ) : hintsRemaining <= 0 ? (
        <div className="flex flex-col gap-4">
          <p className="text-[15px] leading-6 text-navy">
            You have used all 3 pup hints for this activity. Read the clues carefully — you can do it!
          </p>
          <button
            type="button"
            onClick={onClose}
            className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
          >
            Okay
          </button>
        </div>
      ) : activatedSkills.length === 0 ? (
        <StateFeedback
          variant="empty"
          compact
          title="No active pup helpers yet"
          reason="Complete a Community Level to collect a pup, then pass its 3-question check to unlock hints here."
          nextStep="Open Pup Collection to see your pups, or keep solving on your own!"
          action={{
            label: 'Open Pup Collection',
            tone: 'yellow',
            onClick: () => {
              onClose()
              navigate('/pups')
            },
          }}
          secondaryAction={{
            label: 'Keep trying on my own',
            tone: 'soft',
            onClick: onClose,
          }}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] font-semibold leading-5 text-navy">
              Pick an activated pup helper to get a clue.
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-yellow px-2.5 py-1 text-[12px] font-extrabold text-indigo tabular-nums">
              <PawGlyph className="h-3.5 w-3.5" />
              {hintsRemaining} hint{hintsRemaining === 1 ? '' : 's'} left
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
            {activatedSkills.map((skill) => {
              const s = SKILL_BY_ID[skill.id] ?? skill
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onUseHint(s.id)}
                    className="card-cream flex min-h-[64px] w-full items-center gap-2.5 rounded-[18px] border-2 border-transparent p-2.5 text-left transition-transform hover:-translate-y-0.5 hover:border-turquoise active:scale-[0.98]"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-turquoise-soft">
                      <PupAvatar pup={s.pup} size={44} plain />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[16px] font-bold leading-5 text-indigo">
                        {s.pup.name}
                      </span>
                      <span className="block truncate text-[12px] font-semibold text-navy/80">
                        {s.name}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Sheet>
  )
}
