const { mockRemoveCategory, mockCountCategoryDishes } = vi.hoisted(() => ({
  mockRemoveCategory: vi.fn(),
  mockCountCategoryDishes: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  removeCategory: mockRemoveCategory,
  countCategoryDishes: mockCountCategoryDishes,
}));

import { deleteCategoryApi } from '@/app/admin/categories/(services)/delete-category.api';

describe('Tests on deleteCategoryApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveCategory.mockResolvedValue(true);
    mockCountCategoryDishes.mockResolvedValue(0);
  });

  test('Should delete a category', async () => {
    const result = await deleteCategoryApi('cat_0001');

    expect(mockCountCategoryDishes).toHaveBeenCalledWith('cat_0001');
    expect(mockRemoveCategory).toHaveBeenCalledWith('cat_0001');
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Category deleted successfully');
  });

  test('Should not delete a category that still has dishes', async () => {
    mockCountCategoryDishes.mockResolvedValue(3);

    const result = await deleteCategoryApi('cat_0001');

    expect(mockRemoveCategory).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('This category still has 3 dishes assigned');
  });

  test('Should use the singular message for a single dish', async () => {
    mockCountCategoryDishes.mockResolvedValue(1);

    const result = await deleteCategoryApi('cat_0001');

    expect(mockRemoveCategory).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('This category still has 1 dish assigned');
  });

  test('Should return 404 when the category does not exist', async () => {
    mockRemoveCategory.mockResolvedValue(false);

    const result = await deleteCategoryApi('missing');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Category not found');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockRemoveCategory.mockRejectedValue(new Error('connection lost'));

    const result = await deleteCategoryApi('cat_0001');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Category could not be deleted');
  });
});
