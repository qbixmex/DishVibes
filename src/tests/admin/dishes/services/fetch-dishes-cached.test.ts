const { mockFetchDishesApi, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFetchDishesApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/dishes/(services)/fetch-dishes.api', () => ({
  fetchDishesApi: mockFetchDishesApi,
}));

import { fetchDishesCached } from '@/app/admin/dishes/(services)/fetch-dishes-cached';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

const apiResult = {
  ok: true,
  message: 'Dishes fetched successfully',
  dishes: dishesWithCategoryMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
};

describe('Tests on fetchDishesCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDishesApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchDishesCached({ page: 1, take: 10 });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockCacheTag).toHaveBeenCalledTimes(1);
    expect(mockFetchDishesApi).toHaveBeenCalledWith({
      searchTerm: undefined,
      categoryId: undefined,
      featured: undefined,
      page: 1,
      take: 10,
    });
    expect(result).toEqual(apiResult);
  });

  test('Should forward every filter to the service', async () => {
    await fetchDishesCached({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });

    expect(mockFetchDishesApi).toHaveBeenCalledWith({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchDishesApi.mockResolvedValue({
      ok: false,
      message: 'Dishes could not be fetched',
      dishes: null,
      pagination: null,
    });

    const result = await fetchDishesCached({});

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Dishes could not be fetched');
    expect(result.dishes).toBeNull();
    expect(result.pagination).toBeNull();
  });
});
