import {
  fetchPublicDishBySlug,
  fetchPublicDishSlugs,
} from '../../../(services)';
import type { PublicDish } from '@/shared/interfaces/dish.interface';

export type GetDishBySlugResult = {
  success: boolean;
  dish: PublicDish | null;
  error: null | string;
}

export const getDishSlugs = async (): Promise<string[]> => {
  return fetchPublicDishSlugs();
};

export const getDishBySlug = async (slug: string): Promise<GetDishBySlugResult> => {
  const dish = await fetchPublicDishBySlug(slug);

  if (!dish) {
    return {
      success: false,
      dish: null,
      error: `Dish with slug [${slug}] not found`,
    };
  }

  return {
    success: true,
    dish,
    error: null,
  };
};
