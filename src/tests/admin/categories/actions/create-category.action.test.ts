const { mockCreateCategoryApi, mockUpdateTag } = vi.hoisted(() => ({
  mockCreateCategoryApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  createCategoryApi: mockCreateCategoryApi,
  CATEGORIES_CACHE_TAG: 'admin-categories',
}));

import { createCategoryAction } from '@/app/admin/categories/(actions)/create-category.action';
import {
  categoriesMock,
  createCategoryFormData,
} from '../mocks/categories.mock';

const createdCategory = categoriesMock[0];

describe('Tests on createCategoryAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateCategoryApi.mockResolvedValue({
      ok: true,
      statusCode: 201,
      message: 'Category created successfully',
      category: createdCategory,
    });
  });

  test('Should create a category and invalidate the categories cache', async () => {
    const response = await createCategoryAction(createCategoryFormData());

    expect(mockCreateCategoryApi).toHaveBeenCalledWith({
      name: 'Burgers',
      slug: 'burgers',
      aliases: ['burger', 'patty'],
      icon: 'Hamburger',
      sortOrder: 1,
    });
    expect(response.ok).toBe(true);
    expect(response.statusCode).toBe(201);
    expect(response.category).toEqual(createdCategory);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-categories');
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
  });

  test('Should accept a comma separated aliases value', async () => {
    await createCategoryAction(
      createCategoryFormData({ aliases: 'Spicy, Hot' }),
    );

    expect(mockCreateCategoryApi).toHaveBeenCalledWith(
      expect.objectContaining({ aliases: ['spicy', 'hot'] }),
    );
  });

  test('Should reject an invalid slug', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({ slug: 'Invalid Slug!' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'Slug must contain only lowercase letters, numbers and hyphens',
    );
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an invalid icon', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({ icon: 'NotAnIcon' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Icon must be a valid category icon');
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should reject duplicated aliases', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({
        aliases: JSON.stringify(['spicy', 'Spicy']),
      }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Aliases must be unique');
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should reject an invalid sort order', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({ sortOrder: 'not-a-number' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Order must be a valid number');
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a negative sort order', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({ sortOrder: '-1' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Order must be 1 or greater');
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should reject a zero sort order', async () => {
    const response = await createCategoryAction(
      createCategoryFormData({ sortOrder: '0' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Order must be 1 or greater');
    expect(mockCreateCategoryApi).not.toHaveBeenCalled();
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockCreateCategoryApi.mockResolvedValue({
      ok: false,
      message: 'A category with this name already exists',
      statusCode: 409,
      category: null,
    });

    const response = await createCategoryAction(
      createCategoryFormData({ name: 'Pizza' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A category with this name already exists');
    expect(response.category).toBeNull();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
