import { parsePagination, createPaginationResult } from '../utils/pagination';

describe('parsePagination', () => {
  it('returns defaults for empty query', () => {
    const result = parsePagination({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.sort).toBe('createdAt');
    expect(result.order).toBe('desc');
  });

  it('parses valid page and limit', () => {
    const result = parsePagination({ page: '3', limit: '10' });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(10);
  });

  it('enforces minimum page of 1', () => {
    const result = parsePagination({ page: '-5' });
    expect(result.page).toBe(1);
  });

  it('defaults limit to 20 when 0 is provided', () => {
    const result = parsePagination({ limit: '0' });
    expect(result.limit).toBe(20);
  });

  it('enforces maximum limit of 100', () => {
    const result = parsePagination({ limit: '500' });
    expect(result.limit).toBe(100);
  });

  it('parses sort and order', () => {
    const result = parsePagination({ sort: 'title', order: 'asc' });
    expect(result.sort).toBe('title');
    expect(result.order).toBe('asc');
  });

  it('defaults order to desc for invalid values', () => {
    const result = parsePagination({ order: 'invalid' });
    expect(result.order).toBe('desc');
  });

  it('handles non-numeric page gracefully', () => {
    const result = parsePagination({ page: 'abc' });
    expect(result.page).toBe(1);
  });
});

describe('createPaginationResult', () => {
  it('creates correct pagination metadata', () => {
    const data = [{ id: 1 }, { id: 2 }];
    const result = createPaginationResult(data, 50, { page: 1, limit: 10, sort: 'createdAt', order: 'desc' });
    expect(result.data).toEqual(data);
    expect(result.pagination.total).toBe(50);
    expect(result.pagination.totalPages).toBe(5);
    expect(result.pagination.hasNext).toBe(true);
    expect(result.pagination.hasPrev).toBe(false);
  });

  it('correctly calculates last page', () => {
    const result = createPaginationResult([], 50, { page: 5, limit: 10, sort: 'createdAt', order: 'desc' });
    expect(result.pagination.hasNext).toBe(false);
    expect(result.pagination.hasPrev).toBe(true);
  });

  it('handles single page of results', () => {
    const result = createPaginationResult([1, 2, 3], 3, { page: 1, limit: 10, sort: 'createdAt', order: 'desc' });
    expect(result.pagination.totalPages).toBe(1);
    expect(result.pagination.hasNext).toBe(false);
    expect(result.pagination.hasPrev).toBe(false);
  });

  it('handles empty data', () => {
    const result = createPaginationResult([], 0, { page: 1, limit: 10, sort: 'createdAt', order: 'desc' });
    expect(result.data).toEqual([]);
    expect(result.pagination.total).toBe(0);
    expect(result.pagination.totalPages).toBe(0);
  });
});
