import { useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { PupAvatar } from '@/components/PupAvatar'
import { Sheet } from '@/components/Sheet'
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
          <div className="rounded-[18px] border-2 border-turquoise bg-turquoise-soft p-4 text-indigo">
            <p className="text-[12px] font-extrabold uppercase tracking-wider text-navy/80">
              Pup Hint
            </p>
            <p className="mt-1 text-[16px] font-semibold leading-6">{hintText}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-chunky w-full bg-turquoise py-3 text-on-turquoise"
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
        <div className="flex flex-col gap-4">
          <p className="text-[15px] leading-6 text-navy">
            You do not have an activated helper pup yet. Complete a Community Level to collect a pup,
            then pass its short activation challenge in <strong>Pup Collection</strong>!
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                onClose()
                navigate('/pups')
              }}
              className="btn-chunky w-full bg-yellow py-3 text-indigo"
            >
              Open Pup Collection
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-chunky w-full bg-indigo-soft py-3 text-indigo"
            >
              Keep trying on my own
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-[14px] leading-5 text-navy">
            Pick an activated pup helper to get a clue ({hintsRemaining} hint
            {hintsRemaining === 1 ? '' : 's'} left in this activity):
          </p>
          <ul className="grid grid-cols-2 gap-2.5">
            {activatedSkills.map((skill) => {
              const s = SKILL_BY_ID[skill.id] ?? skill
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onUseHint(s.id)}
                    className="flex w-full items-center gap-2.5 rounded-[18px] bg-indigo-soft/60 p-2.5 text-left transition-transform hover:-translate-y-0.5 hover:bg-turquoise-soft active:scale-[0.98]"
                  >
                    <PupAvatar pup={s.pup} size={48} plain />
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
