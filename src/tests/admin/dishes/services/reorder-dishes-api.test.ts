const { mockReorderDishes } = vi.hoisted(() => ({
  mockReorderDishes: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  reorderDishes: mockReorderDishes,
}));

import { reorderDishesApi } from '@/app/admin/dishes/(services)/reorder-dishes.api';

const payload = {
  categoryId: 'cat_test_0001',
  orderedIds: ['dish_c', 'dish_a', 'dish_b'],
};

describe('Tests on reorderDishesApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReorderDishes.mockResolvedValue({ ok: true });
  });

  test('Should reorder the dishes of a category', async () => {
    const result = await reorderDishesApi(payload);

    expect(mockReorderDishes).toHaveBeenCalledWith(
      payload.categoryId,
      payload.orderedIds,
    );
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Dishes reordered successfully');
  });

  test('Should return 404 when the category does not exist', async () => {
    mockReorderDishes.mockResolvedValue({
      ok: false,
      reason: 'category-not-found',
    });

    const result = await reorderDishesApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Category not found');
  });

  test('Should return 400 when the list is stale', async () => {
    mockReorderDishes.mockResolvedValue({ ok: false, reason: 'mismatch' });

    const result = await reorderDishesApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(
      'The dish list is out of date. Refresh and try again.',
    );
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockReorderDishes.mockRejectedValue(new Error('connection lost'));

    const result = await reorderDishesApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Dishes could not be reordered');
  });
});
