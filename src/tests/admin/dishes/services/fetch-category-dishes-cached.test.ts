const { mockFetchCategoryDishesApi, mockCacheLife, mockCacheTag } =
  vi.hoisted(() => ({
    mockFetchCategoryDishesApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock(
  '@/app/admin/dishes/(services)/fetch-category-dishes.api',
  () => ({
    fetchCategoryDishesApi: mockFetchCategoryDishesApi,
  }),
);

import { fetchCategoryDishesCached } from '@/app/admin/dishes/(services)/fetch-category-dishes-cached';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

const response = {
  ok: true,
  message: 'Category dishes fetched successfully',
  dishes: dishesWithCategoryMock,
};

describe('Tests on fetchCategoryDishesCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoryDishesApi.mockResolvedValue(response);
  });

  test('Should cache the category dishes and delegate to the API', async () => {
    const result = await fetchCategoryDishesCached('cat_test_0001');

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockFetchCategoryDishesApi).toHaveBeenCalledWith('cat_test_0001');
    expect(result).toEqual(response);
  });
});
