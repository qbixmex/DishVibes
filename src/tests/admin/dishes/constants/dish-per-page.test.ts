import {
  DEFAULT_DISHES_PER_PAGE,
  getDishesPerPageOptions,
  resolveDishesPerPage,
} from '@/shared/constants/dish';

describe('Tests on the dishes per-page helpers', () => {
  test('Should offer every option for the all-categories view', () => {
    expect(getDishesPerPageOptions(false)).toEqual([
      8,
      12,
      24,
      50,
      100,
      'all',
    ]);
  });

  test('Should limit the options for a selected category', () => {
    expect(getDishesPerPageOptions(true)).toEqual([8, 12, 24, 'all']);
  });

  test('Should resolve a valid all-categories value', () => {
    expect(resolveDishesPerPage('24', false)).toBe(24);
    expect(resolveDishesPerPage('100', false)).toBe(100);
    expect(resolveDishesPerPage('all', false)).toBe('all');
    expect(resolveDishesPerPage(50, false)).toBe(50);
  });

  test('Should resolve a valid category value', () => {
    expect(resolveDishesPerPage('12', true)).toBe(12);
    expect(resolveDishesPerPage('all', true)).toBe('all');
  });

  test('Should reject options that only belong to the other view', () => {
    expect(resolveDishesPerPage('50', true)).toBe(DEFAULT_DISHES_PER_PAGE);
    expect(resolveDishesPerPage('100', true)).toBe(DEFAULT_DISHES_PER_PAGE);
    expect(resolveDishesPerPage(100, true)).toBe(DEFAULT_DISHES_PER_PAGE);
  });

  test('Should fall back to the default for invalid values', () => {
    for (const value of [undefined, null, '', 'abc', '0', '-8', '8.5', 0, 0.5]) {
      expect(resolveDishesPerPage(value, false)).toBe(DEFAULT_DISHES_PER_PAGE);
    }
  });

  test('Should trim and lowercase string values', () => {
    expect(resolveDishesPerPage('  ALL  ', false)).toBe('all');
    expect(resolveDishesPerPage(' 12 ', true)).toBe(12);
  });
});
