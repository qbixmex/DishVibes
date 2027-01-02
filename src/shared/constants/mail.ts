export type MailsPerPage = 10 | 25 | 50 | 100 | 'all';

export const DEFAULT_MAILS_PER_PAGE: MailsPerPage = 10;

export const MAILS_PER_PAGE_OPTIONS: readonly MailsPerPage[] = [
  10,
  25,
  50,
  100,
  'all',
];

/**
 * Normalizes an untrusted page size (for example a `searchParams` value) into a
 * supported mails page size.
 *
 * Accepts numbers and strings, trims and lowercases strings, and returns
 * `DEFAULT_MAILS_PER_PAGE` for anything that is not one of
 * `MAILS_PER_PAGE_OPTIONS`, including invalid numbers, empty strings and
 * non-integer values. `'all'` is preserved so the caller can disable
 * pagination. This function never throws.
 *
 * @param value - Raw page size coming from the URL or a form.
 * @returns The matching option, or `DEFAULT_MAILS_PER_PAGE` when the value is not supported.
 *
 * @example
 * resolveMailsPerPage('25'); // 25
 * resolveMailsPerPage('all'); // 'all'
 * resolveMailsPerPage('999'); // 10
 * resolveMailsPerPage(undefined); // 10
 */
export const resolveMailsPerPage = (value: unknown): MailsPerPage => {
  if (typeof value === 'number') {
    return MAILS_PER_PAGE_OPTIONS.includes(value as MailsPerPage)
      ? (value as MailsPerPage)
      : DEFAULT_MAILS_PER_PAGE;
  }

  if (typeof value !== 'string') return DEFAULT_MAILS_PER_PAGE;

  const normalized = value.trim().toLowerCase();

  if (!normalized) return DEFAULT_MAILS_PER_PAGE;
  if (normalized === 'all') return 'all';

  const numeric = Number(normalized);

  return Number.isInteger(numeric) &&
    MAILS_PER_PAGE_OPTIONS.includes(numeric as MailsPerPage)
    ? (numeric as MailsPerPage)
    : DEFAULT_MAILS_PER_PAGE;
};
