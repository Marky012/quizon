import type { SessionStageId, SessionSummary } from '@/content/sessions/types'

/* ===========================================================================
   SESSION PROGRESSION - pure rules for the 8-level Community Map flow.
   ---------------------------------------------------------------------------
   Each level holds four sequential stops:
     discussion -> easy -> medium -> hard
   Discussion must finish before Easy/Medium/Hard unlock so learners always
   study the concept before attempting the activities.
   =========================================================================== */

export const SESSION_STAGE_ORDER: readonly SessionStageId[] = [
  'discussion',
  'easy',
  'medium',
  'hard',
] as const

export const SESSION_HINTS_PER_ACTIVITY = 3

export const STAGE_COIN_REWARDS: Record<SessionStageId, number> = {
  discussion: 25,
  easy: 40,
  medium: 50,
  hard: 60,
}

export const LEVEL_COMPLETE_BONUS_COINS = 100

export interface SessionStageRecord {
  completed: boolean
  bestScore: number
  attempts: number
  independentCorrect: number
  totalAnswered: number
  hintsUsed: number
}

export interface SessionLevelProgress {
  discussionDone: boolean
  easy: SessionStageRecord
  medium: SessionStageRecord
  hard: SessionStageRecord
  rewardClaimed: boolean
}

export function freshStageRecord(): SessionStageRecord {
  return {
    completed: false,
    bestScore: 0,
    attempts: 0,
    independentCorrect: 0,
    totalAnswered: 0,
    hintsUsed: 0,
  }
}

export function freshLevelProgress(): SessionLevelProgress {
  return {
    discussionDone: false,
    easy: freshStageRecord(),
    medium: freshStageRecord(),
    hard: freshStageRecord(),
    rewardClaimed: false,
  }
}

export function freshSessionProgress(): Record<number, SessionLevelProgress> {
  const out: Record<number, SessionLevelProgress> = {}
  for (let id = 1; id <= 8; id++) {
    out[id] = freshLevelProgress()
  }
  return out
}

export function isLevelComplete(progress: SessionLevelProgress | undefined): boolean {
  if (!progress) return false
  return (
    progress.discussionDone &&
    progress.easy.completed &&
    progress.medium.completed &&
    progress.hard.completed
  )
}

export function isStageCompleted(
  progress: SessionLevelProgress | undefined,
  stage: SessionStageId,
): boolean {
  if (!progress) return false
  if (stage === 'discussion') return progress.discussionDone
  return progress[stage].completed
}

export function isLevelUnlocked(
  levelId: number,
  progress: Record<number, SessionLevelProgress>,
  summaries: readonly SessionSummary[],
): boolean {
  const summary = summaries.find((s) => s.id === levelId)
  if (!summary || !summary.playable) return false
  if (levelId === 1) return true
  return isLevelComplete(progress[levelId - 1])
}

export function isStageUnlocked(
  levelId: number,
  stage: SessionStageId,
  progress: Record<number, SessionLevelProgress>,
  summaries: readonly SessionSummary[],
): boolean {
  if (!isLevelUnlocked(levelId, progress, summaries)) return false
  const lp = progress[levelId]
  if (stage === 'discussion') return true
  if (stage === 'easy') return Boolean(lp?.discussionDone)
  if (stage === 'medium') return Boolean(lp?.discussionDone && lp?.easy.completed)
  return Boolean(lp?.discussionDone && lp?.easy.completed && lp?.medium.completed)
}

export function completedLevelsCount(
  progress: Record<number, SessionLevelProgress>,
  summaries: readonly SessionSummary[],
): number {
  return summaries.filter((s) => s.playable && isLevelComplete(progress[s.id])).length
}

export function completedStagesCount(progress: Record<number, SessionLevelProgress>): number {
  let count = 0
  for (const lp of Object.values(progress)) {
    if (!lp) continue
    if (lp.discussionDone) count += 1
    if (lp.easy.completed) count += 1
    if (lp.medium.completed) count += 1
    if (lp.hard.completed) count += 1
  }
  return count
}

export function calculateStageCoins(
  stage: SessionStageId,
  scorePct: number,
  firstCompletion: boolean,
): number {
  if (!firstCompletion) return 10
  const base = STAGE_COIN_REWARDS[stage]
  const bonus = scorePct >= 90 ? 15 : scorePct >= 75 ? 10 : 0
  return base + bonus
}
