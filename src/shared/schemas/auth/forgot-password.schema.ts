import z from 'zod';

export const forgotPasswordSchema = z.object({
  email: z
    .string('Email must be a valid text')
    .trim()
    .min(1, 'Email is required')
    .max(120, 'Email must be less than 120 characters')
    .pipe(z.email('Email must be a valid email address')),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
