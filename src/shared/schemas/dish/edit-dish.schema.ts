import z from 'zod';
import { createDishSchema } from './create-dish.schema';

export const editDishSchema = createDishSchema.extend({
  imageUrl: z
    .string('Image must be a valid URL')
    .trim()
    .max(500, 'Image URL must be less than 500 characters'),
});

export { MAX_DISH_ALIASES, MAX_DISH_PRICE } from './create-dish.schema';
export type EditDishValues = z.infer<typeof editDishSchema>;
