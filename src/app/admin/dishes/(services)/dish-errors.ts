import { getUniqueConstraintFields } from '@/lib/prisma-errors';

export const getDishUniqueConstraintMessage = (error: unknown): string => {
  const fields = getUniqueConstraintFields(error);

  if (fields.some((field) => field.includes('slug'))) {
    return 'A dish with this slug already exists';
  }

  if (fields.some((field) => field.includes('name'))) {
    return 'A dish with this name already exists';
  }

  return 'A dish with these values already exists';
};
