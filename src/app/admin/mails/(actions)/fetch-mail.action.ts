'use server';

import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { fetchMailCached } from '../(services)';
import type { ResponseFetchAction } from '../(services)/fetch-mail-cached';

/**
 * Loads the details of a single contact message from `/admin/mails/[id]`.
 *
 * Admin-only: when there is no active session, or the user lacks the admin
 * role, it returns `{ ok: false }` with `mail: null` instead of throwing.
 * Authorized calls go through `fetchMailCached`, which caches the lookup under
 * `MAILS_CACHE_TAG` and `mailCacheTag(id)`. A missing mail also resolves to
 * `{ ok: false }` with `mail: null`.
 *
 * @param id - Id of the contact message to fetch.
 * @returns Result containing the mail details, or `null` with an error `message` when it cannot be read.
 *
 * @example
 * const result = await fetchMailAction('cm_123');
 *
 * if (!result.ok) {
 *   console.error(result.message);
 * } else if (result.mail) {
 *   console.log(result.mail.fullName, result.mail.message);
 * }
 */
export const fetchMailAction = async (id: string): ResponseFetchAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      mail: null,
    };
  }

  if (!isAdminUser(session.user.roles)) {
    return {
      ok: false,
      message: 'You do not have permission to view this mail',
      mail: null,
    };
  }

  return fetchMailCached({ id });
};
