import { describe, expect, it } from 'vitest'
import { SESSION_SUMMARIES } from '@/content/sessions'
import {
  calculateStageCoins,
  completedLevelsCount,
  completedStagesCount,
  freshSessionProgress,
  isLevelComplete,
  isLevelUnlocked,
  isStageUnlocked,
  STAGE_COIN_REWARDS,
} from './sessionProgression'

describe('sessionProgression rules', () => {
  it('unlocks Level 1 immediately and keeps Levels 2-8 locked initially', () => {
    const progress = freshSessionProgress()
    expect(isLevelUnlocked(1, progress, SESSION_SUMMARIES)).toBe(true)
    expect(isLevelUnlocked(2, progress, SESSION_SUMMARIES)).toBe(false)
    expect(isLevelUnlocked(5, progress, SESSION_SUMMARIES)).toBe(false)
  })

  it('gates Easy, Medium, and Hard behind Discussion -> Easy -> Medium', () => {
    const progress = freshSessionProgress()
    expect(isStageUnlocked(1, 'discussion', progress, SESSION_SUMMARIES)).toBe(true)
    expect(isStageUnlocked(1, 'easy', progress, SESSION_SUMMARIES)).toBe(false)
    expect(isStageUnlocked(1, 'medium', progress, SESSION_SUMMARIES)).toBe(false)
    expect(isStageUnlocked(1, 'hard', progress, SESSION_SUMMARIES)).toBe(false)

    progress[1]!.discussionDone = true
    expect(isStageUnlocked(1, 'easy', progress, SESSION_SUMMARIES)).toBe(true)
    expect(isStageUnlocked(1, 'medium', progress, SESSION_SUMMARIES)).toBe(false)

    progress[1]!.easy.completed = true
    expect(isStageUnlocked(1, 'medium', progress, SESSION_SUMMARIES)).toBe(true)
    expect(isStageUnlocked(1, 'hard', progress, SESSION_SUMMARIES)).toBe(false)

    progress[1]!.medium.completed = true
    expect(isStageUnlocked(1, 'hard', progress, SESSION_SUMMARIES)).toBe(true)
  })

  it('unlocks Level 2 only when all 4 stages of Level 1 are complete', () => {
    const progress = freshSessionProgress()
    progress[1]!.discussionDone = true
    progress[1]!.easy.completed = true
    progress[1]!.medium.completed = true
    expect(isLevelComplete(progress[1])).toBe(false)
    expect(isLevelUnlocked(2, progress, SESSION_SUMMARIES)).toBe(false)

    progress[1]!.hard.completed = true
    expect(isLevelComplete(progress[1])).toBe(true)
    expect(isLevelUnlocked(2, progress, SESSION_SUMMARIES)).toBe(true)
    expect(completedLevelsCount(progress, SESSION_SUMMARIES)).toBe(1)
    expect(completedStagesCount(progress)).toBe(4)
  })

  it('unlocks Level 5 when Level 4 completes and keeps Coming Soon Levels 6-8 locked', () => {
    const progress = freshSessionProgress()
    progress[4] = {
      ...progress[4]!,
      discussionDone: true,
      easy: { ...progress[4]!.easy, completed: true },
      medium: { ...progress[4]!.medium, completed: true },
      hard: { ...progress[4]!.hard, completed: true },
    }
    expect(isLevelUnlocked(5, progress, SESSION_SUMMARIES)).toBe(true)

    progress[5] = {
      ...progress[5]!,
      discussionDone: true,
      easy: { ...progress[5]!.easy, completed: true },
      medium: { ...progress[5]!.medium, completed: true },
      hard: { ...progress[5]!.hard, completed: true },
    }
    expect(isLevelUnlocked(6, progress, SESSION_SUMMARIES)).toBe(false)
  })

  it('calculates stage coins with accuracy bonuses on first completion and flat replay bonus', () => {
    expect(calculateStageCoins('easy', 100, true)).toBe(STAGE_COIN_REWARDS.easy + 15)
    expect(calculateStageCoins('medium', 80, true)).toBe(STAGE_COIN_REWARDS.medium + 10)
    expect(calculateStageCoins('hard', 60, true)).toBe(STAGE_COIN_REWARDS.hard)
    expect(calculateStageCoins('easy', 100, false)).toBe(10)
  })
})
