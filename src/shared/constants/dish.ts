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

export const getDishesPerPageOptions = (
  hasCategory: boolean,
): readonly DishesPerPage[] =>
  hasCategory
    ? CATEGORY_DISHES_PER_PAGE_OPTIONS
    : ALL_DISHES_PER_PAGE_OPTIONS;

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
