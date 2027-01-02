import 'server-only';
import Pusher from 'pusher';
import {
  ORDER_NEW_EVENT,
  ORDERS_CHANNEL,
} from '@/shared/constants/orders-notifications';

export type NewOrderNotification = Readonly<{
  id: string;
  orderNumber: string;
}>;

type PusherConfig = Readonly<{
  appId: string;
  key: string;
  secret: string;
  cluster: string;
}>;

const readConfig = (): PusherConfig | null => {
  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const cluster = process.env.PUSHER_CLUSTER?.trim();

  if (!appId || !key || !secret || !cluster) return null;

  return { appId, key, secret, cluster };
};

/**
 * Pushes a new order to the Pusher channel the admin panel listens to.
 *
 * Server-only best-effort notification so the admin panel can react without
 * polling. Requires `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET` and
 * `PUSHER_CLUSTER`; when any of them is missing the function returns silently.
 * The order is already persisted at this point, so a failed notification must
 * never turn a successful checkout into an error: Pusher errors are swallowed
 * and the admin can still refresh manually.
 *
 * @param order - Minimal order payload broadcast to the admin panel (`id` and `orderNumber`).
 * @returns Resolves even when the notification could not be delivered.
 *
 * @example
 * const order = await insertOrder({ lines, fulfillment, address, notes, promoCode, totals });
 *
 * // Fire-and-forget: the order is already saved, so delivery failures are ignored.
 * await notifyNewOrder({ id: order.id, orderNumber: order.orderNumber });
 */
export const notifyNewOrder = async (
  order: NewOrderNotification,
): Promise<void> => {
  const config = readConfig();

  if (!config) return;

  try {
    const pusher = new Pusher({ ...config, useTLS: true });

    await pusher.trigger(ORDERS_CHANNEL, ORDER_NEW_EVENT, order);
  } catch {
    // Best-effort notification. The admin can still refresh manually.
  }
};
