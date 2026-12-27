import { expect, test } from 'vitest'
import { readPagination } from './pagination'

test('keeps supported page sizes and valid offsets', () => {
  for (const limit of [10, 20, 50, 100]) {
    expect(readPagination({ limit: String(limit), offset: '30' })).toEqual({ limit, offset: 30 })
  }
})

test('defaults only the invalid part of a link', () => {
  for (const limit of ['0', '25', '100000', '1e2', 'bad', '']) {
    expect(readPagination({ limit, offset: '40' })).toEqual({ limit: 20, offset: 40 })
  }
  for (const offset of ['-5', '2.5', '0x10', 'Infinity', '9007199254740993', 'bad', '']) {
    expect(readPagination({ limit: '50', offset })).toEqual({ limit: 50, offset: 0 })
  }
})

test('the researcher offset cap is inclusive and does not apply to papers', () => {
  const filters = { limit: '10', offset: '99999999' }
  expect(readPagination(filters, 10_000_000).offset).toBe(0)
  expect(readPagination({ ...filters, offset: '10000000' }, 10_000_000).offset).toBe(10_000_000)
  expect(readPagination(filters).offset).toBe(99_999_999)
})
