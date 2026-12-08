'use server';

import { fetchNextSortOrder } from '../(services)';

/**
 * Returns the next free position inside a category. The caller is the admin
 * dish form, which uses it to prefill the sort order when the category changes.
 *
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchNextDishSortOrderAction = async (
  categoryId: string,
): Promise<number> => {
  if (!categoryId) return 1;

  return fetchNextSortOrder(categoryId);
};
