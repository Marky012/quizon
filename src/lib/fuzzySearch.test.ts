import { describe, expect, it } from 'vitest'
import { editDistance, searchItems, type SearchableItem } from './fuzzySearch'

const ITEMS: SearchableItem[] = [
  {
    id: 1,
    title: 'Maricangcang Lake',
    topic: 'Main Idea & Inverted Pyramid',
    keywords: ['level 1', 'max', 'open'],
  },
  {
    id: 2,
    title: 'Simifru Banana Farm',
    topic: 'News Report & 5W1H',
    keywords: ['level 2', 'tala', 'open'],
  },
  {
    id: 5,
    title: 'Semacio Store',
    topic: 'Making Generalizations',
    keywords: ['level 5', 'kobe', 'open'],
  },
]

describe('fuzzySearch', () => {
  it('computes editDistance accurately', () => {
    expect(editDistance('store', 'store')).toBe(0)
    expect(editDistance('semasio', 'semacio')).toBe(1)
    expect(editDistance('kobe', '')).toBe(4)
  })

  it('finds exact and multi-word substring matches', () => {
    const res = searchItems('semacio', ITEMS)
    expect(res.matches.map((m) => m.id)).toEqual([5])
    expect(res.didYouMean).toBeNull()
  })

  it('suggests the closest spelling fix when zero results match', () => {
    const res1 = searchItems('semasio', ITEMS)
    expect(res1.matches).toHaveLength(0)
    expect(res1.didYouMean).toBe('Semacio Store')

    const res2 = searchItems('marikangkang', ITEMS)
    expect(res2.matches).toHaveLength(0)
    expect(res2.didYouMean).toBe('Maricangcang Lake')
    expect(res2.suggestedQueries.length).toBeGreaterThan(0)
  })

  it('returns fallback search suggestions even for gibberish', () => {
    const res = searchItems('zzzzxxxx', ITEMS)
    expect(res.matches).toHaveLength(0)
    expect(res.didYouMean).toBeNull()
    expect(res.suggestedQueries.length).toBeGreaterThan(0)
  })
})
