import { cacheLife, cacheTag } from 'next/cache';
import type { Pagination } from '@/shared/interfaces/pagination.interface';
import { fetchMailsApi } from './fetch-mails.api';
import { MAILS_CACHE_TAG } from './cache-tags';
import type { MailSummary } from './fetch-mails.api';

export type CacheInput = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type { MailSummary };

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  mails: MailSummary[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

/**
 * Cached entry point used by the admin mails list.
 *
 * Runs inside a `'use cache'` scope with `cacheLife('max')` and the
 * `MAILS_CACHE_TAG` tag, so repeated admin page renders reuse the last query
 * result until `updateTag(MAILS_CACHE_TAG)` is called (for example after a
 * contact message is stored or a mail is deleted). The options are part of the
 * cache key, meaning each search term, page and page size gets its own entry.
 *
 * @param input - Query options: `searchTerm`, `page` and `take`.
 * @returns The repository result with `mails`, `pagination` and `total`, or error details from `fetchMailsApi`.
 *
 * @example
 * const result = await fetchMailsCached({ searchTerm: '', page: 1, take: 10 });
 *
 * if (result.ok) {
 *   console.log(result.mails, result.pagination);
 * }
 */
export const fetchMailsCached = async ({
  searchTerm,
  page,
  take,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(MAILS_CACHE_TAG);

  return fetchMailsApi({ searchTerm, page, take });
};
