import type { DishWithCategory } from '@/shared/interfaces/dish.interface';
import { findDishesByCategory } from './dishes.repository';

export type FetchCategoryDishesApiResult = Promise<{
  ok: boolean;
  message: string;
  dishes: DishWithCategory[] | null;
}>;

export const fetchCategoryDishesApi = async (
  categoryId: string,
): FetchCategoryDishesApiResult => {
  if (!categoryId) {
    return {
      ok: false,
      message: 'Category is required',
      dishes: null,
    };
  }

  try {
    const dishes = await findDishesByCategory(categoryId);

    return {
      ok: true,
      message: 'Category dishes fetched successfully',
      dishes,
    };
  } catch {
    return {
      ok: false,
      message: 'Category dishes could not be fetched',
      dishes: null,
    };
  }
};
