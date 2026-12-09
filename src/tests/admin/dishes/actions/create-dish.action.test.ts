const { mockCreateDishApi, mockUpdateTag } = vi.hoisted(() => ({
  mockCreateDishApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  createDishApi: mockCreateDishApi,
  DISHES_CACHE_TAG: 'admin-dishes',
}));

import { createDishAction } from '@/app/admin/dishes/(actions)/create-dish.action';
import { createDishFormData, dishesMock } from '../mocks/dishes.mock';

const createdDish = dishesMock[0];

const expectedPayload = {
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

describe('Tests on createDishAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateDishApi.mockResolvedValue({
      ok: true,
      statusCode: 201,
      message: 'Dish created successfully',
      dish: createdDish,
    });
  });

  test('Should create a dish and invalidate the dishes cache', async () => {
    const response = await createDishAction(createDishFormData());

    expect(mockCreateDishApi).toHaveBeenCalledWith(expectedPayload);
    expect(response.ok).toBe(true);
    expect(response.statusCode).toBe(201);
    expect(response.dish).toEqual(createdDish);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
  });

  test('Should parse the boolean fields from form values', async () => {
    await createDishAction(
      createDishFormData({ featured: 'true', isActive: 'false' }),
    );

    expect(mockCreateDishApi).toHaveBeenCalledWith(
      expect.objectContaining({ featured: true, isActive: false }),
    );
  });

  test('Should accept a comma separated aliases value', async () => {
    await createDishAction(
      createDishFormData({ aliases: 'Truffle, Burger' }),
    );

    expect(mockCreateDishApi).toHaveBeenCalledWith(
      expect.objectContaining({ aliases: ['truffle', 'burger'] }),
    );
  });

  test('Should accept an empty aliases value', async () => {
    await createDishAction(createDishFormData({ aliases: '' }));

    expect(mockCreateDishApi).toHaveBeenCalledWith(
      expect.objectContaining({ aliases: [] }),
    );
  });

  test('Should reject an invalid slug', async () => {
    const response = await createDishAction(
      createDishFormData({ slug: 'Invalid Slug!' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'Slug must contain only lowercase letters, numbers and hyphens',
    );
    expect(mockCreateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a price at or below zero', async () => {
    const response = await createDishAction(createDishFormData({ price: '0' }));

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Price must be greater than 0');
    expect(mockCreateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a price with too many decimals', async () => {
    const response = await createDishAction(
      createDishFormData({ price: '12.999' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Price must have at most 2 decimals');
    expect(mockCreateDishApi).not.toHaveBeenCalled();
  });

  test('Should reject a too short description', async () => {
    const response = await createDishAction(
      createDishFormData({ description: 'Too short' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'Description must be at least 10 characters',
    );
    expect(mockCreateDishApi).not.toHaveBeenCalled();
  });

  test('Should reject a missing category', async () => {
    const response = await createDishAction(
      createDishFormData({ categoryId: '' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category is required');
    expect(mockCreateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an invalid sort order', async () => {
    const response = await createDishAction(
      createDishFormData({ sortOrder: 'not-a-number' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Order must be a valid number');
    expect(mockCreateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockCreateDishApi.mockResolvedValue({
      ok: false,
      message: 'A dish with this name already exists',
      statusCode: 409,
      dish: null,
    });

    const response = await createDishAction(
      createDishFormData({ name: 'Margherita Pizza' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A dish with this name already exists');
    expect(response.dish).toBeNull();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
