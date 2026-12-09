const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    category: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import { findPublicCategories } from '@/app/(public)/(services)/categories.repository';

const dbCategory = {
  id: 'cat_0001',
  name: 'Burgers',
  slug: 'burgers',
  aliases: ['burger', 'patty'],
  icon: 'Hamburger',
};

describe('Tests on the public categories repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should select the public fields ordered by sort order and name', async () => {
    mockPrisma.category.findMany.mockResolvedValue([dbCategory]);

    const result = await findPublicCategories();

    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      select: {
        id: true,
        name: true,
        slug: true,
        aliases: true,
        icon: true,
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    expect(result).toEqual([dbCategory]);
  });

  test('Should return an empty list when there are no categories', async () => {
    mockPrisma.category.findMany.mockResolvedValue([]);

    await expect(findPublicCategories()).resolves.toEqual([]);
  });
});
