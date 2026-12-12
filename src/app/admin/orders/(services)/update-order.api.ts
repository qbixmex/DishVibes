import { calculateOrderTotals } from '@/lib/utils';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import {
  isOrderEditable,
  MAX_QUANTITY,
  MIN_QUANTITY,
  PROMO_CODES,
} from '@/shared/constants/order';
import type {
  FulfillmentType,
  OrderDetails,
} from '@/shared/interfaces/order.interface';
import { getOrderUniqueConstraintMessage } from './order-errors';
import {
  findDishSnapshotsByIds,
  findOrderById,
  updateOrderRecord,
  type UpdateOrderLineRecord,
} from './orders.repository';

export type UpdateOrderLineInput = Readonly<{
  lineId?: string;
  dishId?: string | null;
  quantity: number;
}>;

export type UpdateOrderApiInput = Readonly<{
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillment: FulfillmentType;
  address: string | null;
  notes: string | null;
  lines: UpdateOrderLineInput[];
}>;

export type UpdateOrderApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  order: OrderDetails | null;
}>;

const orderNotFound = (): Awaited<UpdateOrderApiResult> => ({
  ok: false,
  message: 'Order not found',
  statusCode: 404,
  order: null,
});

const invalidLine = (message: string): Awaited<UpdateOrderApiResult> => ({
  ok: false,
  message,
  statusCode: 400,
  order: null,
});

const isValidQuantity = (quantity: number): boolean =>
  Number.isInteger(quantity) &&
  quantity >= MIN_QUANTITY &&
  quantity <= MAX_QUANTITY;

export const updateOrderApi = async (
  orderId: string,
  input: UpdateOrderApiInput,
): UpdateOrderApiResult => {
  try {
    const current = await findOrderById(orderId);

    if (!current) return orderNotFound();

    if (!isOrderEditable(current.status)) {
      return {
        ok: false,
        message: 'Completed or cancelled orders cannot be edited',
        statusCode: 409,
        order: null,
      };
    }

    if (input.lines.length === 0) {
      return invalidLine('An order must have at least one line');
    }

    const currentItemById = new Map(
      current.items.map((item) => [item.id, item] as const),
    );
    const seenLineIds = new Set<string>();
    const dishIds = new Set<string>();

    for (const line of input.lines) {
      if (!isValidQuantity(line.quantity)) {
        return invalidLine('One of the order lines has an invalid quantity');
      }

      if (line.lineId) {
        const currentItem = currentItemById.get(line.lineId);

        if (!currentItem || seenLineIds.has(line.lineId)) {
          return invalidLine('One of the order lines no longer exists');
        }

        seenLineIds.add(line.lineId);

        if (currentItem.dishId) dishIds.add(currentItem.dishId);
      } else if (line.dishId) {
        dishIds.add(line.dishId);
      } else {
        return invalidLine('Choose a dish for every new order line');
      }
    }

    const dishes = await findDishSnapshotsByIds([...dishIds]);
    const dishById = new Map(dishes.map((dish) => [dish.id, dish] as const));
    const lines: UpdateOrderLineRecord[] = [];
    let subtotal = 0;

    for (const line of input.lines) {
      if (line.lineId) {
        const currentItem = currentItemById.get(line.lineId);

        if (!currentItem) {
          return invalidLine('One of the order lines no longer exists');
        }

        const dish = currentItem.dishId
          ? dishById.get(currentItem.dishId)
          : undefined;
        const unitPrice = dish?.price ?? currentItem.unitPrice;
        const dishName = dish?.name ?? currentItem.dishName;

        subtotal += unitPrice * line.quantity;

        lines.push({
          dishId: currentItem.dishId,
          dishName,
          unitPrice,
          quantity: line.quantity,
          specialInstructions: currentItem.specialInstructions,
          position: lines.length + 1,
        });

        continue;
      }

      const dish = line.dishId ? dishById.get(line.dishId) : undefined;

      if (!dish || !dish.isActive) {
        return invalidLine('One of the selected dishes is not available');
      }

      subtotal += dish.price * line.quantity;

      lines.push({
        dishId: dish.id,
        dishName: dish.name,
        unitPrice: dish.price,
        quantity: line.quantity,
        specialInstructions: '',
        position: lines.length + 1,
      });
    }

    const promoCode =
      current.promoCode && current.promoCode in PROMO_CODES
        ? current.promoCode
        : null;
    const totals = calculateOrderTotals(subtotal, promoCode);

    const order = await updateOrderRecord(orderId, {
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      fulfillment: input.fulfillment,
      address: input.address,
      notes: input.notes,
      promoCode,
      totals,
      lines,
    });

    if (!order) return orderNotFound();

    return {
      ok: true,
      statusCode: 200,
      message: 'Order updated successfully',
      order,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2025')) return orderNotFound();

    if (isPrismaErrorCode(error, 'P2002')) {
      return {
        ok: false,
        message: getOrderUniqueConstraintMessage(error),
        statusCode: 409,
        order: null,
      };
    }

    return {
      ok: false,
      message: 'Order could not be updated',
      statusCode: 500,
      order: null,
    };
  }
};
