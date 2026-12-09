const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $transaction: vi.fn(),
    category: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      aggregate: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  aliasesInUse,
  CATEGORIES_PER_PAGE,
  findCategories,
  findCategoryById,
  getNextSortOrder,
  insertCategory,
  nameExists,
  removeCategory,
  reorderCategories,
  slugExists,
  updateCategoryRecord,
} from '@/app/admin/categories/(services)/categories.repository';
import type { Category } from '@/shared/interfaces/category.interface';

const dbCategory = {
  id: 'cat_0001',
  name: 'Burgers',
  slug: 'burgers',
  aliases: ['burger', 'patty'],
  icon: 'Hamburger',
  sortOrder: 1,
  createdAt: new Date('2025-01-12T09:30:00.000Z'),
  updatedAt: new Date('2025-11-02T14:10:00.000Z'),
} satisfies Category;

const selectedCategory = expect.objectContaining({
  id: true,
  name: true,
  slug: true,
  aliases: true,
  icon: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
});

describe('Tests on the Prisma categories repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockResolvedValue([]);
    mockPrisma.category.update.mockResolvedValue({});
  });

  test('Should return the first page of categories ordered by sort order and name', async () => {
    mockPrisma.category.count.mockResolvedValue(16);
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findCategories();

    expect(mockPrisma.category.count).toHaveBeenCalledWith({ where: {} });
    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      where: {},
      select: selectedCategory,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      skip: 0,
      take: CATEGORIES_PER_PAGE,
    });
    expect(result.categories).toEqual([dbCategory]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(2);
    expect(result.total).toBe(16);
  });

  test('Should return every category without pagination when take is all', async () => {
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findCategories({ take: 'all' });

    expect(mockPrisma.category.count).not.toHaveBeenCalled();
    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      where: {},
      select: selectedCategory,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    expect(result.categories).toEqual([dbCategory]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
    expect(result.total).toBe(1);
  });

  test('Should clamp the requested page to the last page', async () => {
    mockPrisma.category.count.mockResolvedValue(16);
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findCategories({ page: 99 });

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: CATEGORIES_PER_PAGE }),
    );
    expect(result.currentPage).toBe(2);
  });

  test('Should clamp page values below 1 to the first page', async () => {
    mockPrisma.category.count.mockResolvedValue(16);
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findCategories({ page: 0 });

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
    expect(result.currentPage).toBe(1);
  });

  test('Should search by name, slug and aliases case-insensitively', async () => {
    mockPrisma.category.count.mockResolvedValue(1);
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findCategories({ searchTerm: '  BURGER  ' });

    const where = {
      OR: [
        { name: { contains: 'BURGER', mode: 'insensitive' } },
        { slug: { contains: 'burger', mode: 'insensitive' } },
        { aliases: { has: 'burger' } },
      ],
    };

    expect(mockPrisma.category.count).toHaveBeenCalledWith({ where });
    expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where }),
    );
    expect(result.categories).toEqual([dbCategory]);
  });

  test('Should return an empty page when nothing matches', async () => {
    mockPrisma.category.count.mockResolvedValue(0);
    mockPrisma.category.findMany.mockResolvedValue([]);

    const result = await findCategories({ searchTerm: 'does-not-exist' });

    expect(result.categories).toEqual([]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  test('Should find a category by id', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(dbCategory);

    const category = await findCategoryById(dbCategory.id);

    expect(mockPrisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: dbCategory.id },
      select: selectedCategory,
    });
    expect(category).toEqual(dbCategory);
  });

  test('Should return null when the category does not exist', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(null);

    expect(await findCategoryById('missing')).toBeNull();
  });

  test('Should detect duplicate names excluding the current category', async () => {
    mockPrisma.category.findFirst.mockResolvedValue({ id: dbCategory.id });

    expect(await nameExists('  BURGERS  ')).toBe(true);
    expect(await nameExists(dbCategory.name, dbCategory.id)).toBe(true);

    expect(mockPrisma.category.findFirst).toHaveBeenNthCalledWith(1, {
      where: {
        name: { equals: 'BURGERS', mode: 'insensitive' },
      },
      select: { id: true },
    });
    expect(mockPrisma.category.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        name: { equals: 'Burgers', mode: 'insensitive' },
        id: { not: dbCategory.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the name does not exist', async () => {
    mockPrisma.category.findFirst.mockResolvedValue(null);

    expect(await nameExists('Missing')).toBe(false);
  });

  test('Should detect duplicate slugs excluding the current category', async () => {
    mockPrisma.category.findFirst.mockResolvedValue({ id: dbCategory.id });

    expect(await slugExists('  BURGERS  ')).toBe(true);
    expect(await slugExists(dbCategory.slug, dbCategory.id)).toBe(true);

    expect(mockPrisma.category.findFirst).toHaveBeenNthCalledWith(1, {
      where: {
        slug: { equals: 'burgers' },
      },
      select: { id: true },
    });
    expect(mockPrisma.category.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        slug: { equals: 'burgers' },
        id: { not: dbCategory.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the slug does not exist', async () => {
    mockPrisma.category.findFirst.mockResolvedValue(null);

    expect(await slugExists('missing')).toBe(false);
  });

  test('Should detect aliases in use with a hasSome filter', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: dbCategory.id, name: dbCategory.name, aliases: ['burger'] },
    ]);

    const conflicts = await aliasesInUse(
      ['  BURGER  ', 'patty', 'burger'],
      dbCategory.id,
    );

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      where: {
        aliases: { hasSome: ['burger', 'patty'] },
        id: { not: dbCategory.id },
      },
      select: { id: true, name: true, aliases: true },
    });
    expect(conflicts).toEqual([
      { id: dbCategory.id, name: dbCategory.name, aliases: ['burger'] },
    ]);
  });

  test('Should return an empty list when there are no aliases to check', async () => {
    expect(await aliasesInUse(['   ', ''])).toEqual([]);
    expect(mockPrisma.category.findMany).not.toHaveBeenCalled();
  });

  test('Should compute the next sort order from the current maximum', async () => {
    mockPrisma.category.aggregate.mockResolvedValue({
      _max: { sortOrder: null },
    });

    expect(await getNextSortOrder()).toBe(1);

    mockPrisma.category.aggregate.mockResolvedValue({
      _max: { sortOrder: 5 },
    });

    expect(await getNextSortOrder()).toBe(6);
    expect(mockPrisma.category.aggregate).toHaveBeenCalledWith({
      _max: { sortOrder: true },
    });
  });

  test('Should insert a category with normalized values', async () => {
    mockPrisma.category.create.mockResolvedValue(dbCategory);

    const category = await insertCategory({
      name: '  Burgers  ',
      slug: '  BURGERS  ',
      aliases: ['  Burger ', 'burger', '', ' PATTY  '],
      icon: '  Hamburger  ',
      sortOrder: 1,
    });

    expect(mockPrisma.category.create).toHaveBeenCalledWith({
      data: {
        name: 'Burgers',
        slug: 'burgers',
        aliases: ['burger', 'patty'],
        icon: 'Hamburger',
        sortOrder: 1,
      },
      select: selectedCategory,
    });
    expect(category).toEqual(dbCategory);
  });

  test('Should update a category and normalize its values', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbCategory.id });
    mockPrisma.category.update.mockResolvedValue(dbCategory);

    const category = await updateCategoryRecord(dbCategory.id, {
      name: '  Burgers  ',
      slug: '  BURGERS  ',
      aliases: ['  Burger ', 'PATTY', 'patty'],
      icon: '  Hamburger  ',
      sortOrder: 3,
    });

    expect(mockPrisma.category.update).toHaveBeenCalledWith({
      where: { id: dbCategory.id },
      data: {
        name: 'Burgers',
        slug: 'burgers',
        aliases: ['burger', 'patty'],
        icon: 'Hamburger',
        sortOrder: 3,
      },
      select: selectedCategory,
    });
    expect(category).toEqual(dbCategory);
  });

  test('Should only normalize the provided fields when updating', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbCategory.id });
    mockPrisma.category.update.mockResolvedValue(dbCategory);

    await updateCategoryRecord(dbCategory.id, { sortOrder: 2 });

    expect(mockPrisma.category.update).toHaveBeenCalledWith({
      where: { id: dbCategory.id },
      data: { sortOrder: 2 },
      select: selectedCategory,
    });
  });

  test('Should return null when updating a missing category', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const category = await updateCategoryRecord('missing', { name: 'Nobody' });

    expect(category).toBeNull();
    expect(mockPrisma.category.update).not.toHaveBeenCalled();
  });

  test('Should reorder every category contiguously', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_a', sortOrder: 1 },
      { id: 'cat_b', sortOrder: 2 },
      { id: 'cat_c', sortOrder: 3 },
    ]);

    const result = await reorderCategories({
      orderedIds: ['cat_c', 'cat_a', 'cat_b'],
    });

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      select: { id: true, sortOrder: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    expect(mockPrisma.category.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'cat_c' },
      data: { sortOrder: 1 },
    });
    expect(mockPrisma.category.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'cat_a' },
      data: { sortOrder: 2 },
    });
    expect(mockPrisma.category.update).toHaveBeenNthCalledWith(3, {
      where: { id: 'cat_b' },
      data: { sortOrder: 3 },
    });
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: true,
      changedIds: ['cat_c', 'cat_a', 'cat_b'],
    });
  });

  test('Should only reorder the requested page slice', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_a', sortOrder: 1 },
      { id: 'cat_b', sortOrder: 2 },
      { id: 'cat_c', sortOrder: 3 },
      { id: 'cat_d', sortOrder: 4 },
      { id: 'cat_e', sortOrder: 5 },
    ]);

    const result = await reorderCategories({
      orderedIds: ['cat_d', 'cat_c'],
      offset: 2,
    });

    expect(mockPrisma.category.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'cat_d' },
      data: { sortOrder: 3 },
    });
    expect(mockPrisma.category.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'cat_c' },
      data: { sortOrder: 4 },
    });
    expect(mockPrisma.category.update).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      ok: true,
      changedIds: ['cat_d', 'cat_c'],
    });
  });

  test('Should skip the transaction when the order does not change', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_a', sortOrder: 1 },
      { id: 'cat_b', sortOrder: 2 },
    ]);

    const result = await reorderCategories({
      orderedIds: ['cat_a', 'cat_b'],
    });

    expect(mockPrisma.category.update).not.toHaveBeenCalled();
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: true, changedIds: [] });
  });

  test('Should reject a stale page slice', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_a', sortOrder: 1 },
      { id: 'cat_b', sortOrder: 2 },
      { id: 'cat_c', sortOrder: 3 },
    ]);

    const result = await reorderCategories({
      orderedIds: ['cat_a', 'cat_missing'],
    });

    expect(result).toEqual({
      ok: false,
      reason: 'mismatch',
      changedIds: [],
    });
    expect(mockPrisma.category.update).not.toHaveBeenCalled();
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  test('Should reject an offset outside the list', async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_a', sortOrder: 1 },
      { id: 'cat_b', sortOrder: 2 },
    ]);

    const result = await reorderCategories({
      orderedIds: ['cat_a'],
      offset: 5,
    });

    expect(result).toEqual({
      ok: false,
      reason: 'mismatch',
      changedIds: [],
    });
    expect(mockPrisma.category.update).not.toHaveBeenCalled();
  });

  test('Should remove a category', async () => {
    mockPrisma.category.deleteMany.mockResolvedValue({ count: 1 });

    expect(await removeCategory(dbCategory.id)).toBe(true);

    mockPrisma.category.deleteMany.mockResolvedValue({ count: 0 });

    expect(await removeCategory('missing')).toBe(false);
  });
});
