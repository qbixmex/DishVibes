import z from 'zod';
import { isCommonPassword } from '@/shared/constants/common-passwords';

export const signupSchema = z
  .object({
    fullName: z
      .string('Full name must be a valid text')
      .trim()
      .min(1, 'Full name is required')
      .min(3, 'Full name must be at least 3 characters')
      .max(50, 'Full name must be less than 50 characters'),
    email: z
      .string('Email must be a valid text')
      .trim()
      .min(1, 'Email is required')
      .max(120, 'Email must be less than 120 characters')
      .pipe(z.email('Email must be a valid email address')),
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

export type SignupValues = z.infer<typeof signupSchema>;
