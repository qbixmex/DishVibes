'use server';

import { updateTag } from 'next/cache';
import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import {
  MAILS_CACHE_TAG,
  mailCacheTag,
  updateMailReadStateApi,
} from '../(services)';

export type ResponseUpdateMailReadStateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * Marks a contact message as read or unread from the admin mails table.
 *
 * Requires an active admin session; otherwise it returns `{ ok: false }` with
 * `statusCode` `401` (signed out) or `403` (missing admin role). Marking a mail
 * as read also stores `readAt`; marking it unread clears it. On success the
 * mails list tag and the single-mail tag are invalidated with `updateTag` so
 * both admin views show the new state. Failures from `updateMailReadStateApi`
 * are returned, not thrown.
 *
 * @param mailId - Id of the contact message to update.
 * @param isRead - `true` to mark the mail as read, `false` to mark it as unread.
 * @returns Result with `ok`, a human readable `message` and an optional `statusCode`.
 *
 * @example
 * const result = await updateMailReadStateAction('cm_123', true);
 *
 * if (!result.ok) {
 *   console.error(result.statusCode, result.message);
 * }
 */
export const updateMailReadStateAction = async (
  mailId: string,
  isRead: boolean,
): ResponseUpdateMailReadStateAction => {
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
      message: 'You do not have permission to update mails',
      statusCode: 403,
    };
  }

  const result = await updateMailReadStateApi(mailId, isRead);

  if (result.ok) {
    updateTag(MAILS_CACHE_TAG);
    updateTag(mailCacheTag(mailId));
  }

  return result;
};
