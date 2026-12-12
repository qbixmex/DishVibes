import { getUniqueConstraintFields } from '@/lib/prisma-errors';

export const getOrderUniqueConstraintMessage = (error: unknown): string => {
  const fields = getUniqueConstraintFields(error);

  if (fields.some((field) => field.includes('orderNumber'))) {
    return 'An order with this number already exists';
  }

  return 'An order with these values already exists';
};
