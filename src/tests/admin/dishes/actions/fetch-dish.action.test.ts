const { mockFetchDishCached } = vi.hoisted(() => ({
  mockFetchDishCached: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchDishCached: mockFetchDishCached,
}));

import { fetchDishAction } from '@/app/admin/dishes/(actions)/fetch-dish.action';
import { dishesMock } from '../mocks/dishes.mock';

const dish = dishesMock[0];

describe('Tests on fetchDishAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDishCached.mockResolvedValue({
      ok: true,
      message: 'Dish fetched successfully',
      dish,
    });
  });

  test('Should fetch a dish by id', async () => {
    const response = await fetchDishAction(dish.id);

    expect(mockFetchDishCached).toHaveBeenCalledWith({ id: dish.id });
    expect(response.ok).toBe(true);
    expect(response.dish).toEqual(dish);
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchDishCached.mockResolvedValue({
      ok: false,
      message: 'Dish with id "missing" was not found',
      dish: null,
    });

    const response = await fetchDishAction('missing');

    expect(response.ok).toBe(false);
    expect(response.dish).toBeNull();
    expect(response.message).toContain('missing');
  });
});
