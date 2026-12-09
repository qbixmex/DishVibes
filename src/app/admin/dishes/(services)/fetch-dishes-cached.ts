import { cacheLife, cacheTag } from 'next/cache';
import { fetchDishesApi } from './fetch-dishes.api';
import { DISHES_CACHE_TAG } from './cache-tags';
import type { DishWithCategory } from './fetch-dishes.api';

export type CacheInput = Readonly<{
  searchTerm?: string;
  categoryId?: string;
  featured?: boolean;
  page?: number;
  take?: number | 'all';
}>;

export type { DishWithCategory };

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  dishes: DishWithCategory[] | null;
  pagination: {
    currentPage: number;
    totalPages: number;
  } | null;
  total: number | null;
}>;

export const fetchDishesCached = async ({
  searchTerm,
  categoryId,
  featured,
  page,
  take,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);

  return fetchDishesApi({ searchTerm, categoryId, featured, page, take });
};
