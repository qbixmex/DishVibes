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

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  getNextSortOrder: mockGetNextSortOrder,
}));

import { fetchNextSortOrder } from '@/app/admin/dishes/(services)/next-sort-order';

const categoryId = 'cat_test_0001';

describe('Tests on fetchNextSortOrder for dishes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetNextSortOrder.mockResolvedValue(4);
  });

  test('Should configure the cache and return the next category sort order', async () => {
    const result = await fetchNextSortOrder(categoryId);

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockGetNextSortOrder).toHaveBeenCalledWith(categoryId);
    expect(result).toBe(4);
  });

  test('Should return one when the category has no dishes yet', async () => {
    mockGetNextSortOrder.mockResolvedValue(1);

    expect(await fetchNextSortOrder(categoryId)).toBe(1);
  });
});
