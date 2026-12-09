import { cacheLife, cacheTag } from 'next/cache';
import { CATEGORIES_CACHE_TAG } from '@/shared/constants/cache-tags';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import { findPublicCategories } from './categories.repository';

/**
 * Categories shown by the public pages. The admin mutations invalidate
 * `CATEGORIES_CACHE_TAG`, so the next read sees the updated list.
 */
export const fetchPublicCategories = async (): Promise<PublicCategory[]> => {
  'use cache';

  cacheLife('max');
  cacheTag(CATEGORIES_CACHE_TAG);

  return findPublicCategories();
};
