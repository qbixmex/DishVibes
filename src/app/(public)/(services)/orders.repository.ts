import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import type {
  FulfillmentType,
  OrderTotals,
} from '@/shared/interfaces/order.interface';

export type CreateOrderLineRecord = Readonly<{
  dishId: string;
  dishName: string;
  unitPrice: number;
  quantity: number;
  specialInstructions: string;
  position: number;
}>;

export type CreateOrderRecord = Readonly<{
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillment: FulfillmentType;
  address: string | null;
  notes: string | null;
  promoCode: string | null;
  totals: OrderTotals;
  lines: CreateOrderLineRecord[];
}>;

export type CreatedOrder = Readonly<{
  id: string;
  orderNumber: string;
}>;

const ORDER_NUMBER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ORDER_NUMBER_ATTEMPTS = 5;

const createOrderNumber = (): string => {
  const bytes = randomBytes(6);
  let suffix = '';

  for (const byte of bytes) {
    suffix += ORDER_NUMBER_ALPHABET[byte % ORDER_NUMBER_ALPHABET.length];
  }

  return `DV-${suffix}`;
};

/**
 * Persists a customer order with a snapshot of every line. The order number is
 * retried when a collision happens so the customer always gets a unique code.
 */
export const insertOrder = async (
  data: CreateOrderRecord,
): Promise<CreatedOrder> => {
  for (let attempt = 0; attempt < ORDER_NUMBER_ATTEMPTS; attempt++) {
    try {
      return await prisma.order.create({
        data: {
          orderNumber: createOrderNumber(),
          status: 'pending',
          customerName: data.customerName.trim(),
          customerPhone: data.customerPhone.trim(),
          customerEmail: data.customerEmail?.trim() || null,
          fulfillment: data.fulfillment,
          address: data.address?.trim() || null,
          notes: data.notes?.trim() || null,
          promoCode: data.promoCode,
          subtotal: data.totals.subtotal.toFixed(2),
          discount: data.totals.discount.toFixed(2),
          tax: data.totals.tax.toFixed(2),
          total: data.totals.total.toFixed(2),
          items: {
            create: data.lines.map((line) => ({
              dishId: line.dishId,
              dishName: line.dishName.trim(),
              unitPrice: line.unitPrice.toFixed(2),
              quantity: line.quantity,
              specialInstructions: line.specialInstructions.trim(),
              position: line.position,
            })),
          },
        },
        select: { id: true, orderNumber: true },
      });
    } catch (error) {
      const canRetry =
        isPrismaErrorCode(error, 'P2002') &&
        attempt < ORDER_NUMBER_ATTEMPTS - 1;

      if (!canRetry) throw error;
    }
  }

  throw new Error('Could not generate a unique order number');
};
