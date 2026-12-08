import { reorderDishesSchema } from '@/shared/schemas';

const valid = {
  categoryId: 'cat_test_0001',
  orderedIds: ['dish_a', 'dish_b'],
};

describe('Tests on the reorder dishes schema', () => {
  test('Should parse a valid reorder payload', () => {
    const result = reorderDishesSchema.safeParse(valid);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(valid);
    }
  });

  test('Should trim the category id', () => {
    const result = reorderDishesSchema.safeParse({
      ...valid,
      categoryId: '  cat_test_0001  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.categoryId).toBe('cat_test_0001');
    }
  });

  test('Should reject an empty category id', () => {
    const result = reorderDishesSchema.safeParse({ ...valid, categoryId: '' });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Category is required');
    }
  });

  test('Should reject an empty list', () => {
    const result = reorderDishesSchema.safeParse({ ...valid, orderedIds: [] });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'At least one dish is required',
      );
    }
  });

  test('Should reject duplicated dish ids', () => {
    const result = reorderDishesSchema.safeParse({
      ...valid,
      orderedIds: ['dish_a', 'dish_a'],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Dish ids must be unique');
    }
  });
});
