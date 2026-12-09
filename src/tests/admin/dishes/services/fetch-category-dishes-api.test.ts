const { mockFindDishesByCategory } = vi.hoisted(() => ({
  mockFindDishesByCategory: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  findDishesByCategory: mockFindDishesByCategory,
}));

import { fetchCategoryDishesApi } from '@/app/admin/dishes/(services)/fetch-category-dishes.api';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

describe('Tests on fetchCategoryDishesApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindDishesByCategory.mockResolvedValue(dishesWithCategoryMock);
  });

  test('Should return every dish of the category', async () => {
    const result = await fetchCategoryDishesApi('cat_test_0001');

    expect(mockFindDishesByCategory).toHaveBeenCalledWith('cat_test_0001');
    expect(result.ok).toBe(true);
    expect(result.dishes).toEqual(dishesWithCategoryMock);
  });

  test('Should reject an empty category id', async () => {
    const result = await fetchCategoryDishesApi('');

    expect(mockFindDishesByCategory).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(result.message).toBe('Category is required');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockFindDishesByCategory.mockRejectedValue(new Error('connection lost'));

    const result = await fetchCategoryDishesApi('cat_test_0001');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Category dishes could not be fetched');
  });
});
