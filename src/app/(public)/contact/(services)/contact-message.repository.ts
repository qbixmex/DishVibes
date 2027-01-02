import { prisma } from '@/lib/prisma';
import type { ContactValues } from '../(components)/contact-form/contact-schema';

/**
 * Persists a validated contact form submission as an unread `ContactMessage`.
 *
 * This is the only write path for the public contact form. It does not send
 * any email and does not touch the cache; the caller is responsible for
 * invalidating `MAILS_CACHE_TAG` after the row is stored. Database failures
 * are not caught here, so Prisma errors propagate to the caller.
 *
 * @param values - Validated contact form values (`fullName`, `email`, `phone`, `message`).
 * @returns The id of the newly created contact message row.
 *
 * @example
 * const values = {
 *   fullName: 'Jane Doe',
 *   email: 'jane@example.com',
 *   phone: '+1 232-555-1232',
 *   message: 'I would like to know more about your menu.',
 * };
 *
 * try {
 *   const { id } = await createContactMessage(values);
 *   updateTag(MAILS_CACHE_TAG);
 *   console.info('Stored contact message', id);
 * } catch (error) {
 *   console.error('Could not store contact message', error);
 * }
 */
export const createContactMessage = async ({
  fullName,
  email,
  phone,
  message,
}: ContactValues): Promise<{ id: string }> =>
  prisma.contactMessage.create({
    data: {
      fullName,
      email,
      phone,
      message,
    },
    select: { id: true },
  });
