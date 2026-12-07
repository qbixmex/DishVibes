import { getUniqueConstraintFields } from '@/lib/prisma-errors';

export const getUserUniqueConstraintMessage = (error: unknown): string => {
  const fields = getUniqueConstraintFields(error);

  if (fields.some((field) => field.includes('username'))) {
    return 'A user with this username already exists';
  }

  return 'A user with this email already exists';
};
