import { isFeaturedCategory } from '@/lib/categories';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import type { PublicDish } from '@/shared/interfaces/dish.interface';

/**
 * Maximum amount of dishes the search panel lists. The panel is scrollable,
 * so the rest of the matches stay reachable without growing the panel.
 */
export const SEARCH_RESULT_LIMIT = 8;

const DIACRITICS = /[\u0300-\u036f]/g;

/**
 * Prepares text for search comparisons.
 *
 * Removes accents, lowercases the text and collapses the whitespace so
 * "  Hamburgüesa " matches "hamburguesa". Pure and synchronous; used by both
 * category resolution and dish scoring.
 *
 * @param value - Text to normalize.
 * @returns The normalized text ready for comparison.
 *
 * @example
 * normalizeSearchText('  Hamburgüesa '); // "hamburguesa"
 */
export const normalizeSearchText = (value: string): string => {
  return value
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
};

const categoryMatches = (
  category: PublicCategory,
  term: string,
): boolean => {
  const candidates = [category.name, category.slug, ...category.aliases];

  return candidates.some((candidate) => {
    const normalizedCandidate = normalizeSearchText(candidate);

    return (
      normalizedCandidate.startsWith(term) || term.startsWith(normalizedCandidate)
    );
  });
};

/**
 * Finds the category a search term refers to.
 *
 * Compares the normalized term against each category name, slug and aliases
 * using a prefix match in both directions, so "hamburguers" resolves to
 * Burgers. The category with the longest matching candidate wins (the first one
 * wins a tie); terms shorter than two characters resolve to `null`.
 *
 * @param categories - Categories to search.
 * @param term - Raw search term typed by the user.
 * @returns The best matching category, or `null` when the term does not point at one.
 *
 * @example
 * resolveCategoryFromTerm(categories, 'pizzas')?.slug; // "pizzas"
 * resolveCategoryFromTerm(categories, 'x'); // null
 */
export const resolveCategoryFromTerm = (
  categories: readonly PublicCategory[],
  term: string,
): PublicCategory | null => {
  const normalizedTerm = normalizeSearchText(term);

  // One-letter terms are too fuzzy for category resolution.
  if (normalizedTerm.length < 2) return null;

  let bestMatch: { category: PublicCategory; length: number } | null = null;

  for (const category of categories) {
    if (!categoryMatches(category, normalizedTerm)) continue;

    const longestCandidate = [category.name, category.slug, ...category.aliases]
      .map(normalizeSearchText)
      .filter(
        (candidate) =>
          candidate.startsWith(normalizedTerm) ||
          normalizedTerm.startsWith(candidate),
      )
      .reduce((longest, candidate) =>
        candidate.length > longest.length ? candidate : longest,
      );

    if (!bestMatch || longestCandidate.length > bestMatch.length) {
      bestMatch = { category, length: longestCandidate.length };
    }
  }

  return bestMatch?.category ?? null;
};

const scoreDish = (
  dish: PublicDish,
  term: string,
  category: PublicCategory | null,
): number | null => {
  const name = normalizeSearchText(dish.name);

  if (name.startsWith(term)) return 0;
  if (name.includes(term)) return 1;
  if (!category) return null;

  // "featured" is a pseudo-category: its dishes are the featured ones.
  if (isFeaturedCategory(category)) return dish.featured ? 2 : null;

  return dish.categoryId === category.id ? 2 : null;
};

const buildSeeAllHref = (
  term: string,
  category: PublicCategory | null,
  total: number,
): string | null => {
  if (total === 0) return null;
  if (category) return `/menu?category=${category.slug}`;

  return `/menu?search=${encodeURIComponent(term)}`;
};

export type DishSearchResults = Readonly<{
  term: string;
  category: PublicCategory | null;
  dishes: PublicDish[];
  total: number;
  seeAllHref: string | null;
  isPopular: boolean;
}>;

/**
 * Searches the active dish catalog by dish name and category.
 *
 * Matching is ranked: dish names that start with the term come first, then
 * names that contain it, then dishes that belong to the resolved category (or
 * are featured when the category is the `'featured'` pseudo-category). Ties
 * keep the original catalog order. An empty term returns the featured dishes
 * with `isPopular: true` and no `seeAllHref`; otherwise `seeAllHref` points to
 * the menu filtered by category or search term and is `null` when there are no
 * matches. The function is pure, so it runs on server or client.
 *
 * @param categories - Categories used to resolve the term and check membership.
 * @param dishes - Active dish catalog to filter.
 * @param [term] - Raw search term; empty or `null` returns the featured dishes.
 * @returns The matches with `term`, resolved `category`, `total`, `seeAllHref` and `isPopular`.
 *
 * @example
 * const results = searchDishes(categories, dishes, 'burger');
 *
 * results.dishes.forEach((dish) => console.log(dish.name));
 * console.log(results.total, results.seeAllHref);
 */
export const searchDishes = (
  categories: readonly PublicCategory[],
  dishes: readonly PublicDish[],
  term?: string | null,
): DishSearchResults => {
  const rawTerm = term?.trim() ?? '';
  const normalizedTerm = normalizeSearchText(rawTerm);

  if (!normalizedTerm) {
    const featuredDishes = dishes.filter((dish) => dish.featured);

    return {
      term: '',
      category: null,
      dishes: featuredDishes,
      total: featuredDishes.length,
      seeAllHref: null,
      isPopular: true,
    };
  }

  const category = resolveCategoryFromTerm(categories, normalizedTerm);

  const matches = dishes
    .map((dish, index) => ({
      dish,
      index,
      score: scoreDish(dish, normalizedTerm, category),
    }))
    .filter(
      (entry): entry is { dish: PublicDish; index: number; score: number } =>
        entry.score !== null,
    )
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map((entry) => entry.dish);

  return {
    term: rawTerm,
    category,
    dishes: matches,
    total: matches.length,
    seeAllHref: buildSeeAllHref(rawTerm, category, matches.length),
    isPopular: false,
  };
};
