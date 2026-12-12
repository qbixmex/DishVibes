import { cacheLife, cacheTag } from 'next/cache';
import { fetchOrdersApi } from './fetch-orders.api';
import { ORDERS_CACHE_TAG } from './cache-tags';
import type { OrderSummary } from './fetch-orders.api';

export type CacheInput = Readonly<{
  searchTerm?: string;
  status?: string;
  page?: number;
  take?: number | 'all';
}>;

export type { OrderSummary };

export type OrdersSnapshot = {
  ok: boolean;
  message: string;
  orders: OrderSummary[] | null;
  pagination: {
    currentPage: number;
    totalPages: number;
  } | null;
  total: number | null;
  /**
   * Timestamp of this cached snapshot, used to detect recently created rows.
   * It is read inside the cache scope so it stays stable while the entry is
   * reused and refreshes together with the data when the tag is invalidated.
   */
  renderedAt: number;
};

export type ResponseFetchAction = Promise<OrdersSnapshot>;

export const fetchOrdersCached = async ({
  searchTerm,
  status,
  page,
  take,
}: CacheInput): Promise<OrdersSnapshot> => {
  'use cache';

  cacheLife('max');
  cacheTag(ORDERS_CACHE_TAG);

  const ordersApi = await fetchOrdersApi({ searchTerm, status, page, take });

  return {
    ...ordersApi,
    renderedAt: Date.now(),
  };
};
