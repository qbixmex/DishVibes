import type { FC } from 'react';
import { redirect } from 'next/navigation';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { isOrderEditable } from '@/shared/constants/order';
import { fetchOrderAction } from '../../(actions)';
import { findOrderDishOptions } from '../../(services)';
import { EditOrderForm } from './edit-order-form';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const EditOrderView: FC<Props> = async ({ params }) => {
  const orderId = (await params).id;
  const [response, dishOptions] = await Promise.all([
    fetchOrderAction(orderId),
    findOrderDishOptions(),
  ]);

  if (!response.ok || !response.order) {
    redirect(
      `${ADMIN_ROUTES.ORDERS}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const order = response.order;

  if (!isOrderEditable(order.status)) {
    redirect(
      `${ADMIN_ROUTES.ORDERS_SHOW(order.id)}?error=${encodeURIComponent(
        'Completed or cancelled orders cannot be edited',
      )}`,
    );
  }

  return <EditOrderForm order={order} dishOptions={dishOptions} />;
};
