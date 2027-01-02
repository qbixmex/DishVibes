import { updateMailReadState } from './mails.repository';

export type UpdateMailReadStateApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * Updates a mail read state through the repository and maps the outcome to a status code.
 *
 * The success message depends on the requested state. A missing mail returns
 * `{ ok: false, statusCode: 404 }` and database failures return `{ ok: false,
 * statusCode: 500 }`; errors are never thrown. Cache invalidation is left to
 * the caller.
 *
 * @param mailId - Id of the contact message to update.
 * @param isRead - `true` to mark as read, `false` to mark as unread.
 * @returns Result with `ok`, a human readable `message` and `statusCode` (`200`, `404` or `500`).
 *
 * @example
 * const result = await updateMailReadStateApi('cm_123', false);
 *
 * if (!result.ok) {
 *   console.error(result.statusCode, result.message);
 * }
 */
export const updateMailReadStateApi = async (
  mailId: string,
  isRead: boolean,
): UpdateMailReadStateApiResult => {
  try {
    const updated = await updateMailReadState(mailId, isRead);

    if (!updated) {
      return {
        ok: false,
        message: 'Mail not found',
        statusCode: 404,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: isRead
        ? 'Mail marked as read successfully'
        : 'Mail marked as unread successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Mail could not be updated',
      statusCode: 500,
    };
  }
};
