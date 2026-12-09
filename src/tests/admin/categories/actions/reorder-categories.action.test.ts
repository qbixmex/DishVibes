const { mockReorderCategoriesApi, mockUpdateTag } = vi.hoisted(() => ({
  mockReorderCategoriesApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  reorderCategoriesApi: mockReorderCategoriesApi,
  CATEGORIES_CACHE_TAG: 'admin-categories',
  categoryCacheTag: (id: string) => `admin-category-${id}`,
}));

import { reorderCategoriesAction } from '@/app/admin/categories/(actions)/reorder-categories.action';

describe('Tests on reorderCategoriesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReorderCategoriesApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Categories reordered successfully',
      changedIds: ['cat_c', 'cat_a'],
    });
  });

  test('Should reorder the categories and invalidate only the changed caches', async () => {
    const response = await reorderCategoriesAction(['cat_c', 'cat_a', 'cat_b']);

    expect(mockReorderCategoriesApi).toHaveBeenCalledWith({
      orderedIds: ['cat_c', 'cat_a', 'cat_b'],
      offset: 0,
    });
    expect(response).toEqual({
      ok: true,
      message: 'Categories reordered successfully',
      statusCode: 200,
    });
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-categories');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-category-cat_c');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-category-cat_a');
    expect(mockUpdateTag).toHaveBeenCalledTimes(3);
  });

  test('Should forward a page offset', async () => {
    await reorderCategoriesAction(['cat_c', 'cat_a'], 12);

    expect(mockReorderCategoriesApi).toHaveBeenCalledWith({
      orderedIds: ['cat_c', 'cat_a'],
      offset: 12,
    });
  });

  test('Should reject an empty list without calling the service', async () => {
    const response = await reorderCategoriesAction([]);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('At least one category is required');
    expect(mockReorderCategoriesApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject duplicated category ids without calling the service', async () => {
    const response = await reorderCategoriesAction(['cat_a', 'cat_a']);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category ids must be unique');
    expect(mockReorderCategoriesApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a negative offset without calling the service', async () => {
    const response = await reorderCategoriesAction(['cat_a'], -1);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Offset must be 0 or greater');
    expect(mockReorderCategoriesApi).not.toHaveBeenCalled();
  });

  test('Should return a stale-list error without invalidating the cache', async () => {
    mockReorderCategoriesApi.mockResolvedValue({
      ok: false,
      statusCode: 400,
      message: 'The category list is out of date. Refresh and try again.',
      changedIds: [],
    });

    const response = await reorderCategoriesAction(['cat_a']);

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'The category list is out of date. Refresh and try again.',
    );
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
