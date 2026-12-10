const { mockFetchPublicDishBySlug, mockFetchPublicDishSlugs } = vi.hoisted(
  () => ({
    mockFetchPublicDishBySlug: vi.fn(),
    mockFetchPublicDishSlugs: vi.fn(),
  }),
);

vi.mock('@/app/(public)/(services)', () => ({
  fetchPublicDishBySlug: mockFetchPublicDishBySlug,
  fetchPublicDishSlugs: mockFetchPublicDishSlugs,
}));

import {
  getDishBySlug,
  getDishSlugs,
} from '@/app/(public)/menu/[slug]/(actions)/get-dish-by-slug';
import { dishes } from '@/shared/data/all-dishes';

describe('Tests on getDishBySlug() action', () => {
  const dish = dishes[0];

  beforeEach(() => {
    mockFetchPublicDishBySlug.mockImplementation(async (slug: string) =>
      slug === dish.slug ? dish : null,
    );
  });

  test('Should return the dish that matches the slug', async () => {
    const result = await getDishBySlug(dish.slug);

    expect(mockFetchPublicDishBySlug).toHaveBeenCalledWith(dish.slug);
    expect(result).toEqual({
      success: true,
      dish,
      error: null,
    });
  });

  test('Should fail with an error message when the slug does not exist', async () => {
    const result = await getDishBySlug('not-a-dish');

    expect(result).toEqual({
      success: false,
      dish: null,
      error: 'Dish with slug [not-a-dish] not found',
    });
  });

  test('Should be case sensitive when matching the slug', async () => {
    const result = await getDishBySlug(dish.slug.toUpperCase());

    expect(result.success).toBe(false);
    expect(result.dish).toBeNull();
  });
});

describe('Tests on getDishSlugs() action', () => {
  test('Should return the slug of every active dish', async () => {
    const slugs = dishes.map((dish) => dish.slug);

    mockFetchPublicDishSlugs.mockResolvedValue(slugs);

    await expect(getDishSlugs()).resolves.toEqual(slugs);
    expect(mockFetchPublicDishSlugs).toHaveBeenCalledTimes(1);
  });

  test('Should not return duplicated slugs', async () => {
    mockFetchPublicDishSlugs.mockResolvedValue(
      dishes.map((dish) => dish.slug),
    );

    const slugs = await getDishSlugs();

    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
