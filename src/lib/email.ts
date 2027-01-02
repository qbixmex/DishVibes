import 'server-only';
import { Resend } from 'resend';

export type SendVerificationEmailInput = Readonly<{
  to: string;
  url: string;
}>;

export type SendPasswordResetEmailInput = Readonly<{
  to: string;
  url: string;
}>;

export type SendPasswordChangedEmailInput = Readonly<{
  to: string;
}>;

export type SendContactMessageEmailInput = Readonly<{
  fullName: string;
  email: string;
  phone: string;
  message: string;
}>;

type EmailConfig = Readonly<{
  apiKey: string;
  from: string;
}>;

type SendEmailInput = Readonly<{
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  failureMessage: string;
}>;

const readConfig = (): EmailConfig | null => {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) return null;

  return { apiKey, from };
};

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const buildVerificationEmailHtml = (url: string): string => {
  const safeUrl = escapeHtml(url);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #111111;">
      <h1 style="font-size: 20px; margin: 0 0 16px;">Verify your email</h1>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 16px;">
        Thanks for signing up for Dish Vibes. Click the button below to verify your email address.
      </p>
      <a
        href="${safeUrl}"
        style="display: inline-block; padding: 10px 20px; border-radius: 6px; background: #ea580c; color: #ffffff; text-decoration: none; font-size: 14px;"
      >
        Verify email
      </a>
      <p style="font-size: 12px; line-height: 1.5; color: #666666; margin: 24px 0 0;">
        If the button does not work, copy and paste this link into your browser:<br />
        ${safeUrl}
      </p>
    </div>
  `.trim();
};

const buildPasswordResetEmailHtml = (url: string): string => {
  const safeUrl = escapeHtml(url);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #111111;">
      <h1 style="font-size: 20px; margin: 0 0 16px;">Reset your password</h1>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 16px;">
        Someone requested a password change for your Dish Vibes account. If it wasn't you, you can ignore this email.
      </p>
      <a
        href="${safeUrl}"
        style="display: inline-block; padding: 10px 20px; border-radius: 6px; background: #ea580c; color: #ffffff; text-decoration: none; font-size: 14px;"
      >
        Reset password
      </a>
      <p style="font-size: 12px; line-height: 1.5; color: #666666; margin: 24px 0 0;">
        If the button does not work, copy and paste this link into your browser:<br />
        ${safeUrl}
      </p>
    </div>
  `.trim();
};

/**
 * Renders the HTML body of the internal notification sent for a contact message.
 *
 * Every field is escaped with `escapeHtml` before being interpolated, so user
 * input cannot break the markup. The message keeps its line breaks through
 * `white-space: pre-wrap`.
 *
 * @param input - Contact form values to render.
 * @returns The email HTML.
 *
 * @example
 * const html = buildContactMessageEmailHtml({
 *   fullName: 'Jane Doe',
 *   email: 'jane@example.com',
 *   phone: '+1 232-555-1232',
 *   message: 'Hello!',
 * });
 */
const buildContactMessageEmailHtml = ({
  fullName,
  email,
  phone,
  message,
}: SendContactMessageEmailInput): string => {
  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeMessage = escapeHtml(message);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111111;">
      <h1 style="font-size: 20px; margin: 0 0 16px;">New contact message</h1>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 8px;">
        <strong>Name:</strong> ${safeName}
      </p>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 8px;">
        <strong>Email:</strong> ${safeEmail}
      </p>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 8px;">
        <strong>Phone:</strong> ${safePhone}
      </p>
      <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #e5e5e5; font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${safeMessage}</div>
    </div>
  `.trim();
};

const buildPasswordChangedEmailHtml = (): string => `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #111111;">
    <h1 style="font-size: 20px; margin: 0 0 16px;">Your password was changed</h1>
    <p style="font-size: 14px; line-height: 1.5; margin: 0 0 16px;">
      Your Dish Vibes password was changed successfully. If you didn't make this change, contact us immediately.
    </p>
  </div>
`.trim();

/**
 * Sends a single email through Resend.
 *
 * Server-only helper used by every email function in this module. It reads
 * `RESEND_API_KEY` and `EMAIL_FROM` from the environment and sends the message
 * with an optional `replyTo`. Configuration and delivery failures are turned
 * into thrown `Error`s whose message starts with `failureMessage`, so callers
 * must handle them. Nothing is queued or retried here.
 *
 * @param input - Email payload: recipient, optional reply-to, subject, HTML and text bodies plus the prefix used for failure messages.
 * @returns Resolves when Resend accepts the message.
 *
 * @example
 * await sendEmail({
 *   to: 'jane@example.com',
 *   replyTo: 'support@dishvibes.com',
 *   subject: 'Your Dish Vibes order',
 *   html: '<p>Thanks for your order!</p>',
 *   text: 'Thanks for your order!',
 *   failureMessage: 'Failed to send order email',
 * });
 */
const sendEmail = async ({
  to,
  replyTo,
  subject,
  html,
  text,
  failureMessage,
}: SendEmailInput): Promise<void> => {
  const config = readConfig();

  if (!config) {
    throw new Error(
      'Missing Resend configuration: RESEND_API_KEY or EMAIL_FROM is not set',
    );
  }

  const resend = new Resend(config.apiKey);

  const { error } = await resend.emails.send({
    from: config.from,
    to,
    ...(replyTo ? { replyTo } : {}),
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`${failureMessage}: ${error.message}`);
  }
};

/**
 * Emails an account verification link to a newly signed up user.
 *
 * Builds the HTML and plain-text versions of the message and delivers them
 * through Resend with a CTA button pointing at the given URL. Requires
 * `RESEND_API_KEY` and `EMAIL_FROM`; when they are missing or the provider
 * rejects the message, it throws instead of returning a status.
 *
 * @param input - Recipient address and the verification URL.
 * @returns Resolves when Resend accepts the message.
 *
 * @example
 * await sendVerificationEmail({
 *   to: 'jane@example.com',
 *   url: 'https://dishvibes.com/auth/verify?token=abc123',
 * });
 */
export const sendVerificationEmail = async ({
  to,
  url,
}: SendVerificationEmailInput): Promise<void> => {
  await sendEmail({
    to,
    subject: 'Verify your Dish Vibes account',
    html: buildVerificationEmailHtml(url),
    text: `Verify your Dish Vibes account: ${url}`,
    failureMessage: 'Failed to send verification email',
  });
};

/**
 * Emails a password reset link to the user who requested it.
 *
 * Sends both HTML and plain-text variants through Resend. Requires
 * `RESEND_API_KEY` and `EMAIL_FROM`; missing configuration or a delivery error
 * throws an `Error`, so the calling action must catch it.
 *
 * @param input - Recipient address and the reset URL.
 * @returns Resolves when Resend accepts the message.
 *
 * @example
 * await sendPasswordResetEmail({
 *   to: 'jane@example.com',
 *   url: 'https://dishvibes.com/auth/reset-password?token=abc123',
 * });
 */
export const sendPasswordResetEmail = async ({
  to,
  url,
}: SendPasswordResetEmailInput): Promise<void> => {
  await sendEmail({
    to,
    subject: 'Reset your Dish Vibes password',
    html: buildPasswordResetEmailHtml(url),
    text: `Someone requested a password change for your Dish Vibes account. If it wasn't you, you can ignore this email.\n\nReset your password: ${url}`,
    failureMessage: 'Failed to send password reset email',
  });
};

/**
 * Notifies a user that their password was changed.
 *
 * The message contains no link; it only warns about the change and invites the
 * user to contact support if it was not them. Throws when `RESEND_API_KEY` or
 * `EMAIL_FROM` is missing or when Resend rejects the message.
 *
 * @param input - Recipient address.
 * @returns Resolves when Resend accepts the message.
 *
 * @example
 * await sendPasswordChangedEmail({ to: 'jane@example.com' });
 */
export const sendPasswordChangedEmail = async ({
  to,
}: SendPasswordChangedEmailInput): Promise<void> => {
  await sendEmail({
    to,
    subject: 'Your Dish Vibes password was changed',
    html: buildPasswordChangedEmailHtml(),
    text: "Your Dish Vibes password was changed successfully. If you didn't make this change, contact us immediately.",
    failureMessage: 'Failed to send password changed email',
  });
};

/**
 * Emails a copy of a public contact form message to the site inbox.
 *
 * The recipient is read from `CONTACT_EMAIL`; the submitter's address is set as
 * `replyTo` so the admin can answer directly, and line breaks in the name are
 * stripped from the subject. Requires `CONTACT_EMAIL`, `RESEND_API_KEY` and
 * `EMAIL_FROM`. A missing `CONTACT_EMAIL`, missing Resend configuration or a
 * delivery failure throws an `Error`; the caller decides whether the already
 * stored message should still be reported as success.
 *
 * @param input - Contact form values: `fullName`, `email`, `phone` and `message`.
 * @returns Resolves when Resend accepts the message.
 *
 * @example
 * await sendContactMessageEmail({
 *   fullName: 'Jane Doe',
 *   email: 'jane@example.com',
 *   phone: '+1 232-555-1232',
 *   message: 'I would like to know more about your menu.',
 * });
 */
export const sendContactMessageEmail = async ({
  fullName,
  email,
  phone,
  message,
}: SendContactMessageEmailInput): Promise<void> => {
  const to = process.env.CONTACT_EMAIL?.trim();

  if (!to) {
    throw new Error('Missing contact email configuration: CONTACT_EMAIL is not set');
  }

  const safeSubjectName = fullName.replace(/[\r\n]+/g, ' ');

  await sendEmail({
    to,
    replyTo: email,
    subject: `New contact message from ${safeSubjectName}`,
    html: buildContactMessageEmailHtml({ fullName, email, phone, message }),
    text: `New contact message\n\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`,
    failureMessage: 'Failed to send contact message email',
  });
};
