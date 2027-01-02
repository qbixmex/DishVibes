/**
 * Converts a free-form text into a URL friendly slug.
 *
 * Strips diacritics, lowercases the text, replaces every run of non
 * alphanumeric characters with a single hyphen and trims leading and trailing
 * hyphens. Only ASCII characters survive, so scripts outside the Latin
 * alphabet collapse to an empty or hyphen-only result.
 *
 * @param value - Text to convert.
 * @returns The normalized slug, which can be an empty string.
 *
 * @example
 * slugify('Café & Bakery'); // "cafe-bakery"
 * slugify('  Crème Brûlée  '); // "creme-brulee"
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
