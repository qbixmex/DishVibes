import type { PublicCategory } from '@/shared/interfaces/category.interface';

/**
 * Slug of the pseudo-category whose dishes are the featured ones. It is a
 * regular database row seeded by `prisma/seed.ts`.
 */
export const FEATURED_CATEGORY_SLUG = 'featured';

export const isFeaturedCategory = (
  category: Pick<PublicCategory, 'slug'>,
): boolean => category.slug === FEATURED_CATEGORY_SLUG;

/** Returns the featured pseudo-category, or `null` when it does not exist. */
export const findFeaturedCategory = (
  categories: readonly PublicCategory[],
): PublicCategory | null => categories.find(isFeaturedCategory) ?? null;

/**
 * Finds a category by its id or by its slug. Returns `null` when the value is
 * empty or does not match any category.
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

/** Returns the display name of a category, or an empty string when unknown. */
export const getCategoryName = (
  categories: readonly PublicCategory[],
  categoryId: string,
): string =>
  categories.find((category) => category.id === categoryId)?.name ?? '';
