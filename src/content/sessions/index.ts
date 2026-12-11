import type { SessionLevelData, SessionSummary } from './types'

/* ===========================================================================
   SESSION SUMMARIES & LAZY LOADER
   ---------------------------------------------------------------------------
   Lightweight metadata for all 8 Community Map levels. Levels 1-5 hold full
   authored content from SESSION-1..5.docx and are code-split via dynamic
   imports so the initial bundle stays small. Levels 6-8 are Coming Soon
   placeholders until the education collaborators deliver Sessions 6-8.
   =========================================================================== */

export const SESSION_SUMMARIES: readonly SessionSummary[] = [
  {
    id: 1,
    locationName: 'Maricangcang Lake',
    shortTopic: 'Main Idea & Inverted Pyramid',
    competencyTitle: 'Noting important information through outlining (inverted pyramid)',
    rewardPupId: 'max',
    skillId: 'main-topic',
    sceneImage: '/assets/quest/scene-level-1.webp',
    badgeImage: '/assets/quest/map-badge-level-1.webp',
    mapPos: { x: 55.0, y: 89.9 },
    playable: true,
  },
  {
    id: 2,
    locationName: 'Simifru Banana Farm',
    shortTopic: 'News Report & 5W1H',
    competencyTitle: 'Identifying Text Types: News Report & 5W1H Details',
    rewardPupId: 'tala',
    skillId: 'text-type',
    sceneImage: '/assets/quest/scene-level-2.webp',
    badgeImage: '/assets/quest/map-badge-level-2.webp',
    mapPos: { x: 56.1, y: 76.6 },
    playable: true,
  },
  {
    id: 3,
    locationName: 'Quezon Barangay Hall',
    shortTopic: "Author's Purpose",
    competencyTitle: "Identifying Author's Purpose: Entertain, Inform, Explain, Describe",
    rewardPupId: 'pipoy',
    skillId: 'purpose',
    sceneImage: '/assets/quest/scene-level-3.webp',
    badgeImage: '/assets/quest/map-badge-level-3.webp',
    mapPos: { x: 22.5, y: 67.6 },
    playable: true,
  },
  {
    id: 4,
    locationName: 'Quezon Tabogs Restaurant',
    shortTopic: 'Drawing Conclusions',
    competencyTitle: 'Drawing Conclusions Using Clues and Prior Knowledge',
    rewardPupId: 'waffle',
    skillId: 'wh-questions',
    sceneImage: '/assets/quest/scene-level-4.webp',
    badgeImage: '/assets/quest/map-badge-level-4.webp',
    mapPos: { x: 50.8, y: 55.4 },
    playable: true,
  },
  {
    id: 5,
    locationName: 'Semacio Store',
    shortTopic: 'Making Generalizations',
    competencyTitle: 'Making Generalizations from Informational Texts',
    rewardPupId: 'kobe',
    skillId: 'key-details',
    sceneImage: '/assets/quest/scene-level-5.webp',
    badgeImage: '/assets/quest/map-badge-level-5.webp',
    mapPos: { x: 82.0, y: 48.8 },
    playable: true,
  },
  {
    id: 6,
    locationName: 'Community Stop 6',
    shortTopic: 'Session 6 (Coming Soon)',
    competencyTitle: 'Upcoming Barangay Quezon Reading Mission',
    rewardPupId: 'scarlett',
    skillId: 'sequence',
    sceneImage: '/assets/quest/scene-reading-corner.webp',
    mapPos: { x: 54.9, y: 42.2 },
    playable: false,
  },
  {
    id: 7,
    locationName: 'Community Stop 7',
    shortTopic: 'Session 7 (Coming Soon)',
    competencyTitle: 'Upcoming Barangay Quezon Reading Mission',
    rewardPupId: 'franky',
    skillId: 'fact-opinion',
    sceneImage: '/assets/quest/scene-reading-corner.webp',
    mapPos: { x: 34.1, y: 32.2 },
    playable: false,
  },
  {
    id: 8,
    locationName: 'Community Stop 8',
    shortTopic: 'Session 8 (Coming Soon)',
    competencyTitle: 'Upcoming Barangay Quezon Reading Mission',
    rewardPupId: 'coco',
    skillId: 'characters',
    sceneImage: '/assets/quest/scene-reading-corner.webp',
    mapPos: { x: 71.1, y: 24.5 },
    playable: false,
  },
] as const

export function getSessionSummary(levelId: number): SessionSummary | null {
  return SESSION_SUMMARIES.find((s) => s.id === levelId) ?? null
}

export async function loadSessionLevel(levelId: number): Promise<SessionLevelData | null> {
  switch (levelId) {
    case 1:
      return (await import('./session1')).SESSION_1
    case 2:
      return (await import('./session2')).SESSION_2
    case 3:
      return (await import('./session3')).SESSION_3
    case 4:
      return (await import('./session4')).SESSION_4
    case 5:
      return (await import('./session5')).SESSION_5
    default:
      return null
  }
}
