import type { Prisma } from '@/generated/prisma/client';
import type {
  Dish,
  DishWithCategory,
} from '@/shared/interfaces/dish.interface';
import { prisma } from '@/lib/prisma';

export const DISHES_PER_PAGE = 8;

const dishSelect = {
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
} satisfies Prisma.DishSelect;

const dishWithCategorySelect = {
  ...dishSelect,
  category: {
    select: { id: true, name: true, slug: true },
  },
} satisfies Prisma.DishSelect;

type SelectedDish = Prisma.DishGetPayload<{ select: typeof dishSelect }>;
type SelectedDishWithCategory = Prisma.DishGetPayload<{
  select: typeof dishWithCategorySelect;
}>;

const toDish = (dish: SelectedDish): Dish => ({
  ...dish,
  price: Number(dish.price),
  aliases: [...dish.aliases],
});

const toDishWithCategory = (dish: SelectedDishWithCategory): DishWithCategory => ({
  ...toDish(dish),
  category: { ...dish.category },
});

const normalizeName = (name: string): string => name.trim();

const normalizeSlug = (slug: string): string => slug.trim().toLowerCase();

const normalizeAliases = (aliases: string[]): string[] => {
  const seen = new Set<string>();

  return aliases.reduce<string[]>((normalized, alias) => {
    const value = alias.trim().toLowerCase();

    if (!value || seen.has(value)) return normalized;

    seen.add(value);
    normalized.push(value);

    return normalized;
  }, []);
};

export type DishesQuery = Readonly<{
  searchTerm?: string;
  categoryId?: string;
  featured?: boolean;
  page?: number;
  take?: number | 'all';
}>;

export type DishesPageResult = Readonly<{
  dishes: DishWithCategory[];
  currentPage: number;
  totalPages: number;
  total: number;
}>;

export const findDishes = async ({
  searchTerm = '',
  categoryId,
  featured,
  page = 1,
  take = DISHES_PER_PAGE,
}: DishesQuery = {}): Promise<DishesPageResult> => {
  const term = searchTerm.trim();
  const termLower = term.toLowerCase();

  const where: Prisma.DishWhereInput = {
    ...(categoryId ? { categoryId } : {}),
    ...(featured !== undefined ? { featured } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { slug: { contains: termLower, mode: 'insensitive' } },
            { aliases: { has: termLower } },
          ],
        }
      : {}),
  };

  let total = 0;
  let totalPages = 1;
  let currentPage = 1;

  if (take !== 'all') {
    total = await prisma.dish.count({ where });

    totalPages = Math.max(1, Math.ceil(total / take));
    currentPage = Math.min(Math.max(page, 1), totalPages);
  }

  const dishes = await prisma.dish.findMany({
    where,
    select: dishWithCategorySelect,
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { sortOrder: 'asc' },
      { name: 'asc' },
    ],
    ...(take === 'all' ? {} : { skip: (currentPage - 1) * take, take }),
  });

  if (take === 'all') {
    total = dishes.length;
  }

  return {
    dishes: dishes.map(toDishWithCategory),
    currentPage,
    totalPages,
    total,
  };
};

export const findDishById = async (id: string): Promise<Dish | null> => {
  const dish = await prisma.dish.findUnique({
    where: { id },
    select: dishSelect,
  });

  return dish ? toDish(dish) : null;
};

export const findDishesByCategory = async (
  categoryId: string,
): Promise<DishWithCategory[]> => {
  const dishes = await prisma.dish.findMany({
    where: { categoryId },
    select: dishWithCategorySelect,
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  return dishes.map(toDishWithCategory);
};

export type ReorderDishesResult = Readonly<{
  ok: boolean;
  reason?: 'category-not-found' | 'mismatch';
}>;

export const reorderDishes = async (
  categoryId: string,
  orderedIds: string[],
): Promise<ReorderDishesResult> => {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) return { ok: false, reason: 'category-not-found' };

  const dishes = await prisma.dish.findMany({
    where: { categoryId },
    select: { id: true, sortOrder: true },
  });

  if (dishes.length !== orderedIds.length) {
    return { ok: false, reason: 'mismatch' };
  }

  const currentOrder = new Map(
    dishes.map((dish) => [dish.id, dish.sortOrder]),
  );
  const seen = new Set<string>();

  for (const id of orderedIds) {
    if (!currentOrder.has(id) || seen.has(id)) {
      return { ok: false, reason: 'mismatch' };
    }

    seen.add(id);
  }

  const updates = orderedIds
    .map((id, index) => ({ id, sortOrder: index + 1 }))
    .filter(({ id, sortOrder }) => currentOrder.get(id) !== sortOrder);

  if (updates.length > 0) {
    await prisma.$transaction(
      updates.map(({ id, sortOrder }) =>
        prisma.dish.update({
          where: { id },
          data: { sortOrder },
        }),
      ),
    );
  }

  return { ok: true };
};

export const nameExists = async (
  name: string,
  excludeId?: string,
): Promise<boolean> => {
  const dish = await prisma.dish.findFirst({
    where: {
      name: { equals: normalizeName(name), mode: 'insensitive' },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return dish !== null;
};

export const slugExists = async (
  slug: string,
  excludeId?: string,
): Promise<boolean> => {
  const dish = await prisma.dish.findFirst({
    where: {
      slug: { equals: normalizeSlug(slug) },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return dish !== null;
};

export const sortOrderExists = async (
  categoryId: string,
  sortOrder: number,
  excludeId?: string,
): Promise<boolean> => {
  const dish = await prisma.dish.findFirst({
    where: {
      categoryId,
      sortOrder,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return dish !== null;
};

export const getNextSortOrder = async (categoryId: string): Promise<number> => {
  const { _max } = await prisma.dish.aggregate({
    where: { categoryId },
    _max: { sortOrder: true },
  });

  return (_max.sortOrder ?? 0) + 1;
};

export const countDishesByCategory = async (
  categoryId: string,
): Promise<number> => prisma.dish.count({ where: { categoryId } });

export const findCategoryOptions = async (): Promise<
  { id: string; name: string; slug: string }[]
> => {
  const categories = await prisma.category.findMany({
    where: { slug: { not: 'featured' } },
    select: { id: true, name: true, slug: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  return categories.map((category) => ({ ...category }));
};

export type CreateDishRecord = Readonly<{
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  featured: boolean;
  isActive: boolean;
  aliases: string[];
  sortOrder: number;
  categoryId: string;
}>;

export type UpdateDishRecord = Omit<
  Partial<CreateDishRecord>,
  'imageUrl'
> & {
  imageUrl?: string | null;
};

const toDishData = (data: UpdateDishRecord): Prisma.DishUpdateInput => {
  const result: Prisma.DishUpdateInput = {};

  if (data.name !== undefined) result.name = normalizeName(data.name);
  if (data.slug !== undefined) result.slug = normalizeSlug(data.slug);
  if (data.description !== undefined) {
    result.description = data.description.trim();
  }
  if (data.imageUrl !== undefined) {
    result.imageUrl = data.imageUrl?.trim() || null;
  }
  if (data.price !== undefined) result.price = data.price.toFixed(2);
  if (data.featured !== undefined) result.featured = data.featured;
  if (data.isActive !== undefined) result.isActive = data.isActive;
  if (data.aliases !== undefined) {
    result.aliases = normalizeAliases(data.aliases);
  }
  if (data.sortOrder !== undefined) result.sortOrder = data.sortOrder;
  if (data.categoryId !== undefined) {
    result.category = { connect: { id: data.categoryId } };
  }

  return result;
};

export const insertDish = async (data: CreateDishRecord): Promise<Dish> => {
  const dish = await prisma.dish.create({
    data: {
      name: normalizeName(data.name),
      slug: normalizeSlug(data.slug),
      description: data.description.trim(),
      imageUrl: data.imageUrl.trim(),
      price: data.price.toFixed(2),
      featured: data.featured,
      isActive: data.isActive,
      aliases: normalizeAliases(data.aliases),
      sortOrder: data.sortOrder,
      category: { connect: { id: data.categoryId } },
    },
    select: dishSelect,
  });

  return toDish(dish);
};

export const updateDishRecord = async (
  id: string,
  data: UpdateDishRecord,
): Promise<Dish | null> => {
  const existing = await prisma.dish.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) return null;

  const dish = await prisma.dish.update({
    where: { id },
    data: toDishData(data),
    select: dishSelect,
  });

  return toDish(dish);
};

export const removeDish = async (id: string): Promise<boolean> => {
  const { count } = await prisma.dish.deleteMany({ where: { id } });

  return count > 0;
};
