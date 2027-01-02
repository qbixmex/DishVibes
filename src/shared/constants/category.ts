export type CategoriesPerPage = 12 | 24 | 50 | 100 | 'all';

export const DEFAULT_CATEGORIES_PER_PAGE: CategoriesPerPage = 12;

const CATEGORIES_PER_PAGE_OPTIONS: readonly CategoriesPerPage[] = [
  12,
  24,
  50,
  100,
  'all',
];

/**
 * Returns the page sizes supported by the admin categories table.
 *
 * Exposes the internal options list as a readonly array so UI selectors and
 * validation stay in sync.
 *
 * @returns The supported page sizes, including `'all'`.
 *
 * @example
 * getCategoriesPerPageOptions(); // [12, 24, 50, 100, 'all']
 */
export const getCategoriesPerPageOptions = (): readonly CategoriesPerPage[] =>
  CATEGORIES_PER_PAGE_OPTIONS;

/**
 * Normalizes an untrusted page size into a supported categories page size.
 *
 * Accepts numbers and strings, trims and lowercases strings, and falls back to
 * `DEFAULT_CATEGORIES_PER_PAGE` for anything that is not one of the supported
 * options, including empty strings, invalid numbers and non-integers. `'all'`
 * is preserved. This function never throws.
 *
 * @param value - Raw page size coming from the URL or a form.
 * @returns The matching option, or `DEFAULT_CATEGORIES_PER_PAGE` when the value is not supported.
 *
 * @example
 * resolveCategoriesPerPage('24'); // 24
 * resolveCategoriesPerPage('all'); // 'all'
 * resolveCategoriesPerPage('999'); // 12
 */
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
