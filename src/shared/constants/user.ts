export type UsersPerPage = 8 | 12 | 24 | 50 | 100 | 'all';

export const DEFAULT_USERS_PER_PAGE: UsersPerPage = 8;

const USERS_PER_PAGE_OPTIONS: readonly UsersPerPage[] = [
  8,
  12,
  24,
  50,
  100,
  'all',
];

/**
 * Returns the page sizes supported by the admin users table.
 *
 * Exposes the internal options list as a readonly array so UI selectors and
 * validation stay in sync.
 *
 * @returns The supported page sizes, including `'all'`.
 *
 * @example
 * getUsersPerPageOptions(); // [8, 12, 24, 50, 100, 'all']
 */
export const getUsersPerPageOptions = (): readonly UsersPerPage[] =>
  USERS_PER_PAGE_OPTIONS;

/**
 * Normalizes an untrusted page size into a supported users page size.
 *
 * Accepts numbers and strings, trims and lowercases strings, and falls back to
 * `DEFAULT_USERS_PER_PAGE` for anything that is not one of the supported
 * options, including empty strings, invalid numbers and non-integers. `'all'`
 * is preserved. This function never throws.
 *
 * @param value - Raw page size coming from the URL or a form.
 * @returns The matching option, or `DEFAULT_USERS_PER_PAGE` when the value is not supported.
 *
 * @example
 * resolveUsersPerPage('24'); // 24
 * resolveUsersPerPage('all'); // 'all'
 * resolveUsersPerPage('999'); // 8
 */
export const resolveUsersPerPage = (value: unknown): UsersPerPage => {
  if (typeof value === 'number') {
    return USERS_PER_PAGE_OPTIONS.includes(value as UsersPerPage)
      ? (value as UsersPerPage)
      : DEFAULT_USERS_PER_PAGE;
  }

  if (typeof value !== 'string') return DEFAULT_USERS_PER_PAGE;

  const normalized = value.trim().toLowerCase();

  if (!normalized) return DEFAULT_USERS_PER_PAGE;
  if (normalized === 'all') return 'all';

  const numeric = Number(normalized);

  return Number.isInteger(numeric) &&
    USERS_PER_PAGE_OPTIONS.includes(numeric as UsersPerPage)
    ? (numeric as UsersPerPage)
    : DEFAULT_USERS_PER_PAGE;
};
