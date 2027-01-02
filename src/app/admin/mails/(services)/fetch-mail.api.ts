import { findMailById } from './mails.repository';
import type { MailDetails } from '@/shared/interfaces/mail.interface';

export type FetchMailApiResult = Promise<{
  ok: boolean;
  message: string;
  mail: MailDetails | null;
}>;

/**
 * Loads a single mail and normalizes the result into an action response.
 *
 * A missing mail returns `{ ok: false }` with its own message, and repository
 * errors are caught and reported as `{ ok: false, message: 'Mail could not be
 * fetched' }`. This function never throws.
 *
 * @param id - Id of the contact message to fetch.
 * @returns Result with the mail details, or `null` together with an error `message`.
 *
 * @example
 * const result = await fetchMailApi('cm_123');
 *
 * if (!result.ok) {
 *   console.error(result.message);
 * } else if (result.mail) {
 *   console.log(result.mail.fullName);
 * }
 */
export const fetchMailApi = async (id: string): FetchMailApiResult => {
  try {
    const mail = await findMailById(id);

    if (!mail) {
      return {
        ok: false,
        message: `Mail with id "${id}" was not found`,
        mail: null,
      };
    }

    return {
      ok: true,
      message: 'Mail fetched successfully',
      mail,
    };
  } catch {
    return {
      ok: false,
      message: 'Mail could not be fetched',
      mail: null,
    };
  }
};
