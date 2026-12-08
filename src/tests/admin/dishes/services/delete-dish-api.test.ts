const { mockRemoveDish } = vi.hoisted(() => ({
  mockRemoveDish: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  removeDish: mockRemoveDish,
}));

import { deleteDishApi } from '@/app/admin/dishes/(services)/delete-dish.api';

describe('Tests on deleteDishApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveDish.mockResolvedValue(true);
  });

  test('Should delete a dish', async () => {
    const result = await deleteDishApi('dish_test_0001');

    expect(mockRemoveDish).toHaveBeenCalledWith('dish_test_0001');
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Dish deleted successfully');
  });

  test('Should return 404 when the dish does not exist', async () => {
    mockRemoveDish.mockResolvedValue(false);

    const result = await deleteDishApi('missing');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Dish not found');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockRemoveDish.mockRejectedValue(new Error('connection lost'));

    const result = await deleteDishApi('dish_test_0001');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Dish could not be deleted');
  });
});
