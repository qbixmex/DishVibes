import {
  CATEGORIES_CACHE_TAG,
  categoryCacheTag,
} from '@/app/admin/categories/(services)/cache-tags';

describe('Tests on categories cache tags', () => {
  test('Should expose the categories list cache tag', () => {
    expect(CATEGORIES_CACHE_TAG).toBe('admin-categories');
  });

  test('Should build a per-category cache tag', () => {
    expect(categoryCacheTag('cat_0001')).toBe('admin-category-cat_0001');
    expect(categoryCacheTag('cat_0002')).toBe('admin-category-cat_0002');
  });
});
