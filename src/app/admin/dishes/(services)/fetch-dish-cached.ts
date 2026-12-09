import { cacheLife, cacheTag } from 'next/cache';
import { fetchDishApi } from './fetch-dish.api';
import { DISHES_CACHE_TAG, dishCacheTag } from './cache-tags';
import type { Dish } from '@/shared/interfaces/dish.interface';

export type CacheInput = Readonly<{ id: string }>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  dish: Dish | null;
}>;

export const fetchDishCached = async ({
  id,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);
  cacheTag(dishCacheTag(id));

  return fetchDishApi(id);
};
