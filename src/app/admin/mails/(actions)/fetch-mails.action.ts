'use server';

import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { fetchMailsCached } from '../(services)';
import type { MailSummary, ResponseFetchAction } from '../(services)';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
}>;

export type { MailSummary, ResponseFetchAction };

/**
 * Lists the contact messages shown in `/admin/mails`.
 *
 * The action is admin-only: it resolves the active server session with
 * `getActiveServerSession` and returns a `{ ok: false }` result with `mails`,
 * `pagination` and `total` set to `null` when the visitor is signed out or is
 * not an admin. Authorized calls delegate to `fetchMailsCached`, which reads
 * the cached database query tagged with `MAILS_CACHE_TAG`. Never throws for
 * auth or query failures; inspect `ok` and `message`.
 *
 * @param [options] - Query options: `searchTerm` filters by name, email, phone or message; `page` is a 1-based page number; `take` is the page size or `'all'` to skip pagination.
 * @returns Result with `mails`, `pagination` and `total`, or an error `message` when unauthenticated or unauthorized.
 *
 * @example
 * const result = await fetchMailsAction({ searchTerm: 'jane', page: 1, take: 25 });
 *
 * if (!result.ok) {
 *   console.error(result.message);
 * } else {
 *   console.log(result.mails, result.pagination, result.total);
 * }
 */
export const fetchMailsAction = async (
  options?: Options,
): ResponseFetchAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      mails: null,
      pagination: null,
      total: null,
    };
  }

  if (!isAdminUser(session.user.roles)) {
    return {
      ok: false,
      message: 'You do not have permission to view mails',
      mails: null,
      pagination: null,
      total: null,
    };
  }

  const { searchTerm, page, take } = options ?? {};

  return fetchMailsCached({ searchTerm, page, take });
};
