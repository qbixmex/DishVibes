'use server';

import { updateTag } from 'next/cache';
import { sendContactMessageEmail } from '@/lib/email';
import { MAILS_CACHE_TAG } from '@/shared/constants/cache-tags';
import { createContactMessage } from '../(services)/contact-message.repository';
import { contactSchema } from '../(components)/contact-form/contact-schema';

export type ContactActionResult = {
  success: boolean;
  error: string | null;
};

/**
 * Logs a descriptive error block for a failed contact-message operation.
 *
 * Errors thrown by Prisma or Resend can have different shapes, so this helper
 * normalizes `Error` instances and unknown values into a readable server log
 * together with the context of the operation that failed.
 *
 * @param context - Short description of the operation that failed.
 * @param error - The caught error to inspect and log.
 * @returns This helper only writes to the server console.
 *
 * @example
 * try {
 *   await createContactMessage(values);
 * } catch (error) {
 *   logContactMessageError('Failed to save contact message', error);
 * }
 */
const logContactMessageError = (context: string, error: unknown): void => {
  console.error('='.repeat(10), 'ERROR', '='.repeat(10));
  console.error('Context:', context);

  if (error instanceof Error) {
    console.error('Name:', error.name);
    console.error('Message:', error.message);
    console.error('Cause:', error.cause);
  } else {
    console.error('UNKNOWN ERROR:', error);
  }

  console.error('='.repeat(25));
};

/**
 * Validates and processes a contact form submission.
 *
 * The form values are validated with `contactSchema`, persisted as an unread
 * `ContactMessage`, and then emailed to the configured `CONTACT_EMAIL`
 * address through Resend. The admin mails cache is invalidated right after the
 * message is stored, so it appears in `/admin/mails` even if email delivery
 * fails. A failed email delivery keeps the saved message, but returns an error
 * to the caller.
 *
 * @param formData - Contact form fields: `fullName`, `email`, `phone` and `message`.
 * @returns Result with `success` and an `error` message when the submission could not be processed.
 *
 * @example
 * const formData = new FormData();
 * formData.append('fullName', 'Jane Doe');
 * formData.append('email', 'jane@example.com');
 * formData.append('phone', '+1 232-555-1232');
 * formData.append('message', 'I would like to know more about your menu.');
 *
 * const result = await sendContactMessageAction(formData);
 *
 * if (!result.success) {
 *   console.error(result.error);
 * }
 */
export const sendContactMessageAction = async (
  formData: FormData,
): Promise<ContactActionResult> => {
  const formValues = {
    fullName: formData.get('fullName') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    message: formData.get('message') as string,
  };

  const result = contactSchema.safeParse(formValues);

  if (!result.success) {
    return {
      success: false,
      error: result.error.issues[0].message,
    };
  }

  try {
    await createContactMessage(result.data);
  } catch (error) {
    logContactMessageError('Failed to save contact message', error);

    return {
      success: false,
      error: 'Your message could not be saved. Please try again later.',
    };
  }

  updateTag(MAILS_CACHE_TAG);

  try {
    await sendContactMessageEmail(result.data);
  } catch (error) {
    logContactMessageError('Failed to send contact message email', error);

    return {
      success: false,
      error: 'Your message could not be sent. Please try again later.',
    };
  }

  return {
    success: true,
    error: null,
  };
};
