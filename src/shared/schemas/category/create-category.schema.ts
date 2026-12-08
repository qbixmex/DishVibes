import z from 'zod';
import {
  CATEGORY_ICON_NAMES,
  type CategoryIconName,
} from '@/shared/constants/category-icons';

const categoryIconSchema = z.enum(
  CATEGORY_ICON_NAMES as [CategoryIconName, ...CategoryIconName[]],
  'Icon must be a valid category icon',
);

export const MAX_CATEGORY_ALIASES = 20;

export const createCategorySchema = z.object({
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
  aliases: z
    .array(
      z
        .string('Alias must be a valid text')
        .trim()
        .toLowerCase()
        .min(1, 'Alias cannot be empty')
        .max(100, 'Alias must be less than 100 characters'),
      'Aliases must be a valid list',
    )
    .max(MAX_CATEGORY_ALIASES, `Aliases must be ${MAX_CATEGORY_ALIASES} or fewer`)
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
  icon: categoryIconSchema,
  sortOrder: z.coerce
    .number('Order must be a valid number')
    .int('Order must be an integer')
    .min(1, 'Order must be 1 or greater'),
});

export type CreateCategoryValues = z.infer<typeof createCategorySchema>;
