const { mockFindDishById } = vi.hoisted(() => ({
  mockFindDishById: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  findDishById: mockFindDishById,
}));

import { fetchDishApi } from '@/app/admin/dishes/(services)/fetch-dish.api';
import { dishesMock } from '../mocks/dishes.mock';

const dish = dishesMock[0];

describe('Tests on fetchDishApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindDishById.mockResolvedValue(dish);
  });

  test('Should return the dish when it exists', async () => {
    const result = await fetchDishApi(dish.id);

    expect(mockFindDishById).toHaveBeenCalledWith(dish.id);
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Dish fetched successfully');
    expect(result.dish).toEqual(dish);
  });

  test('Should return an error when the dish does not exist', async () => {
    mockFindDishById.mockResolvedValue(null);

    const result = await fetchDishApi('missing');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Dish with id "missing" was not found');
    expect(result.dish).toBeNull();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindDishById.mockRejectedValue(new Error('connection lost'));

    const result = await fetchDishApi(dish.id);

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Dish could not be fetched');
    expect(result.dish).toBeNull();
  });
});
