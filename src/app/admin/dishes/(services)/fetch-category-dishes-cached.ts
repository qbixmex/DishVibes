import { cacheLife, cacheTag } from 'next/cache';
import { fetchCategoryDishesApi } from './fetch-category-dishes.api';
import { DISHES_CACHE_TAG } from './cache-tags';
import type { DishWithCategory } from '@/shared/interfaces/dish.interface';

export type ResponseFetchCategoryDishes = Promise<{
  ok: boolean;
  message: string;
  dishes: DishWithCategory[] | null;
}>;

export const fetchCategoryDishesCached = async (
  categoryId: string,
): ResponseFetchCategoryDishes => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);

  return fetchCategoryDishesApi(categoryId);
};
