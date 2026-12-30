import z from 'zod';

export const loginSchema = z.object({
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
    .max(128, 'Password must be less than 128 characters'),
});

export type LoginValues = z.infer<typeof loginSchema>;
