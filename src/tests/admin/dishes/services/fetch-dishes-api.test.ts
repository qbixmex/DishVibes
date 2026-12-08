const { mockFindDishes } = vi.hoisted(() => ({
  mockFindDishes: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  findDishes: mockFindDishes,
  DISHES_PER_PAGE: 8,
}));

import { fetchDishesApi } from '@/app/admin/dishes/(services)/fetch-dishes.api';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

const pageResult = {
  dishes: dishesWithCategoryMock,
  currentPage: 1,
  totalPages: 2,
  total: 2,
};

describe('Tests on fetchDishesApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindDishes.mockResolvedValue(pageResult);
  });

  test('Should return the dishes and pagination on success', async () => {
    const result = await fetchDishesApi({ page: 1 });

    expect(mockFindDishes).toHaveBeenCalledWith({
      searchTerm: undefined,
      categoryId: undefined,
      featured: undefined,
      page: 1,
      take: 8,
    });
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Dishes fetched successfully');
    expect(result.dishes).toEqual(dishesWithCategoryMock);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 2 });
    expect(result.total).toBe(2);
  });

  test('Should forward every filter and take value', async () => {
    await fetchDishesApi({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });

    expect(mockFindDishes).toHaveBeenCalledWith({
      searchTerm: 'burger',
      categoryId: 'cat_test_0001',
      featured: true,
      page: 2,
      take: 4,
    });
  });

  test('Should forward the all take value and omit pagination', async () => {
    const result = await fetchDishesApi({ take: 'all' });

    expect(mockFindDishes).toHaveBeenCalledWith({
      searchTerm: undefined,
      categoryId: undefined,
      featured: undefined,
      page: undefined,
      take: 'all',
    });
    expect(result.ok).toBe(true);
    expect(result.dishes).toEqual(dishesWithCategoryMock);
    expect(result.pagination).toBeNull();
    expect(result.total).toBe(2);
  });

  test('Should reject non positive page values', async () => {
    const result = await fetchDishesApi({ page: 0 });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Page and take must be positive integers');
    expect(result.dishes).toBeNull();
    expect(result.pagination).toBeNull();
    expect(mockFindDishes).not.toHaveBeenCalled();
  });

  test('Should reject decimal and negative values', async () => {
    for (const options of [{ page: 1.5 }, { take: -1 }, { take: 3.7 }]) {
      const result = await fetchDishesApi(options);

      expect(result.ok).toBe(false);
      expect(result.message).toBe('Page and take must be positive integers');
    }

    expect(mockFindDishes).not.toHaveBeenCalled();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindDishes.mockRejectedValue(new Error('connection lost'));

    const result = await fetchDishesApi();

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Dishes could not be fetched');
    expect(result.dishes).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
