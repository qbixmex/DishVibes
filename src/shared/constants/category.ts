export type CategoriesPerPage = 12 | 24 | 50 | 100 | 'all';

export const DEFAULT_CATEGORIES_PER_PAGE: CategoriesPerPage = 12;

const CATEGORIES_PER_PAGE_OPTIONS: readonly CategoriesPerPage[] = [
  12,
  24,
  50,
  100,
  'all',
];

export const getCategoriesPerPageOptions = (): readonly CategoriesPerPage[] =>
  CATEGORIES_PER_PAGE_OPTIONS;

export const resolveCategoriesPerPage = (
  value: unknown,
): CategoriesPerPage => {
  if (typeof value === 'number') {
    return CATEGORIES_PER_PAGE_OPTIONS.includes(value as CategoriesPerPage)
      ? (value as CategoriesPerPage)
      : DEFAULT_CATEGORIES_PER_PAGE;
  }

  if (typeof value !== 'string') return DEFAULT_CATEGORIES_PER_PAGE;

  const normalized = value.trim().toLowerCase();

  if (!normalized) return DEFAULT_CATEGORIES_PER_PAGE;
  if (normalized === 'all') return 'all';

  const numeric = Number(normalized);

  return Number.isInteger(numeric) &&
    CATEGORIES_PER_PAGE_OPTIONS.includes(numeric as CategoriesPerPage)
    ? (numeric as CategoriesPerPage)
    : DEFAULT_CATEGORIES_PER_PAGE;
};
