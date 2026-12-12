'use server';

import { updateTag } from 'next/cache';
import { updateOrderSchema } from '@/shared/schemas';
import type { OrderDetails } from '@/shared/interfaces/order.interface';
import {
  ORDERS_CACHE_TAG,
  orderCacheTag,
  updateOrderApi,
} from '../(services)';

export type ResponseUpdateOrderAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  order: OrderDetails | null;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateOrderAction = async (
  orderId: string,
  input: unknown,
): ResponseUpdateOrderAction => {
  const validation = updateOrderSchema.safeParse(input);

  if (!validation.success) {
    return {
      ok: false,
      message:
        validation.error.issues[0]?.message ?? 'Invalid order data',
      statusCode: 400,
      order: null,
    };
  }

  const result = await updateOrderApi(orderId, {
    customerName: validation.data.customerName,
    customerPhone: validation.data.customerPhone,
    customerEmail: validation.data.customerEmail.trim() || null,
    fulfillment: validation.data.fulfillment,
    address:
      validation.data.fulfillment === 'delivery'
        ? validation.data.address?.trim() || null
        : null,
    notes: validation.data.notes?.trim() || null,
    lines: validation.data.lines.map((line) => ({
      lineId: line.lineId,
      dishId: line.dishId ?? null,
      quantity: line.quantity,
    })),
  });

  if (result.ok) {
    updateTag(ORDERS_CACHE_TAG);
    updateTag(orderCacheTag(orderId));
  }

  return result;
};
