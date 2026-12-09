import {
  createDishSchema,
  editDishSchema,
  MAX_DISH_ALIASES,
  MAX_DISH_PRICE,
} from '@/shared/schemas';

const validDish = {
  name: 'Truffle Burger',
  slug: 'truffle-burger',
  description: 'A juicy beef burger with truffle sauce and melted cheese',
  imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
  price: 12.95,
  categoryId: 'cat_test_0001',
  featured: false,
  isActive: true,
  aliases: ['truffle', 'burger'],
  sortOrder: 1,
};

describe('Tests on the create dish schema', () => {
  test('Should accept valid data', () => {
    const result = createDishSchema.safeParse({ ...validDish });

    expect(result.success).toBe(true);
  });

  test('Should trim the name and normalize the slug and aliases', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      name: '  Truffle Burger  ',
      slug: '  TRUFFLE-BURGER  ',
      aliases: ['  Truffle  ', 'BURGER'],
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.name).toBe('Truffle Burger');
      expect(result.data.slug).toBe('truffle-burger');
      expect(result.data.aliases).toEqual(['truffle', 'burger']);
    }
  });

  test('Should coerce a numeric string price', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      price: '19.99',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.price).toBe(19.99);
    }
  });

  test('Should reject an invalid slug', () => {
    for (const slug of ['burger place', 'burger!', 'burger_place', '-burger']) {
      const result = createDishSchema.safeParse({
        ...validDish,
        slug,
      });

      expect(result.success).toBe(false);
    }
  });

  test('Should return the slug format message', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      slug: 'Burger Place!',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Slug must contain only lowercase letters, numbers and hyphens',
      );
    }
  });

  test('Should reject a description that is too short', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      description: 'Too short',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Description must be at least 10 characters',
      );
    }
  });

  test('Should reject a description that is too long', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      description: 'a'.repeat(1001),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Description must be less than 1000 characters',
      );
    }
  });

  test('Should reject a price equal to or below zero', () => {
    for (const price of [0, -1, '-2.5']) {
      const result = createDishSchema.safeParse({
        ...validDish,
        price,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Price must be greater than 0',
        );
      }
    }
  });

  test('Should reject a price above the maximum', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      price: MAX_DISH_PRICE + 0.01,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        `Price must be ${MAX_DISH_PRICE} or less`,
      );
    }
  });

  test('Should accept the maximum price', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      price: MAX_DISH_PRICE,
    });

    expect(result.success).toBe(true);
  });

  test('Should reject a price with more than two decimals', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      price: 12.999,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Price must have at most 2 decimals',
      );
    }
  });

  test('Should reject a non numeric price', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      price: 'not-a-number',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Price must be a valid number',
      );
    }
  });

  test('Should reject a missing category', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      categoryId: '',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Category is required');
    }
  });

  test('Should parse the featured boolean from strings', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      featured: 'true',
      isActive: 'false',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.featured).toBe(true);
      expect(result.data.isActive).toBe(false);
    }
  });

  test('Should parse the featured boolean from real booleans', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      featured: true,
      isActive: false,
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.featured).toBe(true);
      expect(result.data.isActive).toBe(false);
    }
  });

  test('Should reject boolean values that are not true or false', () => {
    for (const value of ['yes', '1', 1, null]) {
      const result = createDishSchema.safeParse({
        ...validDish,
        featured: value,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Value must be a boolean',
        );
      }
    }
  });

  test('Should reject duplicated aliases', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      aliases: ['truffle', 'TRUFFLE'],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Aliases must be unique');
    }
  });

  test('Should reject an empty alias', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      aliases: [''],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Alias cannot be empty');
    }
  });

  test(`Should accept up to ${MAX_DISH_ALIASES} aliases`, () => {
    const aliases = Array.from(
      { length: MAX_DISH_ALIASES },
      (_, index) => `alias-${index}`,
    );

    const result = createDishSchema.safeParse({
      ...validDish,
      aliases,
    });

    expect(result.success).toBe(true);
  });

  test('Should reject more than the maximum number of aliases', () => {
    const aliases = Array.from(
      { length: MAX_DISH_ALIASES + 1 },
      (_, index) => `alias-${index}`,
    );

    const result = createDishSchema.safeParse({
      ...validDish,
      aliases,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        `Aliases must be ${MAX_DISH_ALIASES} or fewer`,
      );
    }
  });

  test('Should coerce a numeric string sort order', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      sortOrder: '7',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.sortOrder).toBe(7);
    }
  });

  test('Should reject a non numeric sort order', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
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
    const result = createDishSchema.safeParse({
      ...validDish,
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
      const result = createDishSchema.safeParse({
        ...validDish,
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

  test('Should reject a missing image', () => {
    const result = createDishSchema.safeParse({
      ...validDish,
      imageUrl: '',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Image is required');
    }
  });
});

describe('Tests on the edit dish schema', () => {
  test('Should accept valid data', () => {
    const result = editDishSchema.safeParse({ ...validDish });

    expect(result.success).toBe(true);
  });

  test('Should allow an empty image', () => {
    const result = editDishSchema.safeParse({ ...validDish, imageUrl: '' });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.imageUrl).toBe('');
    }
  });

  test('Should reject duplicated aliases', () => {
    const result = editDishSchema.safeParse({
      ...validDish,
      aliases: ['burger', 'Burger'],
    });

    expect(result.success).toBe(false);
  });

  test('Should enforce the aliases limit', () => {
    const result = editDishSchema.safeParse({
      ...validDish,
      aliases: Array.from(
        { length: MAX_DISH_ALIASES + 1 },
        (_, index) => `alias-${index}`,
      ),
    });

    expect(result.success).toBe(false);
  });
});
