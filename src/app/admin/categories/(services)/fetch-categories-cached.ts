import { cacheLife, cacheTag } from 'next/cache';
import type { Pagination } from '@/shared/interfaces/pagination.interface';
import { fetchCategoriesApi } from './fetch-categories.api';
import { CATEGORIES_CACHE_TAG } from './cache-tags';
import type { Category } from './fetch-categories.api';

export type CacheInput = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  categories: Category[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

export const fetchCategoriesCached = async ({
  searchTerm,
  page,
  take,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(CATEGORIES_CACHE_TAG);

  return fetchCategoriesApi({ searchTerm, page, take });
};
