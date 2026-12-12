import { cacheLife, cacheTag } from 'next/cache';
import { fetchOrderApi } from './fetch-order.api';
import { ORDERS_CACHE_TAG, orderCacheTag } from './cache-tags';
import type { OrderDetails } from '@/shared/interfaces/order.interface';

export type CacheInput = Readonly<{ id: string }>;

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  order: OrderDetails | null;
}>;

export const fetchOrderCached = async ({
  id,
}: CacheInput): ResponseFetchAction => {
  'use cache';

  cacheLife('max');
  cacheTag(ORDERS_CACHE_TAG);
  cacheTag(orderCacheTag(id));

  return fetchOrderApi(id);
};
