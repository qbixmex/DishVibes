const { mockFindCategoryOptions, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFindCategoryOptions: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  CATEGORIES_CACHE_TAG: 'admin-categories',
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  findCategoryOptions: mockFindCategoryOptions,
}));

import { fetchDishCategoryOptions } from '@/app/admin/dishes/(services)/fetch-category-options';
import { categoryOptionsMock } from '../mocks/dishes.mock';

describe('Tests on fetchDishCategoryOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindCategoryOptions.mockResolvedValue(categoryOptionsMock);
  });

  test('Should cache under the dishes and categories tags and return the options', async () => {
    const result = await fetchDishCategoryOptions();

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
    expect(mockFindCategoryOptions).toHaveBeenCalledTimes(1);
    expect(result).toEqual(categoryOptionsMock);
  });

  test('Should return an empty list when there are no categories', async () => {
    mockFindCategoryOptions.mockResolvedValue([]);

    expect(await fetchDishCategoryOptions()).toEqual([]);
  });
});
