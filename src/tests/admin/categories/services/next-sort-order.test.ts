const { mockGetNextSortOrder, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockGetNextSortOrder: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  getNextSortOrder: mockGetNextSortOrder,
}));

import { fetchNextSortOrder } from '@/app/admin/categories/(services)/next-sort-order';

describe('Tests on fetchNextSortOrder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetNextSortOrder.mockResolvedValue(4);
  });

  test('Should configure the cache and return the next sort order', async () => {
    const result = await fetchNextSortOrder();

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
    expect(mockGetNextSortOrder).toHaveBeenCalledTimes(1);
    expect(result).toBe(4);
  });

  test('Should return one when there are no categories yet', async () => {
    mockGetNextSortOrder.mockResolvedValue(1);

    expect(await fetchNextSortOrder()).toBe(1);
  });
});
