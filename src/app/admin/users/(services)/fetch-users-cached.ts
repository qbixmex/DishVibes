import { cacheLife, cacheTag } from 'next/cache';
import type { Pagination } from '@/shared/interfaces/pagination.interface';
import { fetchUsersApi } from './fetch-users.api';
import { USERS_CACHE_TAG } from './cache-tags';
import type { User } from './fetch-users.api';

export type CacheInput = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  users: User[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

export const fetchUsersCached = async ({
  searchTerm,
  page,
  take,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(USERS_CACHE_TAG);

  return fetchUsersApi({ searchTerm, page, take });
};
