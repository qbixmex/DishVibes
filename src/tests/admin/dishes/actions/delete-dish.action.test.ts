const { mockDeleteDishApi, mockUpdateTag } = vi.hoisted(() => ({
  mockDeleteDishApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  deleteDishApi: mockDeleteDishApi,
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: (id: string) => `admin-dish-${id}`,
}));

import { deleteDishAction } from '@/app/admin/dishes/(actions)/delete-dish.action';

describe('Tests on deleteDishAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteDishApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Dish deleted successfully',
    });
  });

  test('Should delete a dish and invalidate both cache tags', async () => {
    const response = await deleteDishAction('dish_test_0001');

    expect(mockDeleteDishApi).toHaveBeenCalledWith('dish_test_0001');
    expect(response.ok).toBe(true);
    expect(response.message).toBe('Dish deleted successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dish-dish_test_0001');
    expect(mockUpdateTag).toHaveBeenCalledTimes(2);
  });

  test('Should not invalidate the cache when the dish does not exist', async () => {
    mockDeleteDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish not found',
      statusCode: 404,
    });

    const response = await deleteDishAction('missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Dish not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should not invalidate the cache when the service fails', async () => {
    mockDeleteDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish could not be deleted',
      statusCode: 500,
    });

    const response = await deleteDishAction('dish_test_0001');

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(500);
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
