'use server';

import { updateTag } from 'next/cache';
import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { deleteMailApi, MAILS_CACHE_TAG, mailCacheTag } from '../(services)';

export type ResponseDeleteMailAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * Deletes a contact message from the admin mails table.
 *
 * Requires an active admin session; otherwise it returns `{ ok: false }` with
 * `statusCode` `401` (signed out) or `403` (missing admin role). On success it
 * invalidates both the mails list tag and the single-mail tag with `updateTag`,
 * so `/admin/mails` and `/admin/mails/[id]` re-render without the deleted row.
 * Database failures are translated into `{ ok: false, statusCode: 500 }` by
 * `deleteMailApi`; this action never throws.
 *
 * @param mailId - Id of the contact message to delete.
 * @returns Result with `ok`, a human readable `message` and an optional `statusCode`.
 *
 * @example
 * const result = await deleteMailAction('cm_123');
 *
 * if (!result.ok) {
 *   console.error(result.statusCode, result.message);
 * }
 */
export const deleteMailAction = async (
  mailId: string,
): ResponseDeleteMailAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      statusCode: 401,
    };
  }

  if (!isAdminUser(session.user.roles)) {
    return {
      ok: false,
      message: 'You do not have permission to delete mails',
      statusCode: 403,
    };
  }

  const result = await deleteMailApi(mailId);

  if (result.ok) {
    updateTag(MAILS_CACHE_TAG);
    updateTag(mailCacheTag(mailId));
  }

  return result;
};
