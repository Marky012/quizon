/* ===========================================================================
   FUZZY SEARCH HELPERS (HCI State 6: No Search Results)
   ---------------------------------------------------------------------------
   Supports fast typo-tolerant filtering across Community Map levels/skills
   and provides a "Did you mean...?" fix plus clickable next-search chips when
   zero results match so Grade 5 learners are never dead-ended by spelling slips.
   =========================================================================== */

export interface SearchableItem {
  id: number | string
  title: string
  topic: string
  keywords: string[]
}

export interface FuzzySearchResult<T extends SearchableItem> {
  matches: T[]
  didYouMean: string | null
  suggestedQueries: string[]
}

const DEFAULT_SUGGESTIONS = [
  'Maricangcang Lake',
  'Semacio Store',
  'Making Generalizations',
  '5W1H',
]

/** Classic Levenshtein edit distance on lowercase ASCII strings. */
export function editDistance(aRaw: string, bRaw: string): number {
  const a = aRaw.trim().toLowerCase()
  const b = bRaw.trim().toLowerCase()
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array<number>(b.length + 1)

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1]! + 1, prev[j]! + 1, prev[j - 1]! + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]!
  }
  return prev[b.length]!
}

function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function searchItems<T extends SearchableItem>(
  query: string,
  items: readonly T[],
): FuzzySearchResult<T> {
  const clean = normalize(query)
  if (!clean) {
    return {
      matches: [...items],
      didYouMean: null,
      suggestedQueries: DEFAULT_SUGGESTIONS,
    }
  }

  const tokens = clean.split(' ')
  const directMatches: T[] = []

  for (const item of items) {
    const haystack = normalize([item.title, item.topic, ...item.keywords].join(' '))
    const allTokensFound = tokens.every((tok) => haystack.includes(tok))
    if (allTokensFound) directMatches.push(item)
  }

  if (directMatches.length > 0) {
    return {
      matches: directMatches,
      didYouMean: null,
      suggestedQueries: DEFAULT_SUGGESTIONS,
    }
  }

  // Zero direct matches: look for the closest phrase or word for "Did you mean?"
  const candidateLabels = new Set<string>()
  for (const item of items) {
    candidateLabels.add(item.title)
    candidateLabels.add(item.topic)
  }

  let bestLabel: string | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const label of candidateLabels) {
    const labelNorm = normalize(label)
    const fullDist = editDistance(clean, labelNorm)
    const fullAllowed = Math.max(2, Math.floor(Math.max(clean.length, labelNorm.length) * 0.38))
    let candidateScore: number | null = fullDist <= fullAllowed ? fullDist : null

    if (tokens.length === 1) {
      for (const word of labelNorm.split(' ')) {
        if (word.length < 3) continue
        const wDist = editDistance(clean, word)
        const wAllowed = Math.max(1, Math.floor(Math.max(clean.length, word.length) * 0.42))
        if (wDist <= wAllowed && (candidateScore === null || wDist < candidateScore)) {
          candidateScore = wDist
        }
      }
    }

    if (candidateScore !== null && candidateScore < bestScore) {
      bestScore = candidateScore
      bestLabel = label
    }
  }

  const suggestions = items
    .slice(0, 4)
    .map((item) => item.title)
    .filter((label) => label !== bestLabel)

  return {
    matches: [],
    didYouMean: bestLabel,
    suggestedQueries: suggestions.length > 0 ? suggestions : DEFAULT_SUGGESTIONS,
  }
}
