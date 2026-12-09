import z from 'zod';

export const MAX_DISH_PRICE = 9999.99;
export const MAX_DISH_ALIASES = 20;

const dishBoolean = z
  .union([z.boolean(), z.enum(['true', 'false'])], 'Value must be a boolean')
  .transform((value) => value === true || value === 'true');

const dishAliasSchema = z
  .string('Alias must be a valid text')
  .trim()
  .toLowerCase()
  .min(1, 'Alias cannot be empty')
  .max(100, 'Alias must be less than 100 characters');

export const createDishSchema = z.object({
  name: z
    .string('Name must be a valid text')
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  slug: z
    .string('Slug must be a valid text')
    .trim()
    .toLowerCase()
    .min(2, 'Slug must be at least 2 characters')
    .max(100, 'Slug must be less than 100 characters')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug must contain only lowercase letters, numbers and hyphens',
    ),
  description: z
    .string('Description must be a valid text')
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  imageUrl: z
    .string('Image must be a valid URL')
    .trim()
    .min(1, 'Image is required')
    .max(500, 'Image URL must be less than 500 characters'),
  price: z.coerce
    .number('Price must be a valid number')
    .positive('Price must be greater than 0')
    .max(MAX_DISH_PRICE, `Price must be ${MAX_DISH_PRICE} or less`)
    .refine(
      (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8,
      'Price must have at most 2 decimals',
    ),
  categoryId: z
    .string('Category must be a valid text')
    .trim()
    .min(1, 'Category is required'),
  featured: dishBoolean,
  isActive: dishBoolean,
  aliases: z
    .array(dishAliasSchema, 'Aliases must be a valid list')
    .max(MAX_DISH_ALIASES, `Aliases must be ${MAX_DISH_ALIASES} or fewer`)
    .superRefine((aliases, ctx) => {
      const seen = new Set<string>();

      aliases.forEach((alias, index) => {
        if (seen.has(alias)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Aliases must be unique',
            path: [index],
          });
        }

        seen.add(alias);
      });
    }),
  sortOrder: z.coerce
    .number('Order must be a valid number')
    .int('Order must be an integer')
    .min(1, 'Order must be 1 or greater'),
});

export type CreateDishValues = z.infer<typeof createDishSchema>;
