const { mockUpdateDishApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateDishApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  updateDishApi: mockUpdateDishApi,
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: (id: string) => `admin-dish-${id}`,
}));

import {
  updateDishActiveStateAction,
  updateDishFeaturedStateAction,
} from '@/app/admin/dishes/(actions)/update-dish-state.action';

const dishId = 'dish_test_0001';

describe('Tests on the dish state actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateDishApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Dish updated successfully',
      dish: null,
    });
  });

  test('Should toggle the featured state of a dish', async () => {
    const response = await updateDishFeaturedStateAction(dishId, true);

    expect(mockUpdateDishApi).toHaveBeenCalledWith(dishId, { featured: true });
    expect(response.ok).toBe(true);
    expect(response.message).toBe('Dish updated successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledWith(`admin-dish-${dishId}`);
  });

  test('Should toggle the active state of a dish', async () => {
    const response = await updateDishActiveStateAction(dishId, false);

    expect(mockUpdateDishApi).toHaveBeenCalledWith(dishId, { isActive: false });
    expect(response.ok).toBe(true);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledWith(`admin-dish-${dishId}`);
  });

  test('Should not invalidate the cache when the dish does not exist', async () => {
    mockUpdateDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish not found',
      statusCode: 404,
      dish: null,
    });

    const response = await updateDishActiveStateAction('missing', true);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Dish not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should not invalidate the cache when the update fails validation', async () => {
    mockUpdateDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish could not be updated',
      statusCode: 500,
      dish: null,
    });

    const response = await updateDishFeaturedStateAction(dishId, false);

    expect(response.ok).toBe(false);
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
