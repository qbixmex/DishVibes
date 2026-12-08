const { mockDeleteCategoryApi, mockUpdateTag } = vi.hoisted(() => ({
  mockDeleteCategoryApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  deleteCategoryApi: mockDeleteCategoryApi,
  CATEGORIES_CACHE_TAG: 'admin-categories',
  categoryCacheTag: (id: string) => `admin-category-${id}`,
}));

import { deleteCategoryAction } from '@/app/admin/categories/(actions)/delete-category.action';

describe('Tests on deleteCategoryAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteCategoryApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Category deleted successfully',
    });
  });

  test('Should delete a category and invalidate both cache tags', async () => {
    const response = await deleteCategoryAction('cat_test_0001');

    expect(mockDeleteCategoryApi).toHaveBeenCalledWith('cat_test_0001');
    expect(response.ok).toBe(true);
    expect(response.message).toBe('Category deleted successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-categories');
    expect(mockUpdateTag).toHaveBeenCalledWith(
      'admin-category-cat_test_0001',
    );
  });

  test('Should not invalidate the cache when the category does not exist', async () => {
    mockDeleteCategoryApi.mockResolvedValue({
      ok: false,
      message: 'Category not found',
      statusCode: 404,
    });

    const response = await deleteCategoryAction('missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
