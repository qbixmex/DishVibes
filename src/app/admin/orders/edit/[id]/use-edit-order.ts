'use client';

import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import type { z } from 'zod';
import { updateOrderSchema } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { OrderDetails } from '@/shared/interfaces/order.interface';
import { updateOrderAction } from '../../(actions)';

export type EditOrderFormInput = z.input<typeof updateOrderSchema>;
export type EditOrderFormValues = z.output<typeof updateOrderSchema>;

export const getEditOrderDefaultValues = (
  order: OrderDetails,
): EditOrderFormInput => ({
  customerName: order.customerName,
  customerPhone: order.customerPhone,
  customerEmail: order.customerEmail ?? '',
  fulfillment: order.fulfillment,
  address: order.address ?? '',
  notes: order.notes ?? '',
  lines: order.items.map((item) => ({
    lineId: item.id,
    dishId: item.dishId,
    quantity: item.quantity,
  })),
});

export const useEditOrder = (order: OrderDetails) => {
  const router = useRouter();

  const form = useForm<EditOrderFormInput, unknown, EditOrderFormValues>({
    resolver: zodResolver(updateOrderSchema),
    defaultValues: getEditOrderDefaultValues(order),
  });

  const fieldArray = useFieldArray({
    control: form.control,
    name: 'lines',
  });

  const onSubmit = async (values: EditOrderFormValues) => {
    try {
      const response = await updateOrderAction(order.id, values);

      if (!response.ok) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      router.replace(ADMIN_ROUTES.ORDERS_SHOW(order.id));
      router.refresh();
    } catch {
      toast.error('The order could not be updated');
    }
  };

  return {
    form,
    fieldArray,
    onSubmit,
    router,
  };
};
