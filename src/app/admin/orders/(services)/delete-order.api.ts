import { removeOrder } from './orders.repository';

export type DeleteOrderApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteOrderApi = async (
  orderId: string,
): DeleteOrderApiResult => {
  try {
    const deleted = await removeOrder(orderId);

    if (!deleted) {
      return {
        ok: false,
        message: 'Order not found',
        statusCode: 404,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Order deleted successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Order could not be deleted',
      statusCode: 500,
    };
  }
};
