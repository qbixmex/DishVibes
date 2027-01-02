import { removeMail } from './mails.repository';

export type DeleteMailApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * Deletes a mail through the repository and maps the outcome to a status code.
 *
 * Returns `404` when the id does not exist and `500` when the database call
 * throws; both are reported as `{ ok: false }` instead of propagating the
 * error. Cache invalidation is the caller's responsibility.
 *
 * @param mailId - Id of the contact message to delete.
 * @returns Result with `ok`, a human readable `message` and `statusCode` (`200`, `404` or `500`).
 *
 * @example
 * const result = await deleteMailApi('cm_123');
 *
 * if (!result.ok) {
 *   console.error(result.statusCode, result.message);
 * }
 */
export const deleteMailApi = async (
  mailId: string,
): DeleteMailApiResult => {
  try {
    const deleted = await removeMail(mailId);

    if (!deleted) {
      return {
        ok: false,
        message: 'Mail not found',
        statusCode: 404,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Mail deleted successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Mail could not be deleted',
      statusCode: 500,
    };
  }
};
