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

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  orders: OrderSummary[] | null;
  pagination: {
    currentPage: number;
    totalPages: number;
  } | null;
  total: number | null;
}>;

export const fetchOrdersCached = async ({
  searchTerm,
  status,
  page,
  take,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(ORDERS_CACHE_TAG);

  return fetchOrdersApi({ searchTerm, status, page, take });
};
