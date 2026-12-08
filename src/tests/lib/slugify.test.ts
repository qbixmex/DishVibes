import { slugify } from '@/lib/slugify';

describe('Tests on slugify', () => {
  test('Should lowercase the text and join words with hyphens', () => {
    expect(slugify('Top 10 Dishes')).toBe('top-10-dishes');
  });

  test('Should remove diacritics', () => {
    expect(slugify('Café & Bakery')).toBe('cafe-bakery');
    expect(slugify('Crème brûlée')).toBe('creme-brulee');
    expect(slugify('Hamburgüesas')).toBe('hamburguesas');
  });

  test('Should trim surrounding whitespace and hyphens', () => {
    expect(slugify('  Featured  ')).toBe('featured');
    expect(slugify('--pizza--')).toBe('pizza');
  });

  test('Should collapse repeated separators', () => {
    expect(slugify('pizza!!!   ---  pasta')).toBe('pizza-pasta');
  });

  test('Should return an empty string when there is nothing to slugify', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
    expect(slugify('!!!')).toBe('');
  });
});
