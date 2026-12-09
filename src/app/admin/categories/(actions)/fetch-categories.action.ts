'use server';

import { fetchCategoriesCached } from '../(services)';
import type { Category, ResponseFetchAction } from '../(services)';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
}>;

export type { Category, ResponseFetchAction };

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchCategoriesAction = async (
  options?: Options,
): ResponseFetchAction => {
  const { searchTerm, page, take } = options ?? {};

  return fetchCategoriesCached({ searchTerm, page, take });
};
