import {
  DISHES_CACHE_TAG,
  dishCacheTag,
} from '@/app/admin/dishes/(services)/cache-tags';

describe('Tests on dishes cache tags', () => {
  test('Should expose the dishes list cache tag', () => {
    expect(DISHES_CACHE_TAG).toBe('admin-dishes');
  });

  test('Should build a per-dish cache tag', () => {
    expect(dishCacheTag('dish_0001')).toBe('admin-dish-dish_0001');
    expect(dishCacheTag('dish_0002')).toBe('admin-dish-dish_0002');
  });

  test('Should keep per-dish tags distinct from the list tag', () => {
    expect(dishCacheTag(DISHES_CACHE_TAG)).not.toBe(DISHES_CACHE_TAG);
  });
});
