const {
  mockFindDishById,
  mockNameExists,
  mockSlugExists,
  mockSortOrderExists,
  mockUpdateDishRecord,
} = vi.hoisted(() => ({
  mockFindDishById: vi.fn(),
  mockNameExists: vi.fn(),
  mockSlugExists: vi.fn(),
  mockSortOrderExists: vi.fn(),
  mockUpdateDishRecord: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)/dishes.repository', () => ({
  findDishById: mockFindDishById,
  nameExists: mockNameExists,
  slugExists: mockSlugExists,
  sortOrderExists: mockSortOrderExists,
  updateDishRecord: mockUpdateDishRecord,
}));

import { updateDishApi } from '@/app/admin/dishes/(services)/update-dish.api';
import { dishesMock } from '../mocks/dishes.mock';

const dishId = 'dish_test_0002';

const payload = {
  name: 'Margherita Pizza Updated',
  slug: 'margherita-pizza-updated',
  description: 'Classic pizza with tomato sauce and extra mozzarella',
  imageUrl: 'https://cdn.example.com/dishes/margherita-pizza.png',
  price: 10.5,
  categoryId: 'cat_test_0002',
  featured: true,
  isActive: true,
  aliases: ['pizza'],
  sortOrder: 2,
};

const updatedDish = {
  ...dishesMock[1],
  id: dishId,
  name: payload.name,
  slug: payload.slug,
  price: payload.price,
  featured: payload.featured,
  aliases: payload.aliases,
  sortOrder: payload.sortOrder,
};

describe('Tests on updateDishApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindDishById.mockResolvedValue(dishesMock[1]);
    mockNameExists.mockResolvedValue(false);
    mockSlugExists.mockResolvedValue(false);
    mockSortOrderExists.mockResolvedValue(false);
    mockUpdateDishRecord.mockResolvedValue(updatedDish);
  });

  test('Should update a dish', async () => {
    const result = await updateDishApi(dishId, payload);

    expect(mockFindDishById).toHaveBeenCalledWith(dishId);
    expect(mockNameExists).toHaveBeenCalledWith(payload.name, dishId);
    expect(mockSlugExists).toHaveBeenCalledWith(payload.slug, dishId);
    expect(mockSortOrderExists).toHaveBeenCalledWith(
      payload.categoryId,
      payload.sortOrder,
      dishId,
    );
    expect(mockUpdateDishRecord).toHaveBeenCalledWith(dishId, payload);
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Dish updated successfully');
    expect(result.dish).toEqual(updatedDish);
  });

  test('Should update a dish with partial data', async () => {
    const result = await updateDishApi(dishId, { sortOrder: 5 });

    expect(mockNameExists).not.toHaveBeenCalled();
    expect(mockSlugExists).not.toHaveBeenCalled();
    expect(mockSortOrderExists).toHaveBeenCalledWith(
      dishesMock[1].categoryId,
      5,
      dishId,
    );
    expect(mockUpdateDishRecord).toHaveBeenCalledWith(dishId, { sortOrder: 5 });
    expect(result.ok).toBe(true);
  });

  test('Should reject a sort order already used in the category', async () => {
    mockSortOrderExists.mockResolvedValue(true);

    const result = await updateDishApi(dishId, { sortOrder: 5 });

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe(
      'This order is already used by another dish in this category',
    );
    expect(result.dish).toBeNull();
    expect(mockUpdateDishRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the dish does not exist', async () => {
    mockFindDishById.mockResolvedValue(null);

    const result = await updateDishApi('missing', payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Dish not found');
    expect(result.dish).toBeNull();
    expect(mockUpdateDishRecord).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate name before updating', async () => {
    mockNameExists.mockResolvedValue(true);

    const result = await updateDishApi(dishId, payload);

    expect(mockNameExists).toHaveBeenCalledWith(payload.name, dishId);
    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this name already exists');
    expect(mockUpdateDishRecord).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate slug before updating', async () => {
    mockSlugExists.mockResolvedValue(true);

    const result = await updateDishApi(dishId, payload);

    expect(mockSlugExists).toHaveBeenCalledWith(payload.slug, dishId);
    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this slug already exists');
    expect(mockUpdateDishRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the repository does not find the dish on update', async () => {
    mockUpdateDishRecord.mockResolvedValue(null);

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Dish not found');
  });

  test('Should map a P2025 error to a 404', async () => {
    mockUpdateDishRecord.mockRejectedValue({ code: 'P2025' });

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Dish not found');
    expect(result.dish).toBeNull();
  });

  test('Should map a slug unique constraint error to a 409', async () => {
    mockUpdateDishRecord.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['slug'] },
    });

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this slug already exists');
  });

  test('Should map a name unique constraint error to a 409', async () => {
    mockUpdateDishRecord.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['name'] },
    });

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A dish with this name already exists');
  });

  test('Should map a foreign key constraint error to a 400', async () => {
    mockUpdateDishRecord.mockRejectedValue({ code: 'P2003' });

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('The selected category does not exist');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockUpdateDishRecord.mockRejectedValue(new Error('connection lost'));

    const result = await updateDishApi(dishId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Dish could not be updated');
    expect(result.dish).toBeNull();
  });
});
