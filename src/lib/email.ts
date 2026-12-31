import 'server-only';
import { Resend } from 'resend';

export type SendVerificationEmailInput = Readonly<{
  to: string;
  url: string;
}>;

type EmailConfig = Readonly<{
  apiKey: string;
  from: string;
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

export const sendVerificationEmail = async ({
  to,
  url,
}: SendVerificationEmailInput): Promise<void> => {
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
    subject: 'Verify your Dish Vibes account',
    html: buildVerificationEmailHtml(url),
    text: `Verify your Dish Vibes account: ${url}`,
  });

  if (error) {
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};
