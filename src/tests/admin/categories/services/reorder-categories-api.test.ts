const { mockReorderCategories } = vi.hoisted(() => ({
  mockReorderCategories: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  reorderCategories: mockReorderCategories,
}));

import { reorderCategoriesApi } from '@/app/admin/categories/(services)/reorder-categories.api';

const payload = {
  orderedIds: ['cat_c', 'cat_a', 'cat_b'],
  offset: 0,
};

describe('Tests on reorderCategoriesApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReorderCategories.mockResolvedValue({
      ok: true,
      changedIds: ['cat_c', 'cat_a', 'cat_b'],
    });
  });

  test('Should reorder the categories', async () => {
    const result = await reorderCategoriesApi(payload);

    expect(mockReorderCategories).toHaveBeenCalledWith(payload);
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Categories reordered successfully');
    expect(result.changedIds).toEqual(['cat_c', 'cat_a', 'cat_b']);
  });

  test('Should return 400 when the list is stale', async () => {
    mockReorderCategories.mockResolvedValue({
      ok: false,
      reason: 'mismatch',
      changedIds: [],
    });

    const result = await reorderCategoriesApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(
      'The category list is out of date. Refresh and try again.',
    );
    expect(result.changedIds).toEqual([]);
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockReorderCategories.mockRejectedValue(new Error('connection lost'));

    const result = await reorderCategoriesApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Categories could not be reordered');
    expect(result.changedIds).toEqual([]);
  });
});
