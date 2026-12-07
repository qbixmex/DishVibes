import z from 'zod';

export const editUserSchema = z
  .object({
    name: z
      .string('Name must be a valid text')
      .trim()
      .min(3, 'Name must be at least 3 characters')
      .max(50, 'Name must be less than 50 characters'),
    username: z
      .string('Username must be a valid text')
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(100, 'Username must be less than 100 characters'),
    email: z
      .string('Email must be a valid text')
      .trim()
      .min(1, 'Email is required')
      .max(120, 'Email must be less than 120 characters')
      .pipe(z.email('Email must be a valid email address')),
    imageUrl: z
      .string('Image URL must be a valid text')
      .trim()
      .max(500, 'Image URL must be less than 500 characters')
      .refine(
        (value) => value === '' || z.url().safeParse(value).success,
        'Image URL must be a valid URL',
      )
      .optional(),
    password: z
      .string('Password must be a valid text')
      .min(8, 'Password must be at least 8 characters')
      .optional()
      .or(z.literal('')),
    passwordConfirmation: z
      .string('Password confirmation must be a valid text')
      .min(8, 'Password confirmation must be at least 8 characters')
      .optional()
      .or(z.literal('')),
    roles: z
      .array(z.enum(['user', 'admin']), 'Roles must be a valid list')
      .min(1, 'You must select at least one role'),
    isActive: z.boolean('Active must be a boolean').optional(),
  })
  .refine(
    (data) => !data.password || data.password === data.passwordConfirmation,
    {
      message: 'Passwords do not match',
      path: ['passwordConfirmation'],
    },
  );

export type EditUserValues = z.infer<typeof editUserSchema>;
