import { cacheLife, cacheTag } from 'next/cache';
import { fetchUserApi } from './fetch-user.api';
import { userCacheTag } from './cache-tags';
import type { User } from './fetch-users.api';

export type CacheInput = Readonly<{ id: string }>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  user: User | null;
}>;

export const fetchUserCached = async ({
  id,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(userCacheTag(id));

  return fetchUserApi(id);
};
