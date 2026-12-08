const { mockUpdateDishApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateDishApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  updateDishApi: mockUpdateDishApi,
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: (id: string) => `admin-dish-${id}`,
}));

import { updateDishAction } from '@/app/admin/dishes/(actions)/update-dish.action';
import { createDishFormData, dishesMock } from '../mocks/dishes.mock';

const dishId = 'dish_test_0002';

const updatedDish = {
  ...dishesMock[1],
  id: dishId,
  name: 'Margherita Pizza Updated',
  slug: 'margherita-pizza-updated',
};

const expectedPayload = {
  name: 'Marsala Pizza',
  slug: 'marsala-pizza',
  description: 'Classic pizza with tomato sauce and extra mozzarella',
  imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
  price: 10.5,
  categoryId: 'cat_test_0002',
  featured: true,
  isActive: true,
  aliases: ['pizza', 'marsala'],
  sortOrder: 3,
};

describe('Tests on updateDishAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateDishApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Dish updated successfully',
      dish: updatedDish,
    });
  });

  test('Should update a dish and invalidate both cache tags', async () => {
    const response = await updateDishAction(
      createDishFormData({
        name: 'Marsala Pizza',
        slug: 'marsala-pizza',
        description: 'Classic pizza with tomato sauce and extra mozzarella',
        price: '10.50',
        categoryId: 'cat_test_0002',
        featured: 'true',
        isActive: 'true',
        aliases: JSON.stringify(['pizza', 'marsala']),
        sortOrder: '3',
      }),
      dishId,
    );

    expect(mockUpdateDishApi).toHaveBeenCalledWith(dishId, expectedPayload);
    expect(response.ok).toBe(true);
    expect(response.statusCode).toBe(200);
    expect(response.dish).toEqual(updatedDish);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mockUpdateTag).toHaveBeenCalledWith(`admin-dish-${dishId}`);
    expect(mockUpdateTag).toHaveBeenCalledTimes(2);
  });

  test('Should send null when the image is empty', async () => {
    await updateDishAction(createDishFormData({ imageUrl: '' }), dishId);

    expect(mockUpdateDishApi).toHaveBeenCalledWith(
      dishId,
      expect.objectContaining({ imageUrl: null }),
    );
  });

  test('Should accept a comma separated aliases value', async () => {
    await updateDishAction(
      createDishFormData({ aliases: 'Pizza, Slice' }),
      dishId,
    );

    expect(mockUpdateDishApi).toHaveBeenCalledWith(
      dishId,
      expect.objectContaining({ aliases: ['pizza', 'slice'] }),
    );
  });

  test('Should reject an invalid slug', async () => {
    const response = await updateDishAction(
      createDishFormData({ slug: 'Invalid Slug!' }),
      dishId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'Slug must contain only lowercase letters, numbers and hyphens',
    );
    expect(mockUpdateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an invalid price', async () => {
    const response = await updateDishAction(
      createDishFormData({ price: '99999' }),
      dishId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Price must be 9999.99 or less');
    expect(mockUpdateDishApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a missing category', async () => {
    const response = await updateDishAction(
      createDishFormData({ categoryId: '' }),
      dishId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Category is required');
    expect(mockUpdateDishApi).not.toHaveBeenCalled();
  });

  test('Should reject duplicated aliases', async () => {
    const response = await updateDishAction(
      createDishFormData({ aliases: JSON.stringify(['pizza', 'PIZZA']) }),
      dishId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Aliases must be unique');
    expect(mockUpdateDishApi).not.toHaveBeenCalled();
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockUpdateDishApi.mockResolvedValue({
      ok: false,
      message: 'A dish with this slug already exists',
      statusCode: 409,
      dish: null,
    });

    const response = await updateDishAction(createDishFormData(), dishId);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A dish with this slug already exists');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should fail when the dish does not exist', async () => {
    mockUpdateDishApi.mockResolvedValue({
      ok: false,
      message: 'Dish not found',
      statusCode: 404,
      dish: null,
    });

    const response = await updateDishAction(createDishFormData(), 'missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Dish not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
