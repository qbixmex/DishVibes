const {
  mockFetchDishApi,
  mockCacheLife,
  mockCacheTag,
  mockDishCacheTag,
} = vi.hoisted(() => ({
  mockFetchDishApi: vi.fn(),
  mockCacheLife: vi.fn(),
  mockCacheTag: vi.fn(),
  mockDishCacheTag: vi.fn((id: string) => `admin-dish-${id}`),
}));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/dishes/(services)/fetch-dish.api', () => ({
  fetchDishApi: mockFetchDishApi,
}));

vi.mock('@/app/admin/dishes/(services)/cache-tags', () => ({
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: mockDishCacheTag,
}));

import { fetchDishCached } from '@/app/admin/dishes/(services)/fetch-dish-cached';
import { dishesMock } from '../mocks/dishes.mock';

const dish = dishesMock[0];

const apiResult = {
  ok: true,
  message: 'Dish fetched successfully',
  dish,
};

describe('Tests on fetchDishCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDishApi.mockResolvedValue(apiResult);
  });

  test('Should configure both cache tags and return the result on success', async () => {
    const result = await fetchDishCached({ id: dish.id });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockDishCacheTag).toHaveBeenCalledWith(dish.id);
    expect(mockCacheTag).toHaveBeenCalledWith(`admin-dish-${dish.id}`);
    expect(mockFetchDishApi).toHaveBeenCalledWith(dish.id);
    expect(result).toEqual(apiResult);
  });

  test('Should build the per-dish cache tag from the id', async () => {
    await fetchDishCached({ id: 'another_dish' });

    expect(mockDishCacheTag).toHaveBeenCalledWith('another_dish');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-dish-another_dish');
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish with id "missing" was not found',
      dish: null,
    });

    const result = await fetchDishCached({ id: 'missing' });

    expect(result.ok).toBe(false);
    expect(result.dish).toBeNull();
    expect(result.message).toContain('missing');
  });
});
