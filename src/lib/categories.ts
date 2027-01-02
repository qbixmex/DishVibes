import type { PublicCategory } from '@/shared/interfaces/category.interface';

/**
 * Slug of the pseudo-category whose dishes are the featured ones. It is a
 * regular database row seeded by `prisma/seed.ts`.
 */
export const FEATURED_CATEGORY_SLUG = 'featured';

/**
 * Tells whether a category is the featured pseudo-category.
 *
 * The match is done by slug, so it works with a full `PublicCategory` or any
 * object that carries a `slug` field. It does not check the database.
 *
 * @param category - Category to test.
 * @returns `true` when the category slug is `FEATURED_CATEGORY_SLUG`.
 *
 * @example
 * isFeaturedCategory({ slug: 'featured' }); // true
 * isFeaturedCategory({ slug: 'burgers' }); // false
 */
export const isFeaturedCategory = (
  category: Pick<PublicCategory, 'slug'>,
): boolean => category.slug === FEATURED_CATEGORY_SLUG;

/**
 * Returns the featured pseudo-category from a list, or `null` when it is missing.
 *
 * Relies on the `'featured'` slug seeded in the database; when the list does not
 * include it, callers should fall back to another category or hide the section.
 *
 * @param categories - Categories to search.
 * @returns The featured category, or `null` when none matches.
 *
 * @example
 * const featured = findFeaturedCategory(categories);
 *
 * if (!featured) console.warn('Featured category is not seeded');
 */
export const findFeaturedCategory = (
  categories: readonly PublicCategory[],
): PublicCategory | null => categories.find(isFeaturedCategory) ?? null;

/**
 * Finds a category by its id or by its slug.
 *
 * The lookup is case-insensitive for slugs and lowercased ids; the value from
 * the URL is trimmed before comparing. Returns `null` when the value is empty
 * or does not match any category, so callers should handle a missing match.
 *
 * @param categories - Categories to search.
 * @param [value] - Category id or slug coming from the URL or a form, may be empty.
 * @returns The matching category, or `null` when it cannot be resolved.
 *
 * @example
 * const category = resolveCategory(categories, searchParams.category);
 *
 * if (!category) console.warn('Unknown category, showing the full menu');
 */
export const resolveCategory = (
  categories: readonly PublicCategory[],
  value?: string | null,
): PublicCategory | null => {
  if (!value) return null;

  const normalized = value.trim().toLowerCase();

  return (
    categories.find(
      (category) =>
        category.id === value ||
        category.id === normalized ||
        category.slug === normalized,
    ) ?? null
  );
};

/**
 * Returns the display name of a category, or an empty string when unknown.
 *
 * Matches by id only, unlike `resolveCategory`, which also accepts a slug. The
 * empty-string fallback keeps table and card renders safe without extra guards.
 *
 * @param categories - Categories to search.
 * @param categoryId - Category id stored on the related entity.
 * @returns The category name, or an empty string when no category has that id.
 *
 * @example
 * getCategoryName(categories, dish.categoryId); // "Burgers"
 */
export const getCategoryName = (
  categories: readonly PublicCategory[],
  categoryId: string,
): string =>
  categories.find((category) => category.id === categoryId)?.name ?? '';
