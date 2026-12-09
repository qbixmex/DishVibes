/**
 * Converts a free-form text into a URL friendly slug.
 *
 * ```ts
 * slugify('Café & Bakery'); // "cafe-bakery"
 * ```
 */
export const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
