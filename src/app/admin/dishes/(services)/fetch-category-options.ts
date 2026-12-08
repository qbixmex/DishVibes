import { cacheLife, cacheTag } from 'next/cache';
import { CATEGORIES_CACHE_TAG } from '@/app/admin/categories/(services)';
import { findCategoryOptions } from './dishes.repository';
import { DISHES_CACHE_TAG } from './cache-tags';

export type DishCategoryOption = Readonly<{
  id: string;
  name: string;
  slug: string;
}>;

export const fetchDishCategoryOptions = async (): Promise<
  DishCategoryOption[]
> => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);
  cacheTag(CATEGORIES_CACHE_TAG);

  return findCategoryOptions();
};
