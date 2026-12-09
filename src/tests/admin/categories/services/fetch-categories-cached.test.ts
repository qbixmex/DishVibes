const { mockFetchCategoriesApi, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFetchCategoriesApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/categories/(services)/fetch-categories.api', () => ({
  fetchCategoriesApi: mockFetchCategoriesApi,
}));

import { fetchCategoriesCached } from '@/app/admin/categories/(services)/fetch-categories-cached';
import { categoriesMock } from '../mocks/categories.mock';

const apiResult = {
  ok: true,
  message: 'Categories fetched successfully',
  categories: categoriesMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
  total: 16,
};

describe('Tests on fetchCategoriesCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoriesApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchCategoriesCached({ page: 1, take: 10 });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
    expect(mockFetchCategoriesApi).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 10,
    });
    expect(result).toEqual(apiResult);
  });

  test('Should forward the search term to the service', async () => {
    await fetchCategoriesCached({ searchTerm: 'burger' });

    expect(mockFetchCategoriesApi).toHaveBeenCalledWith({
      searchTerm: 'burger',
      page: undefined,
      take: undefined,
    });
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchCategoriesApi.mockResolvedValue({
      ok: false,
      message: 'Categories could not be fetched',
      categories: null,
      pagination: null,
      total: null,
    });

    const result = await fetchCategoriesCached({});

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Categories could not be fetched');
    expect(result.categories).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
