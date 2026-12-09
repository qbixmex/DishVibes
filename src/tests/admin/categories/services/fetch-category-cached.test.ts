const { mockFetchCategoryApi, mockCacheLife, mockCacheTag, mockCategoryCacheTag } =
  vi.hoisted(() => ({
    mockFetchCategoryApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
    mockCategoryCacheTag: vi.fn((id: string) => `admin-category-${id}`),
  }));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/categories/(services)/fetch-category.api', () => ({
  fetchCategoryApi: mockFetchCategoryApi,
}));

vi.mock('@/app/admin/categories/(services)/cache-tags', () => ({
  CATEGORIES_CACHE_TAG: 'admin-categories',
  categoryCacheTag: mockCategoryCacheTag,
}));

import { fetchCategoryCached } from '@/app/admin/categories/(services)/fetch-category-cached';
import { categoriesMock } from '../mocks/categories.mock';

const category = categoriesMock[0];

const apiResult = {
  ok: true,
  message: 'Category fetched successfully',
  category,
};

describe('Tests on fetchCategoryCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoryApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchCategoryCached({ id: category.id });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
    expect(mockCategoryCacheTag).toHaveBeenCalledWith(category.id);
    expect(mockCacheTag).toHaveBeenCalledWith(`admin-category-${category.id}`);
    expect(mockFetchCategoryApi).toHaveBeenCalledWith(category.id);
    expect(result).toEqual(apiResult);
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchCategoryApi.mockResolvedValue({
      ok: false,
      message: 'Category with id "missing" was not found',
      category: null,
    });

    const result = await fetchCategoryCached({ id: 'missing' });

    expect(result.ok).toBe(false);
    expect(result.category).toBeNull();
    expect(result.message).toContain('missing');
  });
});
