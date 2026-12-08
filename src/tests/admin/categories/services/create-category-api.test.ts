const {
  mockNameExists,
  mockSlugExists,
  mockAliasesInUse,
  mockInsertCategory,
  mockGetNextSortOrder,
} = vi.hoisted(() => ({
  mockNameExists: vi.fn(),
  mockSlugExists: vi.fn(),
  mockAliasesInUse: vi.fn(),
  mockInsertCategory: vi.fn(),
  mockGetNextSortOrder: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  nameExists: mockNameExists,
  slugExists: mockSlugExists,
  aliasesInUse: mockAliasesInUse,
  insertCategory: mockInsertCategory,
  getNextSortOrder: mockGetNextSortOrder,
}));

import { createCategoryApi } from '@/app/admin/categories/(services)/create-category.api';
import { categoriesMock } from '../mocks/categories.mock';

const category = categoriesMock[1];

const payload = {
  name: 'Pizza',
  slug: 'pizza',
  aliases: ['pie', 'slice'],
  icon: 'Pizza',
  sortOrder: 4,
};

describe('Tests on createCategoryApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNameExists.mockResolvedValue(false);
    mockSlugExists.mockResolvedValue(false);
    mockAliasesInUse.mockResolvedValue([]);
    mockInsertCategory.mockResolvedValue(category);
    mockGetNextSortOrder.mockResolvedValue(1);
  });

  test('Should persist the category with the provided sort order', async () => {
    const result = await createCategoryApi(payload);

    expect(mockNameExists).toHaveBeenCalledWith(payload.name);
    expect(mockSlugExists).toHaveBeenCalledWith(payload.slug);
    expect(mockAliasesInUse).toHaveBeenCalledWith(payload.aliases);
    expect(mockInsertCategory).toHaveBeenCalledWith(payload);
    expect(mockGetNextSortOrder).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(201);
    expect(result.message).toBe('Category created successfully');
    expect(result.category).toEqual(category);
  });

  test('Should compute the next sort order when it is omitted', async () => {
    await createCategoryApi({ ...payload, sortOrder: undefined });

    expect(mockGetNextSortOrder).toHaveBeenCalledTimes(1);
    expect(mockInsertCategory).toHaveBeenCalledWith({
      ...payload,
      sortOrder: 1,
    });
  });

  test('Should reject a duplicate name before inserting', async () => {
    mockNameExists.mockResolvedValue(true);

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this name already exists');
    expect(result.category).toBeNull();
    expect(mockInsertCategory).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate slug before inserting', async () => {
    mockSlugExists.mockResolvedValue(true);

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this slug already exists');
    expect(mockInsertCategory).not.toHaveBeenCalled();
  });

  test('Should reject aliases already used by other categories', async () => {
    mockAliasesInUse.mockResolvedValue([
      { id: 'cat_0001', name: 'Burgers', aliases: ['pie'] },
      { id: 'cat_0003', name: 'Bakery', aliases: ['pie'] },
    ]);

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe(
      'Some aliases are already used by other categories: Burgers, Bakery',
    );
    expect(mockInsertCategory).not.toHaveBeenCalled();
  });

  test('Should map a slug unique constraint error to a 409', async () => {
    mockInsertCategory.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['slug'] },
    });

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this slug already exists');
  });

  test('Should map a name unique constraint error to a 409', async () => {
    mockInsertCategory.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['name'] },
    });

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A category with this name already exists');
  });

  test('Should map an unknown unique constraint error to a generic 409', async () => {
    mockInsertCategory.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['unknown'] },
    });

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe(
      'A category with these values already exists',
    );
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockInsertCategory.mockRejectedValue(new Error('connection lost'));

    const result = await createCategoryApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Category could not be created');
    expect(result.category).toBeNull();
  });
});
