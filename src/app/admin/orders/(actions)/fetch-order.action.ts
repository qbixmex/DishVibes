'use server';

import { fetchOrderCached } from '../(services)';
import type { ResponseFetchAction } from '../(services)/fetch-order-cached';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchOrderAction = async (id: string): ResponseFetchAction => {
  return fetchOrderCached({ id });
};
