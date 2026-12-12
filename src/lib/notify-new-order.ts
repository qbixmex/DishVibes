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
 * Pushes a new order to the Pusher channel the admin panel listens to, so it
 * can react without polling. The order is already persisted at this point, so
 * a failed notification must never turn a successful checkout into an error.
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
