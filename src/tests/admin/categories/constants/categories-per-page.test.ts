import {
  DEFAULT_CATEGORIES_PER_PAGE,
  getCategoriesPerPageOptions,
  resolveCategoriesPerPage,
} from '@/shared/constants/category';

describe('Tests on the categories per-page helpers', () => {
  test('Should offer every page size option', () => {
    expect(getCategoriesPerPageOptions()).toEqual([
      12,
      24,
      50,
      100,
      'all',
    ]);
  });

  test('Should default to 12 per page', () => {
    expect(DEFAULT_CATEGORIES_PER_PAGE).toBe(12);
  });

  test('Should resolve valid values', () => {
    expect(resolveCategoriesPerPage('12')).toBe(12);
    expect(resolveCategoriesPerPage('100')).toBe(100);
    expect(resolveCategoriesPerPage('all')).toBe('all');
    expect(resolveCategoriesPerPage(50)).toBe(50);
  });

  test('Should fall back to the default for invalid values', () => {
    for (const value of [undefined, null, '', 'abc', '0', '-8', '8.5', 0, 0.5]) {
      expect(resolveCategoriesPerPage(value)).toBe(
        DEFAULT_CATEGORIES_PER_PAGE,
      );
    }
  });

  test('Should reject sizes that are not offered', () => {
    expect(resolveCategoriesPerPage('8')).toBe(DEFAULT_CATEGORIES_PER_PAGE);
    expect(resolveCategoriesPerPage('16')).toBe(DEFAULT_CATEGORIES_PER_PAGE);
    expect(resolveCategoriesPerPage(8)).toBe(DEFAULT_CATEGORIES_PER_PAGE);
  });

  test('Should trim and lowercase string values', () => {
    expect(resolveCategoriesPerPage('  ALL  ')).toBe('all');
    expect(resolveCategoriesPerPage(' 24 ')).toBe(24);
  });
});
