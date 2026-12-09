import z from 'zod';

export const reorderCategoriesSchema = z.object({
  orderedIds: z
    .array(
      z
        .string('Category id must be a valid text')
        .trim()
        .min(1, 'Category id cannot be empty'),
      'Category ids must be a valid list',
    )
    .min(1, 'At least one category is required')
    .superRefine((ids, ctx) => {
      const seen = new Set<string>();

      ids.forEach((id, index) => {
        if (seen.has(id)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Category ids must be unique',
            path: [index],
          });
        }

        seen.add(id);
      });
    }),
  offset: z
    .number('Offset must be a valid number')
    .int('Offset must be an integer')
    .min(0, 'Offset must be 0 or greater')
    .default(0),
});

export type ReorderCategoriesValues = z.infer<typeof reorderCategoriesSchema>;
