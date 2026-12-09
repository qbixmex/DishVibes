const {
  mockNameExists,
  mockSlugExists,
  mockSortOrderExists,
  mockInsertDish,
  mockGetNextSortOrder,
} = vi.hoisted(() => ({
  mockNameExists: vi.fn(),
  mockSlugExists: vi.fn(),
  mockSortOrderExists: vi.fn(),
  mockInsertDish: vi.fn(),
  mockGetNextSortOrder: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  nameExists: mockNameExists,
  slugExists: mockSlugExists,
  sortOrderExists: mockSortOrderExists,
  insertDish: mockInsertDish,
  getNextSortOrder: mockGetNextSortOrder,
}));

import { createDishApi } from '@/app/admin/dishes/(services)/create-dish.api';
import { dishesMock } from '../mocks/dishes.mock';

const dish = dishesMock[0];

const payload = {
  name: 'Truffle Burger',
  slug: 'truffle-burger',
  description: 'A juicy beef burger with truffle sauce and melted cheese',
  imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
  price: 12.95,
  categoryId: 'cat_test_0001',
  featured: false,
  isActive: true,
  aliases: ['truffle', 'burger'],
  sortOrder: 4,
};

describe('Tests on createDishApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNameExists.mockResolvedValue(false);
    mockSlugExists.mockResolvedValue(false);
    mockSortOrderExists.mockResolvedValue(false);
    mockInsertDish.mockResolvedValue(dish);
    mockGetNextSortOrder.mockResolvedValue(1);
  });

  test('Should persist the dish with the provided sort order', async () => {
    const result = await createDishApi(payload);

    expect(mockNameExists).toHaveBeenCalledWith(payload.name);
    expect(mockSlugExists).toHaveBeenCalledWith(payload.slug);
    expect(mockSortOrderExists).toHaveBeenCalledWith(
      payload.categoryId,
      payload.sortOrder,
    );
    expect(mockInsertDish).toHaveBeenCalledWith(payload);
    expect(mockGetNextSortOrder).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(201);
    expect(result.message).toBe('Dish created successfully');
    expect(result.dish).toEqual(dish);
  });

  test('Should compute the next sort order inside the category when it is omitted', async () => {
    await createDishApi({ ...payload, sortOrder: undefined });

    expect(mockSortOrderExists).not.toHaveBeenCalled();
    expect(mockGetNextSortOrder).toHaveBeenCalledWith(payload.categoryId);
    expect(mockInsertDish).toHaveBeenCalledWith({
      ...payload,
      sortOrder: 1,
    });
  });

  test('Should reject a sort order already used in the category', async () => {
    mockSortOrderExists.mockResolvedValue(true);

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe(
      'This order is already used by another dish in this category',
    );
    expect(result.dish).toBeNull();
    expect(mockInsertDish).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate name before inserting', async () => {
    mockNameExists.mockResolvedValue(true);

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this name already exists');
    expect(result.dish).toBeNull();
    expect(mockInsertDish).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate slug before inserting', async () => {
    mockSlugExists.mockResolvedValue(true);

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this slug already exists');
    expect(result.dish).toBeNull();
    expect(mockInsertDish).not.toHaveBeenCalled();
  });

  test('Should map a slug unique constraint error to a 409', async () => {
    mockInsertDish.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['slug'] },
    });

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this slug already exists');
    expect(result.dish).toBeNull();
  });

  test('Should map a name unique constraint error to a 409', async () => {
    mockInsertDish.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['name'] },
    });

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this name already exists');
  });

  test('Should map an unknown unique constraint error to a generic 409', async () => {
    mockInsertDish.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['unknown'] },
    });

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with these values already exists');
  });

  test('Should map a foreign key constraint error to a 400', async () => {
    mockInsertDish.mockRejectedValue({ code: 'P2003' });

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('The selected category does not exist');
    expect(result.dish).toBeNull();
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockInsertDish.mockRejectedValue(new Error('connection lost'));

    const result = await createDishApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Dish could not be created');
    expect(result.dish).toBeNull();
  });
});
