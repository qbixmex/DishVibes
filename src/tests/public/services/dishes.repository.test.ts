const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    dish: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  findPublicDishBySlug,
  findPublicDishCatalog,
  findPublicDishSlugs,
  findPublicDishesByIds,
} from '@/app/(public)/(services)/dishes.repository';

const dbDish = {
  id: 'dish_0001',
  name: 'Pepperoni Pizza',
  slug: 'pepperoni-pizza',
  description: 'Pepperoni slices, mozzarella cheese and tomato sauce.',
  imageUrl: null,
  price: '12.95',
  featured: true,
  categoryId: 'cat_0001',
};

const publicDish = {
  ...dbDish,
  imageUrl: '',
  price: 12.95,
};

const publicDishSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  price: true,
  featured: true,
  categoryId: true,
};

const publicDishOrderBy = [
  { category: { sortOrder: 'asc' } },
  { sortOrder: 'asc' },
  { name: 'asc' },
];

describe('Tests on the public dishes repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should read every active dish in menu order', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([dbDish]);

    const result = await findPublicDishCatalog();

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      select: publicDishSelect,
      orderBy: publicDishOrderBy,
    });
    expect(result).toEqual([publicDish]);
  });

  test('Should map a missing image to an empty string', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([{ ...dbDish, imageUrl: null }]);

    const [dish] = await findPublicDishCatalog();

    expect(dish.imageUrl).toBe('');
  });

  test('Should map the decimal price to a number', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([dbDish]);

    const [dish] = await findPublicDishCatalog();

    expect(dish.price).toBe(12.95);
    expect(typeof dish.price).toBe('number');
  });

  test('Should read an active dish by its slug', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue(dbDish);

    const result = await findPublicDishBySlug('pepperoni-pizza');

    expect(mockPrisma.dish.findFirst).toHaveBeenCalledWith({
      where: { slug: 'pepperoni-pizza', isActive: true },
      select: publicDishSelect,
    });
    expect(result).toEqual(publicDish);
  });

  test('Should return null when the slug does not match an active dish', async () => {
    mockPrisma.dish.findFirst.mockResolvedValue(null);

    await expect(findPublicDishBySlug('missing')).resolves.toBeNull();
  });

  test('Should read the slugs of the active dishes in menu order', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([
      { slug: 'pepperoni-pizza' },
      { slug: 'hawaiian-pizza' },
    ]);

    const result = await findPublicDishSlugs();

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      select: { slug: true },
      orderBy: publicDishOrderBy,
    });
    expect(result).toEqual(['pepperoni-pizza', 'hawaiian-pizza']);
  });

  test('Should not query the database when there are no dish ids', async () => {
    await expect(findPublicDishesByIds([])).resolves.toEqual([]);

    expect(mockPrisma.dish.findMany).not.toHaveBeenCalled();
  });

  test('Should read the name and price of the requested active dishes', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([
      { id: 'dish_0001', name: 'Pepperoni Pizza', price: '12.95' },
      { id: 'dish_0002', name: 'Hawaiian Pizza', price: '14.00' },
    ]);

    const result = await findPublicDishesByIds(['dish_0001', 'dish_0002']);

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { id: { in: ['dish_0001', 'dish_0002'] }, isActive: true },
      select: { id: true, name: true, price: true },
    });
    expect(result).toEqual([
      { id: 'dish_0001', name: 'Pepperoni Pizza', price: 12.95 },
      { id: 'dish_0002', name: 'Hawaiian Pizza', price: 14 },
    ]);
  });
});
