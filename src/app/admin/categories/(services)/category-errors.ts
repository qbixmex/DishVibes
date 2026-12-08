import { getUniqueConstraintFields } from '@/lib/prisma-errors';

export const getCategoryUniqueConstraintMessage = (error: unknown): string => {
  const fields = getUniqueConstraintFields(error);

  if (fields.some((field) => field.includes('slug'))) {
    return 'A category with this slug already exists';
  }

  if (fields.some((field) => field.includes('name'))) {
    return 'A category with this name already exists';
  }

  return 'A category with these values already exists';
};
