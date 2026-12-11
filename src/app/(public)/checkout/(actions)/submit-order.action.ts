'use server';

import { updateTag } from 'next/cache';
import { after } from 'next/server';
import { calculateOrderTotals } from '@/lib/utils';
import { notifyNewOrder } from '@/lib/notify-new-order';
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  PROMO_CODES,
} from '@/shared/constants/order';
import { ORDERS_CACHE_TAG } from '@/shared/constants/cache-tags';
import type { OrderTotals } from '@/shared/interfaces/order.interface';
import { findPublicDishesByIds } from '@/app/(public)/(services)/dishes.repository';
import { insertOrder } from '@/app/(public)/(services)/orders.repository';
import { checkoutSchema, type CheckoutValues } from '../(components)/checkout-schema';

export type SubmitOrderLine = {
  dishId: string;
  quantity: number;
  specialInstructions: string;
};

export type SubmitOrderInput = {
  customer: CheckoutValues;
  lines: SubmitOrderLine[];
  promoCode: string | null;
};

export type SubmitOrderResult = {
  success: boolean;
  error: string | null;
  orderNumber: string | null;
  totals: OrderTotals | null;
};

const failure = (error: string): SubmitOrderResult => ({
  success: false,
  error,
  orderNumber: null,
  totals: null,
});

export const submitOrderAction = async (
  input: SubmitOrderInput,
): Promise<SubmitOrderResult> => {
  const validation = checkoutSchema.safeParse(input.customer);

  if (!validation.success) {
    return failure(validation.error.issues[0].message);
  }

  if (input.lines.length === 0) {
    return failure('Your order is empty');
  }

  const promoCode = input.promoCode?.trim().toUpperCase() || null;

  if (promoCode && !(promoCode in PROMO_CODES)) {
    return failure('That promo code is not valid');
  }

  // Prices always come from the database, never from the client.
  let menuDishes: Awaited<ReturnType<typeof findPublicDishesByIds>>;

  try {
    menuDishes = await findPublicDishesByIds(
      input.lines.map((line) => line.dishId),
    );
  } catch {
    return failure('Your order could not be placed. Please try again.');
  }

  const dishById = new Map(menuDishes.map((dish) => [dish.id, dish] as const));
  const lines: {
    dishId: string;
    dishName: string;
    unitPrice: number;
    quantity: number;
    specialInstructions: string;
    position: number;
  }[] = [];
  let subtotal = 0;

  for (const [index, line] of input.lines.entries()) {
    if (
      !Number.isInteger(line.quantity) ||
      line.quantity < MIN_QUANTITY ||
      line.quantity > MAX_QUANTITY
    ) {
      return failure('One of the order lines has an invalid quantity');
    }

    const dish = dishById.get(line.dishId);

    if (!dish) {
      return failure('One of the dishes in your order is no longer available');
    }

    subtotal += dish.price * line.quantity;

    lines.push({
      dishId: dish.id,
      dishName: dish.name,
      unitPrice: dish.price,
      quantity: line.quantity,
      specialInstructions: line.specialInstructions,
      position: index + 1,
    });
  }

  const totals = calculateOrderTotals(subtotal, promoCode);

  try {
    const order = await insertOrder({
      customerName: validation.data.name,
      customerPhone: validation.data.phone,
      customerEmail: validation.data.email || null,
      fulfillment: validation.data.fulfillment,
      address:
        validation.data.fulfillment === 'delivery'
          ? validation.data.address || null
          : null,
      notes: validation.data.notes || null,
      promoCode,
      totals,
      lines,
    });

    try {
      updateTag(ORDERS_CACHE_TAG);
    } catch {
      // Cache invalidation must never turn a persisted order into a failure.
    }

    try {
      after(() =>
        notifyNewOrder({
          id: order.id,
          orderNumber: order.orderNumber,
        }),
      );
    } catch {
      // Notification scheduling must never turn a persisted order into a failure.
    }

    return {
      success: true,
      error: null,
      orderNumber: order.orderNumber,
      totals,
    };
  } catch {
    return failure('Your order could not be placed. Please try again.');
  }
};
