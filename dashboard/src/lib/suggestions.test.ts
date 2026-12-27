import { afterEach, expect, test, vi } from 'vitest'
import { api } from '../api'
import { suggestions } from './suggestions'

const venue = { venue_id: 7, name: 'VLDB', papers: 2 }
const author = { author_id: 5, name: 'Alice', papers: 1 }
const signal = new AbortController().signal

afterEach(() => vi.unstubAllGlobals())

test('venue suggestions request only venues and keep the selected record', async () => {
  const request = vi.fn().mockResolvedValue(Response.json([venue]))
  vi.stubGlobal('fetch', request)
  const hits = await suggestions('VL DB', 'venue', signal)
  expect(request).toHaveBeenCalledWith(expect.stringContaining('/api/venues/search?q=VL%20DB&limit=8'), { signal })
  expect(hits).toMatchObject([{ venue, label: 'VLDB', detail: '2 papers' }])
})

test('the Venues page still requests up to 50 results', async () => {
  const request = vi.fn().mockResolvedValue(Response.json([]))
  vi.stubGlobal('fetch', request)
  await api.venueSearch('VL DB', signal)
  expect(request).toHaveBeenCalledWith(expect.stringContaining('/api/venues/search?q=VL%20DB&limit=50'), { signal })
})

test('researcher suggestions keep the author and global search keeps links', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json([author]))
    .mockResolvedValueOnce(Response.json({ authors: [author], venues: [venue], papers: [{ publication_id: 6, title: 'Data.' }] }))
  vi.stubGlobal('fetch', request)
  expect(await suggestions('Ali', 'author', signal)).toMatchObject([{ author, detail: '1 paper' }])
  const hits = await suggestions('Data', 'all', signal)
  expect(hits.map(hit => hit.href)).toEqual(['/authors/5', '/venues/7', '/papers/6'])
})
