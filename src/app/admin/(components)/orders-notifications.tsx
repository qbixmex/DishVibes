'use client';

import { useEffect, useRef, type FC } from 'react';
import { useRouter } from 'next/navigation';
import Pusher from 'pusher-js';
import { toast } from 'sonner';
import {
  playNewOrderSound,
  unlockNotificationSound,
} from '@/lib/notification-sound';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import {
  ORDER_NEW_EVENT,
  ORDERS_CHANNEL,
} from '@/shared/constants/orders-notifications';

type NewOrderEvent = Readonly<{
  id: string;
  orderNumber: string;
}>;

const SUBSCRIPTION_SUCCEEDED = 'pusher:subscription_succeeded';

const isNewOrderEvent = (value: unknown): value is NewOrderEvent => {
  if (typeof value !== 'object' || value === null) return false;

  const event = value as Partial<Record<keyof NewOrderEvent, unknown>>;

  return (
    typeof event.id === 'string' &&
    event.id.length > 0 &&
    typeof event.orderNumber === 'string' &&
    event.orderNumber.length > 0
  );
};

/**
 * Keeps a Pusher WebSocket subscription open while the admin is mounted and
 * reacts to `order:new` events with a sound, a toast and a router refresh.
 */
export const OrdersNotifications: FC = () => {
  const router = useRouter();
  const subscribedOnce = useRef(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY?.trim();
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER?.trim();

    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe(ORDERS_CHANNEL);

    channel.bind(ORDER_NEW_EVENT, (payload: unknown) => {
      if (!isNewOrderEvent(payload)) return;

      playNewOrderSound();
      toast.success('New order received', {
        description: payload.orderNumber,
        action: {
          label: 'View',
          onClick: () => router.push(ADMIN_ROUTES.ORDERS_SHOW(payload.id)),
        },
        duration: 10_000,
      });
      router.refresh();
    });

    channel.bind(SUBSCRIPTION_SUCCEEDED, () => {
      // The channel re-subscribes after a reconnection. Refresh so orders
      // created while offline show up.
      if (subscribedOnce.current) {
        router.refresh();
      }

      subscribedOnce.current = true;
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(ORDERS_CHANNEL);
      pusher.disconnect();
    };
  }, [router]);

  useEffect(() => {
    const unlock = () => unlockNotificationSound();

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  return null;
};
