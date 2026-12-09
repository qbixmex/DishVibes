import type { FC } from 'react';
import { notFound } from 'next/navigation';
import { getDishBySlug } from './(actions)/get-dish-by-slug';
import { fetchPublicCategories } from '../../(services)';
import { getCategoryName } from '@/lib/categories';
import { DishDetails } from './dish-details';
import type { StaticDish } from '@/shared/interfaces/dish.interface';

type Props = Readonly<{
  params: Promise<{
    slug: string;
  }>;
}>;

export const DishView: FC<Props> = async ({ params }) => {
  const slug = (await params).slug;
  const [result, categories] = await Promise.all([
    getDishBySlug(slug),
    fetchPublicCategories(),
  ]);

  if (!result.success) {
    notFound();
  }

  const dish = result.dish as StaticDish;
  const categoryName = getCategoryName(categories, dish.categoryId) || null;

  return (
    <DishDetails dish={dish} categoryName={categoryName} />
  );
};
