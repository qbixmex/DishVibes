const {
  mockFindCategoryById,
  mockNameExists,
  mockSlugExists,
  mockAliasesInUse,
  mockUpdateCategoryRecord,
} = vi.hoisted(() => ({
  mockFindCategoryById: vi.fn(),
  mockNameExists: vi.fn(),
  mockSlugExists: vi.fn(),
  mockAliasesInUse: vi.fn(),
  mockUpdateCategoryRecord: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  findCategoryById: mockFindCategoryById,
  nameExists: mockNameExists,
  slugExists: mockSlugExists,
  aliasesInUse: mockAliasesInUse,
  updateCategoryRecord: mockUpdateCategoryRecord,
}));

import { updateCategoryApi } from '@/app/admin/categories/(services)/update-category.api';
import { categoriesMock } from '../mocks/categories.mock';

const categoryId = 'cat_test_0002';

const payload = {
  name: 'Pizza Updated',
  slug: 'pizza-updated',
  aliases: ['pie'],
  icon: 'Pizza',
  sortOrder: 2,
};

const updatedCategory = {
  ...categoriesMock[1],
  id: categoryId,
  name: payload.name,
  slug: payload.slug,
  aliases: payload.aliases,
  sortOrder: payload.sortOrder,
};

describe('Tests on updateCategoryApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindCategoryById.mockResolvedValue(categoriesMock[1]);
    mockNameExists.mockResolvedValue(false);
    mockSlugExists.mockResolvedValue(false);
    mockAliasesInUse.mockResolvedValue([]);
    mockUpdateCategoryRecord.mockResolvedValue(updatedCategory);
  });

  test('Should update a category', async () => {
    const result = await updateCategoryApi(categoryId, payload);

    expect(mockFindCategoryById).toHaveBeenCalledWith(categoryId);
    expect(mockNameExists).toHaveBeenCalledWith(payload.name, categoryId);
    expect(mockSlugExists).toHaveBeenCalledWith(payload.slug, categoryId);
    expect(mockAliasesInUse).toHaveBeenCalledWith(payload.aliases, categoryId);
    expect(mockUpdateCategoryRecord).toHaveBeenCalledWith(categoryId, payload);
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Category updated successfully');
    expect(result.category).toEqual(updatedCategory);
  });

  test('Should skip the alias check when the list is empty', async () => {
    await updateCategoryApi(categoryId, { ...payload, aliases: [] });

    expect(mockAliasesInUse).not.toHaveBeenCalled();
    expect(mockUpdateCategoryRecord).toHaveBeenCalledWith(categoryId, {
      ...payload,
      aliases: [],
    });
  });

  test('Should return 404 when the category does not exist', async () => {
    mockFindCategoryById.mockResolvedValue(null);

    const result = await updateCategoryApi('missing', payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Category not found');
    expect(mockUpdateCategoryRecord).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate name before updating', async () => {
    mockNameExists.mockResolvedValue(true);

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this name already exists');
    expect(mockUpdateCategoryRecord).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate slug before updating', async () => {
    mockSlugExists.mockResolvedValue(true);

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this slug already exists');
    expect(mockUpdateCategoryRecord).not.toHaveBeenCalled();
  });

  test('Should reject aliases already used by other categories', async () => {
    mockAliasesInUse.mockResolvedValue([
      { id: 'cat_0001', name: 'Burgers', aliases: ['pie'] },
    ]);

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe(
      'Some aliases are already used by other categories: Burgers',
    );
    expect(mockUpdateCategoryRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the repository does not find the category on update', async () => {
    mockUpdateCategoryRecord.mockResolvedValue(null);

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Category not found');
  });

  test('Should map a P2025 error to a 404', async () => {
    mockUpdateCategoryRecord.mockRejectedValue({ code: 'P2025' });

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Category not found');
  });

  test('Should map a slug unique constraint error to a 409', async () => {
    mockUpdateCategoryRecord.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['slug'] },
    });

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this slug already exists');
  });

  test('Should map a name unique constraint error to a 409', async () => {
    mockUpdateCategoryRecord.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['name'] },
    });

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this name already exists');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockUpdateCategoryRecord.mockRejectedValue(new Error('connection lost'));

    const result = await updateCategoryApi(categoryId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Category could not be updated');
    expect(result.category).toBeNull();
  });
});
