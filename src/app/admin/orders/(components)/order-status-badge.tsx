import type { FC } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/shared/constants/order';
import type { OrderStatus } from '@/shared/interfaces/order.interface';
import styles from './order-status.module.css';

type Props = Readonly<{ status: OrderStatus }>;

export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: styles.pending,
  confirmed: styles.confirmed,
  preparing: styles.preparing,
  ready: styles.ready,
  completed: styles.completed,
  cancelled: styles.cancelled,
};

export const OrderStatusBadge: FC<Props> = ({ status }) => {
  return (
    <Badge
      variant="outline"
      className={cn(styles.badge, ORDER_STATUS_CLASSES[status])}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
};
