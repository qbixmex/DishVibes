const { mockReorderDishesApi, mockUpdateTag } = vi.hoisted(() => ({
  mockReorderDishesApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  reorderDishesApi: mockReorderDishesApi,
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: (id: string) => `admin-dish-${id}`,
}));

import { reorderDishesAction } from '@/app/admin/dishes/(actions)/reorder-dishes.action';

describe('Tests on reorderDishesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReorderDishesApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Dishes reordered successfully',
    });
  });

  test('Should reorder the dishes and invalidate the dish caches', async () => {
    const response = await reorderDishesAction('cat_test_0001', [
      'dish_c',
      'dish_a',
    ]);

    expect(mockReorderDishesApi).toHaveBeenCalledWith({
      categoryId: 'cat_test_0001',
      orderedIds: ['dish_c', 'dish_a'],
    });
    expect(response.ok).toBe(true);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dish-dish_c');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dish-dish_a');
    expect(mockUpdateTag).toHaveBeenCalledTimes(3);
  });

  test('Should reject an empty category without calling the service', async () => {
    const response = await reorderDishesAction('', ['dish_a']);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category is required');
    expect(mockReorderDishesApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an empty list without calling the service', async () => {
    const response = await reorderDishesAction('cat_test_0001', []);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('At least one dish is required');
    expect(mockReorderDishesApi).not.toHaveBeenCalled();
  });

  test('Should reject duplicated dish ids without calling the service', async () => {
    const response = await reorderDishesAction('cat_test_0001', [
      'dish_a',
      'dish_a',
    ]);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Dish ids must be unique');
    expect(mockReorderDishesApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return a stale-list error without invalidating the cache', async () => {
    mockReorderDishesApi.mockResolvedValue({
      ok: false,
      statusCode: 400,
      message: 'The dish list is out of date. Refresh and try again.',
    });

    const response = await reorderDishesAction('cat_test_0001', ['dish_a']);

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'The dish list is out of date. Refresh and try again.',
    );
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
