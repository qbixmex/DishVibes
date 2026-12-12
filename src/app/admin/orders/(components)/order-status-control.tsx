'use client';

import { useState, type FC } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
  isOrderEditable,
} from '@/shared/constants/order';
import type { OrderStatus } from '@/shared/interfaces/order.interface';
import { updateOrderStatusAction } from '../(actions)';
import { ORDER_STATUS_CLASSES, OrderStatusBadge } from './order-status-badge';
import styles from './order-status.module.css';

type Props = Readonly<{
  orderId: string;
  orderNumber?: string;
  status: OrderStatus;
}>;

export const OrderStatusControl: FC<Props> = ({
  orderId,
  orderNumber,
  status,
}) => {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(status);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOrderEditable(status)) {
    return <OrderStatusBadge status={status} />;
  }

  const handleChange = async (value: string) => {
    const nextStatus = value as OrderStatus;
    const previousStatus = currentStatus;

    setCurrentStatus(nextStatus);
    setIsSaving(true);

    try {
      const response = await updateOrderStatusAction(orderId, nextStatus);

      if (!response.ok) {
        setCurrentStatus(previousStatus);
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      router.refresh();
    } catch {
      setCurrentStatus(previousStatus);
      toast.error('The order status could not be updated');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <NativeSelect
      aria-label={`Status for order ${orderNumber ?? orderId}`}
      className={cn(styles.select, ORDER_STATUS_CLASSES[currentStatus])}
      value={currentStatus}
      disabled={isSaving}
      onChange={(event) => handleChange(event.target.value)}
    >
      <NativeSelectOption value={currentStatus}>
        {ORDER_STATUS_LABELS[currentStatus]}
      </NativeSelectOption>
      {ORDER_STATUS_OPTIONS.filter(
        (option) => option !== currentStatus,
      ).map((option) => (
        <NativeSelectOption key={option} value={option}>
          {ORDER_STATUS_LABELS[option]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
};
