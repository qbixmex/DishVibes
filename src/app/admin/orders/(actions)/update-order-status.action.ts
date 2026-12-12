'use server';

import { updateTag } from 'next/cache';
import { updateOrderStatusSchema } from '@/shared/schemas';
import type { OrderDetails } from '@/shared/interfaces/order.interface';
import {
  ORDERS_CACHE_TAG,
  orderCacheTag,
  updateOrderStatusApi,
} from '../(services)';

export type ResponseUpdateOrderStatusAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  order: OrderDetails | null;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateOrderStatusAction = async (
  orderId: string,
  status: string,
): ResponseUpdateOrderStatusAction => {
  const validation = updateOrderStatusSchema.safeParse({ status });

  if (!validation.success) {
    return {
      ok: false,
      message:
        validation.error.issues[0]?.message ?? 'Invalid order status',
      statusCode: 400,
      order: null,
    };
  }

  const result = await updateOrderStatusApi(
    orderId,
    validation.data.status,
  );

  if (result.ok) {
    updateTag(ORDERS_CACHE_TAG);
    updateTag(orderCacheTag(orderId));
  }

  return result;
};
