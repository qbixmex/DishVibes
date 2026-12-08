'use server';

import { fetchDishesCached } from '../(services)';
import type {
  DishWithCategory,
  ResponseFetchAction,
} from '../(services)/fetch-dishes-cached';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
  categoryId?: string;
  featured?: boolean;
}>;

export type { DishWithCategory, ResponseFetchAction };

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchDishesAction = async (
  options?: Options,
): ResponseFetchAction => {
  const { searchTerm, categoryId, featured, page, take } = options ?? {};

  return fetchDishesCached({
    searchTerm,
    categoryId,
    featured,
    page,
    take,
  });
};
