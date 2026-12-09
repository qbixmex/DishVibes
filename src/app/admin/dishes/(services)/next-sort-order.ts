import { cacheLife, cacheTag } from 'next/cache';
import { getNextSortOrder } from './dishes.repository';
import { DISHES_CACHE_TAG } from './cache-tags';

export type FetchNextSortOrderResult = Promise<number>;

export const fetchNextSortOrder = async (
  categoryId: string,
): FetchNextSortOrderResult => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);

  return getNextSortOrder(categoryId);
};
