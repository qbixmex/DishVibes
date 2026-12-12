import type { OrderDetails } from '@/shared/interfaces/order.interface';
import { findOrderById } from './orders.repository';

export type FetchOrderApiResult = Promise<{
  ok: boolean;
  message: string;
  order: OrderDetails | null;
}>;

export const fetchOrderApi = async (
  id: string,
): Promise<FetchOrderApiResult> => {
  try {
    const order = await findOrderById(id);

    if (!order) {
      return {
        ok: false,
        message: `Order with id "${id}" was not found`,
        order: null,
      };
    }

    return {
      ok: true,
      message: 'Order fetched successfully',
      order,
    };
  } catch {
    return {
      ok: false,
      message: 'Order could not be fetched',
      order: null,
    };
  }
};
