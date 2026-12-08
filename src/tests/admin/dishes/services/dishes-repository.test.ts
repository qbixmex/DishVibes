const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $transaction: vi.fn(),
    dish: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      aggregate: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    category: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  countDishesByCategory,
  DISHES_PER_PAGE,
  findCategoryOptions,
  findDishById,
  findDishes,
  findDishesByCategory,
  getNextSortOrder,
  insertDish,
  nameExists,
  removeDish,
  reorderDishes,
  slugExists,
  sortOrderExists,
  updateDishRecord,
} from '@/app/admin/dishes/(services)/dishes.repository';
import {
  categoryOptionsMock,
  dishesMock,
  dishesWithCategoryMock,
} from '../mocks/dishes.mock';

const dbDish = {
  ...dishesMock[0],
  price: '12.95',
};

const dbDishWithCategory = {
  ...dbDish,
  category: categoryOptionsMock[0],
};

const selectedDish = expect.objectContaining({
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  price: true,
  featured: true,
  isActive: true,
  aliases: true,
  sortOrder: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
});

const selectedDishWithCategory = expect.objectContaining({
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  price: true,
  featured: true,
  isActive: true,
  aliases: true,
  sortOrder: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
});

const whereEmpty = {};

describe('Tests on the Prisma dishes repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should return the first page of dishes ordered by sort order and name', async () => {
    mockPrisma.dish.count.mockResolvedValue(16);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes();

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({ where: whereEmpty });
    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: whereEmpty,
      select: selectedDishWithCategory,
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
      skip: 0,
      take: DISHES_PER_PAGE,
    });
    expect(result.dishes).toEqual([dishesWithCategoryMock[0]]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(2);
    expect(result.total).toBe(16);
  });

  test('Should map the price from Decimal-like values to a number', async () => {
    mockPrisma.dish.count.mockResolvedValue(1);
    mockPrisma.dish.findMany.mockResolvedValue([
      { ...dbDishWithCategory, price: { toString: () => '12.95' } },
    ]);

    const result = await findDishes();

    expect(result.dishes[0].price).toBe(12.95);
    expect(typeof result.dishes[0].price).toBe('number');
  });

  test('Should return empty pages when nothing matches', async () => {
    mockPrisma.dish.count.mockResolvedValue(0);
    mockPrisma.dish.findMany.mockResolvedValue([]);

    const result = await findDishes({ searchTerm: 'does-not-exist' });

    expect(result.dishes).toEqual([]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  test('Should return every dish when take is all', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes({ take: 'all' });

    expect(mockPrisma.dish.count).not.toHaveBeenCalled();
    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: whereEmpty,
      select: selectedDishWithCategory,
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });
    expect(result.dishes).toEqual([dishesWithCategoryMock[0]]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
    expect(result.total).toBe(1);
  });

  test('Should clamp the requested page to the last page', async () => {
    mockPrisma.dish.count.mockResolvedValue(16);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes({ page: 99 });

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 8 }),
    );
    expect(result.currentPage).toBe(2);
  });

  test('Should clamp page values below 1 to the first page', async () => {
    mockPrisma.dish.count.mockResolvedValue(16);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes({ page: 0 });

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
    expect(result.currentPage).toBe(1);
  });

  test('Should search by name, slug and aliases case-insensitively', async () => {
    mockPrisma.dish.count.mockResolvedValue(1);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes({ searchTerm: '  BURGER  ' });

    const where = {
      OR: [
        { name: { contains: 'BURGER', mode: 'insensitive' } },
        { slug: { contains: 'burger', mode: 'insensitive' } },
        { aliases: { has: 'burger' } },
      ],
    };

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({ where });
    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where }),
    );
    expect(result.dishes).toEqual([dishesWithCategoryMock[0]]);
  });

  test('Should filter by category id', async () => {
    mockPrisma.dish.count.mockResolvedValue(1);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    await findDishes({ categoryId: dbDish.categoryId });

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({
      where: { categoryId: dbDish.categoryId },
    });
  });

  test('Should filter featured dishes', async () => {
    mockPrisma.dish.count.mockResolvedValue(1);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    await findDishes({ featured: true });

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({
      where: { featured: true },
    });
  });

  test('Should keep the featured false filter instead of dropping it', async () => {
    mockPrisma.dish.count.mockResolvedValue(1);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    await findDishes({ featured: false });

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({
      where: { featured: false },
    });
  });

  test('Should combine every filter and a custom page size', async () => {
    mockPrisma.dish.count.mockResolvedValue(5);
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const result = await findDishes({
      searchTerm: 'burger',
      categoryId: dbDish.categoryId,
      featured: true,
      page: 2,
      take: 2,
    });

    const where = {
      categoryId: dbDish.categoryId,
      featured: true,
      OR: [
        { name: { contains: 'burger', mode: 'insensitive' } },
        { slug: { contains: 'burger', mode: 'insensitive' } },
        { aliases: { has: 'burger' } },
      ],
    };

    expect(mockPrisma.dish.count).toHaveBeenCalledWith({ where });
    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where,
      select: selectedDishWithCategory,
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
      skip: 2,
      take: 2,
    });
    expect(result.currentPage).toBe(2);
    expect(result.totalPages).toBe(3);
  });

  test('Should find a dish by id', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue(dbDish);

    const dish = await findDishById(dbDish.id);

    expect(mockPrisma.dish.findUnique).toHaveBeenCalledWith({
      where: { id: dbDish.id },
      select: selectedDish,
    });
    expect(dish).toEqual(dishesMock[0]);
  });

  test('Should return null when the dish does not exist', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue(null);

    expect(await findDishById('missing')).toBeNull();
  });

  test('Should copy the aliases array when mapping a dish', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue(dbDish);

    const dish = await findDishById(dbDish.id);

    expect(dish?.aliases).toEqual(dbDish.aliases);
    expect(dish?.aliases).not.toBe(dbDish.aliases);
  });

  test('Should detect duplicate names excluding the current dish', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue({ id: dbDish.id });

    expect(await nameExists('  TRUFFLE BURGER  ')).toBe(true);
    expect(await nameExists(dbDish.name, dbDish.id)).toBe(true);

    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(1, {
      where: {
        name: { equals: 'TRUFFLE BURGER', mode: 'insensitive' },
      },
      select: { id: true },
    });
    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        name: { equals: 'Truffle Burger', mode: 'insensitive' },
        id: { not: dbDish.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the name does not exist', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue(null);

    expect(await nameExists('Missing Dish')).toBe(false);
  });

  test('Should detect duplicate slugs and normalize them', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue({ id: dbDish.id });

    expect(await slugExists('  TRUFFLE-BURGER  ')).toBe(true);
    expect(await slugExists(dbDish.slug, dbDish.id)).toBe(true);

    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(1, {
      where: { slug: { equals: 'truffle-burger' } },
      select: { id: true },
    });
    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        slug: { equals: 'truffle-burger' },
        id: { not: dbDish.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the slug does not exist', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue(null);

    expect(await slugExists('missing')).toBe(false);
  });

  test('Should compute the next sort order inside a category', async () => {
    mockPrisma.dish.aggregate.mockResolvedValue({
      _max: { sortOrder: null },
    });

    expect(await getNextSortOrder(dbDish.categoryId)).toBe(1);

    mockPrisma.dish.aggregate.mockResolvedValue({
      _max: { sortOrder: 5 },
    });

    expect(await getNextSortOrder(dbDish.categoryId)).toBe(6);
    expect(mockPrisma.dish.aggregate).toHaveBeenCalledWith({
      where: { categoryId: dbDish.categoryId },
      _max: { sortOrder: true },
    });
  });

  test('Should detect a sort order used inside the same category', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue({ id: dbDish.id });

    expect(await sortOrderExists(dbDish.categoryId, 3)).toBe(true);
    expect(await sortOrderExists(dbDish.categoryId, 3, dbDish.id)).toBe(true);

    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(1, {
      where: { categoryId: dbDish.categoryId, sortOrder: 3 },
      select: { id: true },
    });
    expect(mockPrisma.dish.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        categoryId: dbDish.categoryId,
        sortOrder: 3,
        id: { not: dbDish.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the sort order is free', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue(null);

    expect(await sortOrderExists(dbDish.categoryId, 9)).toBe(false);
  });

  test('Should count the dishes assigned to a category', async () => {
    mockPrisma.dish.count.mockResolvedValue(3);

    expect(await countDishesByCategory(dbDish.categoryId)).toBe(3);
    expect(mockPrisma.dish.count).toHaveBeenCalledWith({
      where: { categoryId: dbDish.categoryId },
    });
  });

  test('Should return category options excluding featured and ordered', async () => {
    mockPrisma.category.findMany.mockResolvedValue(categoryOptionsMock);

    const options = await findCategoryOptions();

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      where: { slug: { not: 'featured' } },
      select: { id: true, name: true, slug: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    expect(options).toEqual(categoryOptionsMock);
  });

  test('Should insert a dish with normalized values and a formatted price', async () => {
    mockPrisma.dish.create.mockResolvedValue(dbDish);

    const dish = await insertDish({
      name: '  Truffle Burger  ',
      slug: '  TRUFFLE-BURGER  ',
      description: '  A juicy beef burger with truffle sauce  ',
      imageUrl: '  https://cdn.example.com/dishes/truffle-burger.png  ',
      price: 5,
      featured: true,
      isActive: true,
      aliases: ['  Truffle ', 'truffle', '', ' BURGER  '],
      sortOrder: 3,
      categoryId: dbDish.categoryId,
    });

    expect(mockPrisma.dish.create).toHaveBeenCalledWith({
      data: {
        name: 'Truffle Burger',
        slug: 'truffle-burger',
        description: 'A juicy beef burger with truffle sauce',
        imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
        price: '5.00',
        featured: true,
        isActive: true,
        aliases: ['truffle', 'burger'],
        sortOrder: 3,
        category: { connect: { id: dbDish.categoryId } },
      },
      select: selectedDish,
    });
    expect(dish).toEqual(dishesMock[0]);
  });

  test('Should format the price with two decimals on insert', async () => {
    mockPrisma.dish.create.mockResolvedValue(dbDish);

    await insertDish({
      ...dishesMock[0],
      imageUrl: dishesMock[0].imageUrl ?? '',
      price: 12.9,
    });

    expect(mockPrisma.dish.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ price: '12.90' }),
      }),
    );
  });

  test('Should update a dish, connecting the category', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue({ id: dbDish.id });
    mockPrisma.dish.update.mockResolvedValue(dbDish);

    const dish = await updateDishRecord(dbDish.id, {
      name: '  Truffle Burger  ',
      slug: '  TRUFFLE-BURGER  ',
      description: '  A juicy beef burger with truffle sauce  ',
      imageUrl: '  https://cdn.example.com/dishes/truffle-burger.png  ',
      price: 12.95,
      featured: true,
      isActive: false,
      aliases: ['  Truffle ', 'BURGER', 'truffle'],
      sortOrder: 4,
      categoryId: 'cat_test_0002',
    });

    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: dbDish.id },
      data: {
        name: 'Truffle Burger',
        slug: 'truffle-burger',
        description: 'A juicy beef burger with truffle sauce',
        imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
        price: '12.95',
        featured: true,
        isActive: false,
        aliases: ['truffle', 'burger'],
        sortOrder: 4,
        category: { connect: { id: 'cat_test_0002' } },
      },
      select: selectedDish,
    });
    expect(dish).toEqual(dishesMock[0]);
  });

  test('Should only normalize the provided fields when updating', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue({ id: dbDish.id });
    mockPrisma.dish.update.mockResolvedValue(dbDish);

    await updateDishRecord(dbDish.id, { sortOrder: 2 });

    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: dbDish.id },
      data: { sortOrder: 2 },
      select: selectedDish,
    });
  });

  test('Should return null when updating a missing dish', async () => {
    mockPrisma.dish.findUnique.mockResolvedValue(null);

    const dish = await updateDishRecord('missing', { name: 'Nobody' });

    expect(dish).toBeNull();
    expect(mockPrisma.dish.update).not.toHaveBeenCalled();
  });

  test('Should remove a dish', async () => {
    mockPrisma.dish.deleteMany.mockResolvedValue({ count: 1 });

    expect(await removeDish(dbDish.id)).toBe(true);
    expect(mockPrisma.dish.deleteMany).toHaveBeenCalledWith({
      where: { id: dbDish.id },
    });

    mockPrisma.dish.deleteMany.mockResolvedValue({ count: 0 });

    expect(await removeDish('missing')).toBe(false);
  });

  test('Should return every dish of a category ordered by its position', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([dbDishWithCategory]);

    const dishes = await findDishesByCategory(dbDish.categoryId);

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { categoryId: dbDish.categoryId },
      select: selectedDishWithCategory,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    expect(dishes).toEqual([dishesWithCategoryMock[0]]);
  });

  test('Should reorder the dishes of a category in a transaction', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbDish.categoryId });
    mockPrisma.dish.findMany.mockResolvedValue([
      { id: 'dish_a', sortOrder: 1 },
      { id: 'dish_b', sortOrder: 2 },
      { id: 'dish_c', sortOrder: 3 },
    ]);
    mockPrisma.dish.update.mockResolvedValue({});
    mockPrisma.$transaction.mockImplementation(
      async (operations: unknown[]) => Promise.all(operations),
    );

    const result = await reorderDishes(dbDish.categoryId, [
      'dish_c',
      'dish_a',
      'dish_b',
    ]);

    expect(result).toEqual({ ok: true });
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.dish.update).toHaveBeenCalledTimes(3);
    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: 'dish_c' },
      data: { sortOrder: 1 },
    });
    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: 'dish_a' },
      data: { sortOrder: 2 },
    });
    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: 'dish_b' },
      data: { sortOrder: 3 },
    });
  });

  test('Should only update the dishes whose position changed', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbDish.categoryId });
    mockPrisma.dish.findMany.mockResolvedValue([
      { id: 'dish_a', sortOrder: 1 },
      { id: 'dish_b', sortOrder: 2 },
      { id: 'dish_c', sortOrder: 3 },
    ]);

    const result = await reorderDishes(dbDish.categoryId, [
      'dish_a',
      'dish_c',
      'dish_b',
    ]);

    expect(result).toEqual({ ok: true });
    expect(mockPrisma.dish.update).toHaveBeenCalledTimes(2);
    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: 'dish_c' },
      data: { sortOrder: 2 },
    });
    expect(mockPrisma.dish.update).toHaveBeenCalledWith({
      where: { id: 'dish_b' },
      data: { sortOrder: 3 },
    });
  });

  test('Should not start a transaction when the order does not change', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbDish.categoryId });
    mockPrisma.dish.findMany.mockResolvedValue([
      { id: 'dish_a', sortOrder: 1 },
      { id: 'dish_b', sortOrder: 2 },
    ]);

    const result = await reorderDishes(dbDish.categoryId, [
      'dish_a',
      'dish_b',
    ]);

    expect(result).toEqual({ ok: true });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  test('Should reject a reorder for a missing category', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const result = await reorderDishes('missing', ['dish_a']);

    expect(result).toEqual({ ok: false, reason: 'category-not-found' });
    expect(mockPrisma.dish.findMany).not.toHaveBeenCalled();
  });

  test('Should reject a reorder when the list is stale', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: dbDish.categoryId });
    mockPrisma.dish.findMany.mockResolvedValue([
      { id: 'dish_a', sortOrder: 1 },
      { id: 'dish_b', sortOrder: 2 },
    ]);

    expect(
      await reorderDishes(dbDish.categoryId, ['dish_a']),
    ).toEqual({ ok: false, reason: 'mismatch' });
    expect(
      await reorderDishes(dbDish.categoryId, ['dish_a', 'dish_x']),
    ).toEqual({ ok: false, reason: 'mismatch' });
    expect(
      await reorderDishes(dbDish.categoryId, ['dish_a', 'dish_a']),
    ).toEqual({ ok: false, reason: 'mismatch' });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });
});
