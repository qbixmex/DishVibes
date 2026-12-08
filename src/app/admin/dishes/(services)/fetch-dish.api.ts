import type { Dish } from '@/shared/interfaces/dish.interface';
import { findDishById } from './dishes.repository';

export type FetchDishApiResult = Promise<{
  ok: boolean;
  message: string;
  dish: Dish | null;
}>;

export const fetchDishApi = async (id: string): FetchDishApiResult => {
  try {
    const dish = await findDishById(id);

    if (!dish) {
      return {
        ok: false,
        message: `Dish with id "${id}" was not found`,
        dish: null,
      };
    }

    return {
      ok: true,
      message: 'Dish fetched successfully',
      dish,
    };
  } catch {
    return {
      ok: false,
      message: 'Dish could not be fetched',
      dish: null,
    };
  }
};
