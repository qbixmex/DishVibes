const { mockUpdateCategoryApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateCategoryApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  updateCategoryApi: mockUpdateCategoryApi,
  CATEGORIES_CACHE_TAG: 'admin-categories',
  categoryCacheTag: (id: string) => `admin-category-${id}`,
}));

import { updateCategoryAction } from '@/app/admin/categories/(actions)/update-category.action';
import {
  categoriesMock,
  createCategoryFormData,
} from '../mocks/categories.mock';

const categoryId = 'cat_test_0002';

const updatedCategory = {
  ...categoriesMock[1],
  id: categoryId,
  name: 'Pizza Updated',
  slug: 'pizza-updated',
};

describe('Tests on updateCategoryAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateCategoryApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Category updated successfully',
      category: updatedCategory,
    });
  });

  test('Should update a category and invalidate both cache tags', async () => {
    const response = await updateCategoryAction(
      createCategoryFormData({
        name: 'Pizza Updated',
        slug: 'pizza-updated',
        aliases: JSON.stringify(['pie']),
        icon: 'Pizza',
        sortOrder: '3',
      }),
      categoryId,
    );

    expect(mockUpdateCategoryApi).toHaveBeenCalledWith(categoryId, {
      name: 'Pizza Updated',
      slug: 'pizza-updated',
      aliases: ['pie'],
      icon: 'Pizza',
      sortOrder: 3,
    });
    expect(response.ok).toBe(true);
    expect(response.category).toEqual(updatedCategory);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-categories');
    expect(mockUpdateTag).toHaveBeenCalledWith(`admin-category-${categoryId}`);
  });

  test('Should accept a comma separated aliases value', async () => {
    await updateCategoryAction(
      createCategoryFormData({ aliases: 'Pie, Slice' }),
      categoryId,
    );

    expect(mockUpdateCategoryApi).toHaveBeenCalledWith(
      categoryId,
      expect.objectContaining({ aliases: ['pie', 'slice'] }),
    );
  });

  test('Should reject an invalid slug', async () => {
    const response = await updateCategoryAction(
      createCategoryFormData({ slug: 'Invalid Slug!' }),
      categoryId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'Slug must contain only lowercase letters, numbers and hyphens',
    );
    expect(mockUpdateCategoryApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an invalid icon', async () => {
    const response = await updateCategoryAction(
      createCategoryFormData({ icon: 'NotAnIcon' }),
      categoryId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Icon must be a valid category icon');
    expect(mockUpdateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should reject duplicated aliases', async () => {
    const response = await updateCategoryAction(
      createCategoryFormData({ aliases: JSON.stringify(['pie', 'PIE']) }),
      categoryId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Aliases must be unique');
    expect(mockUpdateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should reject an invalid sort order', async () => {
    const response = await updateCategoryAction(
      createCategoryFormData({ sortOrder: 'not-a-number' }),
      categoryId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Order must be a valid number');
    expect(mockUpdateCategoryApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockUpdateCategoryApi.mockResolvedValue({
      ok: false,
      message: 'A category with this slug already exists',
      statusCode: 409,
      category: null,
    });

    const response = await updateCategoryAction(
      createCategoryFormData(),
      categoryId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A category with this slug already exists');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should fail when the category does not exist', async () => {
    mockUpdateCategoryApi.mockResolvedValue({
      ok: false,
      message: 'Category not found',
      statusCode: 404,
      category: null,
    });

    const response = await updateCategoryAction(
      createCategoryFormData(),
      'missing',
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
