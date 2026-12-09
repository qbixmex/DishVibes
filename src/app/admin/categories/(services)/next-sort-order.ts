import { cacheLife, cacheTag } from 'next/cache';
import { getNextSortOrder } from './categories.repository';
import { CATEGORIES_CACHE_TAG } from './cache-tags';

export type FetchNextSortOrderResult = Promise<number>;

export const fetchNextSortOrder = async (): FetchNextSortOrderResult => {
  'use cache';

  cacheLife('max');
  cacheTag(CATEGORIES_CACHE_TAG);

  return getNextSortOrder();
};
