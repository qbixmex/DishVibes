'use server';

import { fetchCategoryCached } from '../(services)';
import type { ResponseFetchAction } from '../(services)/fetch-category-cached';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchCategoryAction = async (id: string): ResponseFetchAction => {
  return fetchCategoryCached({ id });
};
