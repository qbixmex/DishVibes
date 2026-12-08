const { mockFetchDishesCached } = vi.hoisted(() => ({
  mockFetchDishesCached: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchDishesCached: mockFetchDishesCached,
}));

import { fetchDishesAction } from '@/app/admin/dishes/(actions)/fetch-dishes.action';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

const response = {
  ok: true,
  message: 'Dishes fetched successfully',
  dishes: dishesWithCategoryMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
};

describe('Tests on fetchDishesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDishesCached.mockResolvedValue(response);
  });

  test('Should forward every option to the cached service', async () => {
    const result = await fetchDishesAction({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });

    expect(mockFetchDishesCached).toHaveBeenCalledWith({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });
    expect(result).toEqual(response);
  });

  test('Should work without options', async () => {
    const result = await fetchDishesAction();

    expect(mockFetchDishesCached).toHaveBeenCalledWith({
      searchTerm: undefined,
      categoryId: undefined,
      featured: undefined,
      page: undefined,
      take: undefined,
    });
    expect(result).toEqual(response);
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchDishesCached.mockResolvedValue({
      ok: false,
      message: 'Dishes could not be fetched',
      dishes: null,
      pagination: null,
    });

    const result = await fetchDishesAction();

    expect(result.ok).toBe(false);
    expect(result.dishes).toBeNull();
    expect(result.pagination).toBeNull();
  });
});
