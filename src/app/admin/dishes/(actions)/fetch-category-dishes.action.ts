'use server';

import { fetchCategoryDishesCached } from '../(services)';
import type { ResponseFetchCategoryDishes } from '../(services)/fetch-category-dishes-cached';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchCategoryDishesAction = async (
  categoryId: string,
): ResponseFetchCategoryDishes => {
  return fetchCategoryDishesCached(categoryId);
};
