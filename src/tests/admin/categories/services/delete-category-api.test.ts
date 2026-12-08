const { mockRemoveCategory } = vi.hoisted(() => ({
  mockRemoveCategory: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  removeCategory: mockRemoveCategory,
}));

import { deleteCategoryApi } from '@/app/admin/categories/(services)/delete-category.api';

describe('Tests on deleteCategoryApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveCategory.mockResolvedValue(true);
  });

  test('Should delete a category', async () => {
    const result = await deleteCategoryApi('cat_0001');

    expect(mockRemoveCategory).toHaveBeenCalledWith('cat_0001');
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Category deleted successfully');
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
