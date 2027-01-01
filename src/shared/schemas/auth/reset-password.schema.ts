import z from 'zod';
import { isCommonPassword } from '@/shared/constants/common-passwords';

export const resetPasswordSchema = z
  .object({
    password: z
      .string('Password must be a valid text')
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be less than 128 characters')
      .refine((value) => !isCommonPassword(value), 'Password is too common'),
    confirmPassword: z
      .string('Password confirmation must be a valid text')
      .min(1, 'Password confirmation is required')
      .min(8, 'Password confirmation must be at least 8 characters')
      .max(128, 'Password confirmation must be less than 128 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
