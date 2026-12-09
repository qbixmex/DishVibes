import {
  createCategorySchema,
  editCategorySchema,
  MAX_CATEGORY_ALIASES,
} from '@/shared/schemas';
import { CATEGORY_ICON_NAMES, CATEGORY_ICON_GROUPS } from '@/shared/constants/category-icons';

const validCategory = {
  name: 'Burgers',
  slug: 'burgers',
  aliases: ['burger', 'patty'],
  icon: 'Hamburger',
  sortOrder: 1,
};

describe('Tests on the create category schema', () => {
  test('Should accept valid data', () => {
    const result = createCategorySchema.safeParse({ ...validCategory });

    expect(result.success).toBe(true);
  });

  test('Should trim the name and lowercase the slug', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      name: '  Burgers  ',
      slug: '  BURGERS  ',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.name).toBe('Burgers');
      expect(result.data.slug).toBe('burgers');
    }
  });

  test('Should reject a name that is too short', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      name: 'A',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Name must be at least 2 characters',
      );
    }
  });

  test('Should reject a name that is too long', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      name: 'a'.repeat(101),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Name must be less than 100 characters',
      );
    }
  });

  test('Should accept slugs with letters, numbers and hyphens', () => {
    for (const slug of ['pizza', 'pizza-2', 'fast-food-2025', 'a1']) {
      const result = createCategorySchema.safeParse({
        ...validCategory,
        slug,
      });

      expect(result.success).toBe(true);
    }
  });

  test('Should reject an invalid slug', () => {
    for (const slug of ['burger place', 'burger!', 'burger_place', '-burger']) {
      const result = createCategorySchema.safeParse({
        ...validCategory,
        slug,
      });

      expect(result.success).toBe(false);
    }
  });

  test('Should reject a slug that is too short', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      slug: 'a',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Slug must be at least 2 characters',
      );
    }
  });

  test('Should reject a slug that is too long', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      slug: 'a'.repeat(101),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Slug must be less than 100 characters',
      );
    }
  });

  test('Should accept every known category icon', () => {
    for (const icon of CATEGORY_ICON_NAMES) {
      const result = createCategorySchema.safeParse({
        ...validCategory,
        icon,
      });

      expect(result.success).toBe(true);
    }
  });

  test('Should group every known category icon exactly once', () => {
    const groupedIcons = CATEGORY_ICON_GROUPS.flatMap((group) => group.icons);

    expect(new Set(groupedIcons).size).toBe(groupedIcons.length);
    expect([...groupedIcons].sort()).toEqual([...CATEGORY_ICON_NAMES].sort());
  });

  test('Should reject an unknown icon', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      icon: 'NotAnIcon',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Icon must be a valid category icon',
      );
    }
  });

  test('Should normalize and dedupe aliases', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases: ['  Burger  ', 'BURGER', 'patty'],
    });

    expect(result.success).toBe(false);

    const validResult = createCategorySchema.safeParse({
      ...validCategory,
      aliases: ['  Burger  ', 'PATTY'],
    });

    expect(validResult.success).toBe(true);

    if (validResult.success) {
      expect(validResult.data.aliases).toEqual(['burger', 'patty']);
    }
  });

  test('Should reject duplicated aliases', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases: ['burger', 'BURGER'],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Aliases must be unique');
    }
  });

  test('Should reject an empty alias', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases: [''],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Alias cannot be empty');
    }
  });

  test('Should reject an alias that is too long', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases: ['a'.repeat(101)],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Alias must be less than 100 characters',
      );
    }
  });

  test(`Should accept up to ${MAX_CATEGORY_ALIASES} aliases`, () => {
    const aliases = Array.from(
      { length: MAX_CATEGORY_ALIASES },
      (_, index) => `alias-${index}`,
    );

    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases,
    });

    expect(result.success).toBe(true);
  });

  test('Should reject more than the maximum number of aliases', () => {
    const aliases = Array.from(
      { length: MAX_CATEGORY_ALIASES + 1 },
      (_, index) => `alias-${index}`,
    );

    const result = createCategorySchema.safeParse({
      ...validCategory,
      aliases,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        `Aliases must be ${MAX_CATEGORY_ALIASES} or fewer`,
      );
    }
  });

  test('Should coerce a numeric string sort order', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      sortOrder: '7',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.sortOrder).toBe(7);
    }
  });

  test('Should reject a non numeric sort order', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      sortOrder: Number.NaN,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Order must be a valid number',
      );
    }
  });

  test('Should reject a decimal sort order', () => {
    const result = createCategorySchema.safeParse({
      ...validCategory,
      sortOrder: 1.5,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Order must be an integer',
      );
    }
  });

  test('Should reject a sort order below one', () => {
    for (const sortOrder of [0, -1]) {
      const result = createCategorySchema.safeParse({
        ...validCategory,
        sortOrder,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Order must be 1 or greater',
        );
      }
    }
  });
});

describe('Tests on the edit category schema', () => {
  test('Should accept valid data', () => {
    const result = editCategorySchema.safeParse({ ...validCategory });

    expect(result.success).toBe(true);
  });

  test('Should reject duplicated aliases', () => {
    const result = editCategorySchema.safeParse({
      ...validCategory,
      aliases: ['burger', 'Burger'],
    });

    expect(result.success).toBe(false);
  });

  test('Should enforce the aliases limit', () => {
    const result = editCategorySchema.safeParse({
      ...validCategory,
      aliases: Array.from(
        { length: MAX_CATEGORY_ALIASES + 1 },
        (_, index) => `alias-${index}`,
      ),
    });

    expect(result.success).toBe(false);
  });
});
