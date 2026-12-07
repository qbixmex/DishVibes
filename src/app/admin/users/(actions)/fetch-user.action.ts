'use server';

import { fetchUserCached } from '../(services)/fetch-user-cached';
import type { ResponseFetchAction } from '../(services)/fetch-user-cached';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchUserAction = async (id: string): ResponseFetchAction => {
  return fetchUserCached({ id });
};
