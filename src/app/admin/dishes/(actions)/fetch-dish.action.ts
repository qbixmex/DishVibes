'use server';

import { fetchDishCached } from '../(services)';
import type { ResponseFetchAction } from '../(services)/fetch-dish-cached';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchDishAction = async (id: string): ResponseFetchAction => {
  return fetchDishCached({ id });
};
