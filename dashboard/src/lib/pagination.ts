export const pageSizes = [10, 20, 50, 100]

export function readPagination(filters: { limit: string; offset: string }, maxOffset = Number.MAX_SAFE_INTEGER) {
  const limit = Number(filters.limit), offset = Number(filters.offset)
  return {
    limit: /^\d+$/.test(filters.limit) && pageSizes.includes(limit) ? limit : 20,
    offset: /^\d+$/.test(filters.offset) && offset <= maxOffset ? offset : 0,
  }
}
