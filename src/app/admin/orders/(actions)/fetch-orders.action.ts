'use server';

import { fetchOrdersCached } from '../(services)';
import type { OrderSummary } from '../(services)/fetch-orders-cached';

type Options = Readonly<{
  page?: number;
  take?: number | 'all';
  searchTerm?: string;
  status?: string;
}>;

type CachedResponse = Awaited<ReturnType<typeof fetchOrdersCached>>;

export type ResponseFetchAction = Promise<
  CachedResponse & {
    /** Timestamp of this call, used to detect recently created rows. */
    renderedAt: number;
  }
>;

export type { OrderSummary };

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const fetchOrdersAction = async (
  options?: Options,
): ResponseFetchAction => {
  const { searchTerm, status, page, take } = options ?? {};
  const result = await fetchOrdersCached({ searchTerm, status, page, take });

  return {
    ...result,
    renderedAt: Date.now(),
  };
};
