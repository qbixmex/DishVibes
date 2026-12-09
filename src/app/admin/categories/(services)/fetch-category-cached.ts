import { cacheLife, cacheTag } from 'next/cache';
import { fetchCategoryApi } from './fetch-category.api';
import { CATEGORIES_CACHE_TAG, categoryCacheTag } from './cache-tags';
import type { Category } from './fetch-categories.api';

export type CacheInput = Readonly<{ id: string }>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  category: Category | null;
}>;

export const fetchCategoryCached = async ({
  id,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(CATEGORIES_CACHE_TAG);
  cacheTag(categoryCacheTag(id));

  return fetchCategoryApi(id);
};
