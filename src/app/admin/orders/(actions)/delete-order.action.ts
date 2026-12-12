'use server';

import { updateTag } from 'next/cache';
import {
  ORDERS_CACHE_TAG,
  deleteOrderApi,
  orderCacheTag,
} from '../(services)';

export type ResponseDeleteOrderAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteOrderAction = async (
  orderId: string,
): ResponseDeleteOrderAction => {
  const result = await deleteOrderApi(orderId);

  if (result.ok) {
    updateTag(ORDERS_CACHE_TAG);
    updateTag(orderCacheTag(orderId));
  }

  return result;
};
