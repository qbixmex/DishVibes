export type DishesPerPage = 8 | 12 | 24 | 50 | 100 | 'all';

export const DEFAULT_DISHES_PER_PAGE: DishesPerPage = 8;

const ALL_DISHES_PER_PAGE_OPTIONS: readonly DishesPerPage[] = [
  8,
  12,
  24,
  50,
  100,
  'all',
];

const CATEGORY_DISHES_PER_PAGE_OPTIONS: readonly DishesPerPage[] = [
  8,
  12,
  24,
  'all',
];

/**
 * Returns the page sizes supported by the admin dishes table.
 *
 * The list depends on the context: inside a category the table offers fewer
 * options (no 50 or 100) to keep the category view compact.
 *
 * @param hasCategory - `true` when the table is filtered to a single category.
 * @returns The supported page sizes for that context.
 *
 * @example
 * getDishesPerPageOptions(false); // [8, 12, 24, 50, 100, 'all']
 * getDishesPerPageOptions(true); // [8, 12, 24, 'all']
 */
export const getDishesPerPageOptions = (
  hasCategory: boolean,
): readonly DishesPerPage[] =>
  hasCategory
    ? CATEGORY_DISHES_PER_PAGE_OPTIONS
    : ALL_DISHES_PER_PAGE_OPTIONS;

/**
 * Normalizes an untrusted page size into a supported dishes page size.
 *
 * Validates against `getDishesPerPageOptions(hasCategory)`, so a value that is
 * valid in the global table (such as `50`) falls back to
 * `DEFAULT_DISHES_PER_PAGE` inside a category. Accepts numbers and strings,
 * trims and lowercases strings, and never throws.
 *
 * @param value - Raw page size coming from the URL or a form.
 * @param hasCategory - `true` when the table is filtered to a single category.
 * @returns The matching option, or `DEFAULT_DISHES_PER_PAGE` when the value is not supported.
 *
 * @example
 * resolveDishesPerPage('24', false); // 24
 * resolveDishesPerPage('50', true); // 8
 * resolveDishesPerPage('all', true); // 'all'
 */
export const resolveDishesPerPage = (
  value: unknown,
  hasCategory: boolean,
): DishesPerPage => {
  const options = getDishesPerPageOptions(hasCategory);

  if (typeof value === 'number') {
    return options.includes(value as DishesPerPage)
      ? (value as DishesPerPage)
      : DEFAULT_DISHES_PER_PAGE;
  }

  if (typeof value !== 'string') return DEFAULT_DISHES_PER_PAGE;

  const normalized = value.trim().toLowerCase();

  if (!normalized) return DEFAULT_DISHES_PER_PAGE;
  if (normalized === 'all') {
    return options.includes('all') ? 'all' : DEFAULT_DISHES_PER_PAGE;
  }

  const numeric = Number(normalized);

  return Number.isInteger(numeric) && options.includes(numeric as DishesPerPage)
    ? (numeric as DishesPerPage)
    : DEFAULT_DISHES_PER_PAGE;
};
