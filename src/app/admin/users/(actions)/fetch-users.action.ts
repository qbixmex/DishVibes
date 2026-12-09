'use server';

import { fetchUsersCached } from '../(services)';
import type { User, ResponseFetchAction } from '../(services)';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
}>;

export type { User, ResponseFetchAction };

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchUsersAction = async (
  options?: Options,
): ResponseFetchAction => {
  const { searchTerm, page, take } = options ?? {};

  return fetchUsersCached({ searchTerm, page, take });
};
