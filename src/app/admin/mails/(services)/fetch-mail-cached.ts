import { cacheLife, cacheTag } from 'next/cache';
import { fetchMailApi } from './fetch-mail.api';
import { MAILS_CACHE_TAG, mailCacheTag } from './cache-tags';
import type { MailDetails } from '@/shared/interfaces/mail.interface';

export type CacheInput = Readonly<{ id: string }>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  mail: MailDetails | null;
}>;

/**
 * Cached entry point used by the admin mail details page.
 *
 * Runs inside a `'use cache'` scope with `cacheLife('max')` and is tagged with
 * both `MAILS_CACHE_TAG` and `mailCacheTag(id)`, so deleting or changing a mail
 * invalidates this entry. The id is part of the cache key.
 *
 * @param input - Object containing the `id` of the mail to read.
 * @returns The mail details, or `null` with an error `message` when it cannot be read.
 *
 * @example
 * const result = await fetchMailCached({ id: 'cm_123' });
 *
 * if (!result.ok) {
 *   console.error(result.message);
 * }
 */
export const fetchMailCached = async ({
  id,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(MAILS_CACHE_TAG);
  cacheTag(mailCacheTag(id));

  return fetchMailApi(id);
};
