import { cacheLife, cacheTag } from 'next/cache';
import {
  CATEGORIES_CACHE_TAG,
  DISHES_CACHE_TAG,
} from '@/shared/constants/cache-tags';
import type { PublicDish } from '@/shared/interfaces/dish.interface';
import {
  findPublicDishBySlug,
  findPublicDishCatalog,
  findPublicDishSlugs,
} from './dishes.repository';

/**
 * Active dishes read by the public pages. Admin dish mutations invalidate
 * `DISHES_CACHE_TAG`; category mutations also invalidate these entries because
 * the catalog order depends on the category order.
 */
export const fetchPublicDishCatalog = async (): Promise<PublicDish[]> => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);
  cacheTag(CATEGORIES_CACHE_TAG);

  return findPublicDishCatalog();
};

export const fetchPublicDishBySlug = async (
  slug: string,
): Promise<PublicDish | null> => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);
  cacheTag(CATEGORIES_CACHE_TAG);

  return findPublicDishBySlug(slug);
};

export const fetchPublicDishSlugs = async (): Promise<string[]> => {
  'use cache';

  cacheLife('max');
  cacheTag(DISHES_CACHE_TAG);
  cacheTag(CATEGORIES_CACHE_TAG);

  return findPublicDishSlugs();
};
