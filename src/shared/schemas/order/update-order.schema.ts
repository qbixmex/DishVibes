import z from 'zod';
import {
  FULFILLMENT_TYPES,
  MAX_QUANTITY,
  MIN_QUANTITY,
  ORDER_STATUS_OPTIONS,
} from '@/shared/constants/order';

const orderLineSchema = z
  .object({
    lineId: z.string().trim().optional(),
    dishId: z.string().trim().min(1).nullish(),
    quantity: z
      .number('Quantity must be a valid number')
      .int('Quantity must be a whole number')
      .min(MIN_QUANTITY, `Quantity must be at least ${MIN_QUANTITY}`)
      .max(MAX_QUANTITY, `Quantity must be at most ${MAX_QUANTITY}`),
  })
  .refine((line) => Boolean(line.lineId) || Boolean(line.dishId), {
    path: ['dishId'],
    message: 'Each order line needs a dish',
  });

export const updateOrderSchema = z
  .object({
    customerName: z
      .string('Name must be a valid string')
      .trim()
      .min(3, 'Name must be at least 3 characters length')
      .max(100, 'Name must be less than 100 characters'),
    customerPhone: z
      .string('Phone must be a valid string')
      .trim()
      .min(10, 'Phone must be at least 10 characters length')
      .max(20, 'Phone must be less than 20 characters length'),
    customerEmail: z
      .string('Email must be a valid string')
      .trim()
      .max(120, 'Email must be less than 120 characters')
      .refine(
        (value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        'Email must be a valid email address',
      ),
    fulfillment: z.enum(FULFILLMENT_TYPES, 'Choose a valid order type'),
    address: z
      .string('Address must be a valid string')
      .trim()
      .max(200, 'Address must be less than 200 characters')
      .optional(),
    notes: z
      .string('Notes must be a valid string')
      .trim()
      .max(250, 'Notes must be less than 250 characters')
      .optional(),
    lines: z
      .array(orderLineSchema)
      .min(1, 'An order must have at least one line'),
  })
  .superRefine((values, context) => {
    if (values.fulfillment === 'delivery' && !values.address?.trim()) {
      context.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'An address is required for delivery',
      });
    }
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_OPTIONS, 'Choose a valid order status'),
});

export type UpdateOrderValues = z.infer<typeof updateOrderSchema>;

export type UpdateOrderStatusValues = z.infer<typeof updateOrderStatusSchema>;
