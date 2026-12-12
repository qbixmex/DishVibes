'use server';

import { fetchOrdersCached } from '../(services)';
import type { OrderSummary, OrdersSnapshot } from '../(services)';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
  status?: string;
}>;

export type ResponseFetchAction = Promise<OrdersSnapshot>;

export type { OrderSummary };

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchOrdersAction = async (
  options?: Options,
): ResponseFetchAction => {
  const { searchTerm, status, page, take } = options ?? {};

  return fetchOrdersCached({ searchTerm, status, page, take });
};
