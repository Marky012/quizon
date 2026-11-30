import { describe, expect, it } from 'vitest'
import { PUP_BY_ID, SKILL_BY_ID } from '@/content/manifest'
import { loadSessionLevel, SESSION_SUMMARIES } from './index'
import { SESSION_1 } from './session1'
import { SESSION_2 } from './session2'
import { SESSION_3 } from './session3'
import { SESSION_4 } from './session4'
import { SESSION_5 } from './session5'
import { SessionLevelDataSchema } from './types'

const SESSIONS = [SESSION_1, SESSION_2, SESSION_3, SESSION_4, SESSION_5] as const

describe('SESSION_SUMMARIES', () => {
  it('lists all 8 community levels with 1-5 playable and 6-8 coming soon', () => {
    expect(SESSION_SUMMARIES).toHaveLength(8)
    expect(SESSION_SUMMARIES.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    for (const s of SESSION_SUMMARIES) {
      expect(PUP_BY_ID).toHaveProperty(s.rewardPupId)
      expect(SKILL_BY_ID).toHaveProperty(s.skillId)
      expect(s.mapPos.x).toBeGreaterThan(0)
      expect(s.mapPos.y).toBeGreaterThan(0)
      expect(s.playable).toBe(s.id <= 5)
    }
  })

  it('loads Sessions 1-5 dynamically and returns null for 6-8', async () => {
    for (const id of [1, 2, 3, 4, 5]) {
      const loaded = await loadSessionLevel(id)
      expect(loaded?.id).toBe(id)
    }
    expect(await loadSessionLevel(6)).toBeNull()
    expect(await loadSessionLevel(99)).toBeNull()
  })
})

describe('Sessions 1-5 content integrity', () => {
  it.each(SESSIONS)('Level $id ($locationName) passes schema and referential checks', (level) => {
    const parsed = SessionLevelDataSchema.safeParse(level)
    expect(parsed.success, parsed.success ? '' : parsed.error.message).toBe(true)
    expect(PUP_BY_ID).toHaveProperty(level.rewardPupId)
    expect(SKILL_BY_ID).toHaveProperty(level.skillId)

    const seenStepIds = new Set<string>()
    for (const stage of Object.values(level.stages)) {
      expect(stage.steps.length).toBeGreaterThan(0)
      for (const step of stage.steps) {
        expect(seenStepIds.has(step.id), `Duplicate step id ${step.id}`).toBe(false)
        seenStepIds.add(step.id)

        if (step.kind === 'single-choice') {
          const ids = new Set(step.options.map((o) => o.id))
          expect(ids.has(step.correctId), `${step.id} correctId missing`).toBe(true)
        } else if (step.kind === 'multi-select') {
          const ids = new Set(step.items.map((i) => i.id))
          expect(step.correctIds).toHaveLength(step.selectCount)
          for (const cid of step.correctIds) {
            expect(ids.has(cid), `${step.id} correctId ${cid} missing`).toBe(true)
          }
        } else if (step.kind === 'sort-groups') {
          const groupIds = new Set(step.groups.map((g) => g.id))
          for (const card of step.cards) {
            expect(groupIds.has(card.correctGroupId), `${step.id} bad group ${card.correctGroupId}`).toBe(true)
          }
        } else if (step.kind === 'pyramid') {
          const tierIds = new Set(step.tiers.map((t) => t.id))
          for (const card of step.cards) {
            expect(tierIds.has(card.correctTier)).toBe(true)
          }
        } else if (step.kind === 'order-rank') {
          const cardIds = new Set(step.cards.map((c) => c.id))
          expect(step.correctOrder).toHaveLength(step.cards.length)
          for (const id of step.correctOrder) {
            expect(cardIds.has(id)).toBe(true)
          }
        } else if (step.kind === 'match-slots') {
          const choiceIds = new Set(step.choices.map((c) => c.id))
          for (const slot of step.slots) {
            expect(choiceIds.has(slot.correctChoiceId), `${step.id} bad choice ${slot.correctChoiceId}`).toBe(true)
          }
          if (step.layout === 'paragraph') {
            expect(step.paragraphTemplate).toBeTruthy()
            for (const slot of step.slots) {
              expect(step.paragraphTemplate).toContain(`{{${slot.id}}}`)
            }
          }
        } else if (step.kind === 'two-step-vault') {
          expect(step.step1Options.some((o) => o.id === step.step1CorrectId)).toBe(true)
          expect(step.step2Options.some((o) => o.id === step.step2CorrectId)).toBe(true)
        } else if (step.kind === 'sentence-builder') {
          for (const part of step.parts) {
            expect(part.options.some((o) => o.id === part.correctId), `${step.id} ${part.id}`).toBe(
              true,
            )
          }
        }
      }
    }
  })
})
