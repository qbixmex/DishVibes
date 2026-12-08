const { mockFetchCategoryDishesCached } = vi.hoisted(() => ({
  mockFetchCategoryDishesCached: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchCategoryDishesCached: mockFetchCategoryDishesCached,
}));

import { fetchCategoryDishesAction } from '@/app/admin/dishes/(actions)/fetch-category-dishes.action';

describe('Tests on fetchCategoryDishesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should delegate to the cached category dishes fetcher', async () => {
    const response = {
      ok: true,
      message: 'Category dishes fetched successfully',
      dishes: [],
    };
    mockFetchCategoryDishesCached.mockResolvedValue(response);

    const result = await fetchCategoryDishesAction('cat_test_0001');

    expect(mockFetchCategoryDishesCached).toHaveBeenCalledWith('cat_test_0001');
    expect(result).toEqual(response);
  });
});
