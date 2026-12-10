import type { Prisma } from '@/generated/prisma/client';
import type { PublicDish } from '@/shared/interfaces/dish.interface';
import { prisma } from '@/lib/prisma';

const publicDishSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  price: true,
  featured: true,
  categoryId: true,
} satisfies Prisma.DishSelect;

type SelectedPublicDish = Prisma.DishGetPayload<{
  select: typeof publicDishSelect;
}>;

const publicDishOrderBy: Prisma.DishOrderByWithRelationInput[] = [
  { category: { sortOrder: 'asc' } },
  { sortOrder: 'asc' },
  { name: 'asc' },
];

const toPublicDish = (dish: SelectedPublicDish): PublicDish => ({
  ...dish,
  imageUrl: dish.imageUrl ?? '',
  price: Number(dish.price),
});

/**
 * Active dishes shown by the public pages, in menu order: category order
 * first and then the dish sort order inside each category.
 */
export const findPublicDishCatalog = async (): Promise<PublicDish[]> => {
  const dishes = await prisma.dish.findMany({
    where: { isActive: true },
    select: publicDishSelect,
    orderBy: publicDishOrderBy,
  });

  return dishes.map(toPublicDish);
};

export const findPublicDishBySlug = async (
  slug: string,
): Promise<PublicDish | null> => {
  const dish = await prisma.dish.findFirst({
    where: { slug, isActive: true },
    select: publicDishSelect,
  });

  return dish ? toPublicDish(dish) : null;
};

export const findPublicDishSlugs = async (): Promise<string[]> => {
  const dishes = await prisma.dish.findMany({
    where: { isActive: true },
    select: { slug: true },
    orderBy: publicDishOrderBy,
  });

  return dishes.map((dish) => dish.slug);
};

export type PublicDishPriceRow = Readonly<{
  id: string;
  name: string;
  price: number;
}>;

/**
 * Current prices of the dishes referenced by an order. Only active dishes are
 * returned, so the checkout can reject dishes deactivated or deleted after the
 * customer added them to the order.
 */
export const findPublicDishesByIds = async (
  ids: string[],
): Promise<PublicDishPriceRow[]> => {
  if (ids.length === 0) return [];

  const dishes = await prisma.dish.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true, name: true, price: true },
  });

  return dishes.map((dish) => ({
    id: dish.id,
    name: dish.name,
    price: Number(dish.price),
  }));
};
