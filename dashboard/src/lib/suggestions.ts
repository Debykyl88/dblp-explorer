import { api, type Author, type Venue } from '../api'
import { count, paperTitle } from './format'

export type Hit = { key: string; group: string; label: string; detail: string; href: string; author?: Author; venue?: Venue; type?: string | null }

const authorHit = (a: Author): Hit => ({ key: `a${a.author_id}`, group: 'Researchers', label: a.name, detail: count(a.papers, 'paper'), href: `/authors/${a.author_id}`, author: a })
const venueHit = (v: Venue): Hit => ({ key: `v${v.venue_id}`, group: 'Venues', label: v.name, detail: count(v.papers, 'paper'), href: `/venues/${v.venue_id}`, venue: v })

export async function suggestions(query: string, mode: 'author' | 'venue' | 'all', signal: AbortSignal): Promise<Hit[]> {
  if (mode === 'author') return (await api.authorSuggestions(query, 8, signal)).map(authorHit)
  if (mode === 'venue') return (await api.venueSearch(query, signal, 8)).map(venueHit)
  const data = await api.search(query, signal)
  return [
    ...data.authors.map(authorHit),
    ...data.venues.map(venueHit),
    ...(data.papers ?? []).map(p => ({ key: `p${p.publication_id}`, group: 'Papers', label: paperTitle(p.title), detail: [p.venue_name, p.year].filter(Boolean).join(', '), href: `/papers/${p.publication_id}`, type: p.type ?? '' })),
  ]
}
