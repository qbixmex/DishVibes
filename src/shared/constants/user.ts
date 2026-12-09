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

export const getUsersPerPageOptions = (): readonly UsersPerPage[] =>
  USERS_PER_PAGE_OPTIONS;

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
