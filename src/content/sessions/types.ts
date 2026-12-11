import { z } from 'zod'

/* ===========================================================================
   SESSION TYPES & ZOD SCHEMAS
   ---------------------------------------------------------------------------
   Each of the 8 Community Levels contains:
     1. Discussion (guided teaching + interactive checks)
     2. Easy Level Activity
     3. Medium Level Activity
     4. Hard Level Activity
   All 7 step kinds correspond directly to the mechanics in SESSION-1..4.docx.
   =========================================================================== */

export const SessionStageIdSchema = z.enum(['discussion', 'easy', 'medium', 'hard'])
export type SessionStageId = z.infer<typeof SessionStageIdSchema>

export const CardoMoodSchema = z.enum([
  'idle',
  'welcome',
  'explain',
  'celebrate',
  'encourage',
  'victory',
])
export type CardoMood = z.infer<typeof CardoMoodSchema>

export const ClueBadgeSchema = z.object({
  title: z.string().min(1),
  definition: z.string().min(1),
})
export type ClueBadge = z.infer<typeof ClueBadgeSchema>

export const NewspaperPartSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  text: z.string().min(1),
})
export type NewspaperPart = z.infer<typeof NewspaperPartSchema>

export const ReviewCardSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  clues: z.string().optional(),
})
export type ReviewCard = z.infer<typeof ReviewCardSchema>

const StepBase = {
  id: z.string().min(1),
  title: z.string().optional(),
  passageTitle: z.string().optional(),
  passage: z.string().optional(),
  clueImage: z.string().optional(),
  clueImageAlt: z.string().optional(),
  clueGallery: z
    .array(
      z.object({
        image: z.string().min(1),
        label: z.string().min(1),
      }),
    )
    .optional(),
  cardoPrompt: z.string().optional(),
  cardoMood: CardoMoodSchema.optional(),
}

export const BriefingStepSchema = z.object({
  ...StepBase,
  kind: z.literal('briefing'),
  body: z.string().min(1),
  sceneImage: z.string().optional(),
  clueBadge: ClueBadgeSchema.optional(),
  newspaperPreview: z.array(NewspaperPartSchema).optional(),
  reviewCards: z.array(ReviewCardSchema).optional(),
  ctaLabel: z.string().min(1),
})

export const SingleChoiceStepSchema = z.object({
  ...StepBase,
  kind: z.literal('single-choice'),
  prompt: z.string().min(1),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        feedback: z.string().optional(),
      }),
    )
    .min(2),
  correctId: z.string().min(1),
  mode: z.enum(['guided', 'graded']),
  hint: z.string().min(1),
  explanation: z.string().min(1),
  clueBadge: ClueBadgeSchema.optional(),
  newspaperPart: NewspaperPartSchema.optional(),
  purposeBoardTag: z.string().optional(),
})

export const MultiSelectStepSchema = z.object({
  ...StepBase,
  kind: z.literal('multi-select'),
  prompt: z.string().min(1),
  selectCount: z.number().int().positive(),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .min(2),
  correctIds: z.array(z.string().min(1)).min(1),
  mode: z.enum(['guided', 'graded']),
  hint: z.string().min(1),
  explanation: z.string().min(1),
  retryFeedback: z.string().optional(),
  clueBadge: ClueBadgeSchema.optional(),
})

export const SortGroupsStepSchema = z.object({
  ...StepBase,
  kind: z.literal('sort-groups'),
  prompt: z.string().min(1),
  groups: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        accent: z.string().optional(),
      }),
    )
    .min(2),
  cards: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        correctGroupId: z.string().min(1),
        hint: z.string().optional(),
      }),
    )
    .min(2),
  hint: z.string().min(1),
  explanation: z.string().min(1),
})

export const PyramidTierIdSchema = z.enum(['top', 'middle', 'bottom'])
export type PyramidTierId = z.infer<typeof PyramidTierIdSchema>

export const PyramidStepSchema = z.object({
  ...StepBase,
  kind: z.literal('pyramid'),
  prompt: z.string().min(1),
  tiers: z
    .array(
      z.object({
        id: PyramidTierIdSchema,
        label: z.string().min(1),
      }),
    )
    .length(3),
  cards: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        correctTier: PyramidTierIdSchema,
      }),
    )
    .min(3),
  hint: z.string().min(1),
  explanation: z.string().min(1),
  clueBadge: ClueBadgeSchema.optional(),
})

export const OrderRankStepSchema = z.object({
  ...StepBase,
  kind: z.literal('order-rank'),
  prompt: z.string().min(1),
  slotLabels: z.array(z.string().min(1)).optional(),
  cards: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().optional(),
        text: z.string().min(1),
      }),
    )
    .min(2),
  correctOrder: z.array(z.string().min(1)).min(2),
  hint: z.string().min(1),
  explanation: z.string().min(1),
})

export const MatchSlotsStepSchema = z.object({
  ...StepBase,
  kind: z.literal('match-slots'),
  prompt: z.string().min(1),
  layout: z.enum(['cards', 'paragraph']),
  paragraphTemplate: z.string().optional(),
  slots: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        prompt: z.string().optional(),
        iconImage: z.string().optional(),
        correctChoiceId: z.string().min(1),
      }),
    )
    .min(2),
  choices: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .min(2),
  hint: z.string().min(1),
  explanation: z.string().min(1),
})

export const TwoStepVaultStepSchema = z.object({
  ...StepBase,
  kind: z.literal('two-step-vault'),
  passageTitle: z.string().min(1),
  passage: z.string().min(1),
  prompt: z.string().min(1),
  step1Prompt: z.string().min(1),
  step1Options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .min(2),
  step1CorrectId: z.string().min(1),
  step2Prompt: z.string().min(1),
  step2Options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .min(2),
  step2CorrectId: z.string().min(1),
  hint: z.string().min(1),
  explanation: z.string().min(1),
})

export const SentenceBuilderStepSchema = z.object({
  ...StepBase,
  kind: z.literal('sentence-builder'),
  prompt: z.string().min(1),
  previewLabel: z.string().optional(),
  parts: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        options: z
          .array(
            z.object({
              id: z.string().min(1),
              text: z.string().min(1),
            }),
          )
          .min(2),
        correctId: z.string().min(1),
      }),
    )
    .min(2),
  hint: z.string().min(1),
  explanation: z.string().min(1),
})

export const SessionStepSchema = z.discriminatedUnion('kind', [
  BriefingStepSchema,
  SingleChoiceStepSchema,
  MultiSelectStepSchema,
  SortGroupsStepSchema,
  PyramidStepSchema,
  OrderRankStepSchema,
  MatchSlotsStepSchema,
  TwoStepVaultStepSchema,
  SentenceBuilderStepSchema,
])
export type SessionStep = z.infer<typeof SessionStepSchema>

export const SessionStageDataSchema = z.object({
  id: SessionStageIdSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  introMood: CardoMoodSchema,
  steps: z.array(SessionStepSchema).min(1),
  completionTitle: z.string().min(1),
  completionMessage: z.string().min(1),
  nextCtaLabel: z.string().optional(),
})
export type SessionStageData = z.infer<typeof SessionStageDataSchema>

export const SessionLevelDataSchema = z.object({
  id: z.number().int().min(1).max(8),
  slug: z.string().min(1),
  locationName: z.string().min(1),
  title: z.string().min(1),
  competencyCode: z.string().min(1),
  competencyTitle: z.string().min(1),
  shortTopic: z.string().min(1),
  rewardPupId: z.string().min(1),
  skillId: z.string().min(1),
  sceneImage: z.string().min(1),
  stages: z.object({
    discussion: SessionStageDataSchema,
    easy: SessionStageDataSchema,
    medium: SessionStageDataSchema,
    hard: SessionStageDataSchema,
  }),
})
export type SessionLevelData = z.infer<typeof SessionLevelDataSchema>

export interface SessionSummary {
  id: number
  locationName: string
  shortTopic: string
  competencyTitle: string
  rewardPupId: string
  skillId: string
  sceneImage: string
  badgeImage?: string
  mapPos: { x: number; y: number }
  playable: boolean
}
