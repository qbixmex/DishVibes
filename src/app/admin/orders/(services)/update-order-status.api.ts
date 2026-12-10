import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { isOrderEditable, isOrderStatus } from '@/shared/constants/order';
import type { OrderDetails } from '@/shared/interfaces/order.interface';
import {
  findOrderById,
  updateOrderStatusRecord,
} from './orders.repository';

export type UpdateOrderStatusApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  order: OrderDetails | null;
}>;

const orderNotFound = (): Awaited<UpdateOrderStatusApiResult> => ({
  ok: false,
  message: 'Order not found',
  statusCode: 404,
  order: null,
});

export const updateOrderStatusApi = async (
  orderId: string,
  status: string,
): UpdateOrderStatusApiResult => {
  try {
    if (status === 'pending' || !isOrderStatus(status)) {
      return {
        ok: false,
        message: 'Choose a valid order status',
        statusCode: 400,
        order: null,
      };
    }

    const current = await findOrderById(orderId);

    if (!current) return orderNotFound();

    if (!isOrderEditable(current.status)) {
      return {
        ok: false,
        message: 'Completed or cancelled orders cannot be updated',
        statusCode: 409,
        order: null,
      };
    }

    const order = await updateOrderStatusRecord(orderId, status);

    if (!order) return orderNotFound();

    return {
      ok: true,
      statusCode: 200,
      message: 'Order status updated successfully',
      order,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2025')) return orderNotFound();

    return {
      ok: false,
      message: 'Order status could not be updated',
      statusCode: 500,
      order: null,
    };
  }
};
