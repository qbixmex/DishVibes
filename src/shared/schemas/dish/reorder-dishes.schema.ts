import z from 'zod';

export const reorderDishesSchema = z.object({
  categoryId: z
    .string('Category must be a valid text')
    .trim()
    .min(1, 'Category is required'),
  orderedIds: z
    .array(
      z
        .string('Dish id must be a valid text')
        .trim()
        .min(1, 'Dish id cannot be empty'),
      'Dish ids must be a valid list',
    )
    .min(1, 'At least one dish is required')
    .superRefine((ids, ctx) => {
      const seen = new Set<string>();

      ids.forEach((id, index) => {
        if (seen.has(id)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Dish ids must be unique',
            path: [index],
          });
        }

        seen.add(id);
      });
    }),
});

export type ReorderDishesValues = z.infer<typeof reorderDishesSchema>;
