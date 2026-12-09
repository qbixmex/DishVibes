import { reorderCategoriesSchema } from '@/shared/schemas';

const valid = {
  orderedIds: ['cat_a', 'cat_b'],
  offset: 0,
};

describe('Tests on the reorder categories schema', () => {
  test('Should parse a valid reorder payload', () => {
    const result = reorderCategoriesSchema.safeParse(valid);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(valid);
    }
  });

  test('Should default the offset to zero', () => {
    const result = reorderCategoriesSchema.safeParse({
      orderedIds: ['cat_a'],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.offset).toBe(0);
    }
  });

  test('Should trim the category ids', () => {
    const result = reorderCategoriesSchema.safeParse({
      ...valid,
      orderedIds: ['  cat_a  ', ' cat_b '],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.orderedIds).toEqual(['cat_a', 'cat_b']);
    }
  });

  test('Should reject an empty list', () => {
    const result = reorderCategoriesSchema.safeParse({
      ...valid,
      orderedIds: [],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'At least one category is required',
      );
    }
  });

  test('Should reject duplicated category ids', () => {
    const result = reorderCategoriesSchema.safeParse({
      ...valid,
      orderedIds: ['cat_a', 'cat_a'],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Category ids must be unique',
      );
    }
  });

  test('Should reject a negative or decimal offset', () => {
    for (const offset of [-1, 1.5]) {
      const result = reorderCategoriesSchema.safeParse({
        ...valid,
        offset,
      });

      expect(result.success).toBe(false);
    }
  });
});
