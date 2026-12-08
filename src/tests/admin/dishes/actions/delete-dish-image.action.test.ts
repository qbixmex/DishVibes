const mocks = vi.hoisted(() => ({
  deleteDishImageFile: vi.fn(),
  findDishById: vi.fn(),
  getDishImagePublicId: vi.fn(),
  resolveCloudinaryCredentials: vi.fn(),
  updateDishRecord: vi.fn(),
  updateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mocks.updateTag,
}));

vi.mock('@/app/admin/dishes/(services)/cloudinary.service', () => ({
  deleteDishImageFile: mocks.deleteDishImageFile,
  getDishImagePublicId: mocks.getDishImagePublicId,
  resolveCloudinaryCredentials: mocks.resolveCloudinaryCredentials,
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  findDishById: mocks.findDishById,
  updateDishRecord: mocks.updateDishRecord,
  DISHES_CACHE_TAG: 'admin-dishes',
  dishCacheTag: (id: string) => `admin-dish-${id}`,
}));

import {
  deleteUploadedDishImageAction,
  removeDishImageAction,
} from '@/app/admin/dishes/(actions)/delete-dish-image.action';
import { dishesMock } from '../mocks/dishes.mock';

const dishId = 'dish_test_0001';
const imageUrl =
  'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dish-vibes/dishes/dish.png';

const dish = {
  ...dishesMock[0],
  id: dishId,
  imageUrl,
};

describe('Tests on deleteUploadedDishImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteDishImageFile.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should delegate the deletion to Cloudinary', async () => {
    const result = await deleteUploadedDishImageAction(imageUrl);

    expect(mocks.deleteDishImageFile).toHaveBeenCalledWith(imageUrl);
    expect(result.ok).toBe(true);
  });

  test('Should reject an empty image URL without calling Cloudinary', async () => {
    const result = await deleteUploadedDishImageAction('   ');

    expect(result).toEqual({
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    });
    expect(mocks.deleteDishImageFile).not.toHaveBeenCalled();
  });
});

describe('Tests on removeDishImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findDishById.mockResolvedValue(dish);
    mocks.resolveCloudinaryCredentials.mockReturnValue({
      cloudName: 'dish-vibes-cloud',
      apiKey: 'api-key',
      apiSecret: 'api-secret',
    });
    mocks.getDishImagePublicId.mockReturnValue('dish-vibes/dishes/dish');
    mocks.deleteDishImageFile.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
    mocks.updateDishRecord.mockResolvedValue({ ...dish, imageUrl: null });
  });

  test('Should delete the file, clear the database image and invalidate caches', async () => {
    const result = await removeDishImageAction(dishId);

    expect(mocks.findDishById).toHaveBeenCalledWith(dishId);
    expect(mocks.deleteDishImageFile).toHaveBeenCalledWith(imageUrl);
    expect(mocks.updateDishRecord).toHaveBeenCalledWith(dishId, {
      imageUrl: null,
    });
    expect(mocks.updateTag).toHaveBeenCalledWith('admin-dishes');
    expect(mocks.updateTag).toHaveBeenCalledWith(`admin-dish-${dishId}`);
    expect(mocks.updateTag).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      ok: true,
      message: 'Dish image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should return 404 when the dish does not exist', async () => {
    mocks.findDishById.mockResolvedValue(null);

    const result = await removeDishImageAction(dishId);

    expect(result).toEqual({
      ok: false,
      message: 'Dish not found',
      statusCode: 404,
    });
    expect(mocks.deleteDishImageFile).not.toHaveBeenCalled();
    expect(mocks.updateDishRecord).not.toHaveBeenCalled();
  });

  test('Should succeed without touching storage when the dish has no image', async () => {
    mocks.findDishById.mockResolvedValue({ ...dish, imageUrl: null });

    const result = await removeDishImageAction(dishId);

    expect(result).toEqual({
      ok: true,
      message: 'The dish has no image',
      statusCode: 200,
    });
    expect(mocks.deleteDishImageFile).not.toHaveBeenCalled();
    expect(mocks.updateDishRecord).not.toHaveBeenCalled();
  });

  test('Should clear a non-Cloudinary image without touching storage', async () => {
    mocks.findDishById.mockResolvedValue({
      ...dish,
      imageUrl: '/images/pizzas/pepperoni-pizza.png',
    });
    mocks.getDishImagePublicId.mockReturnValue(null);

    const result = await removeDishImageAction(dishId);

    expect(mocks.deleteDishImageFile).not.toHaveBeenCalled();
    expect(mocks.updateDishRecord).toHaveBeenCalledWith(dishId, {
      imageUrl: null,
    });
    expect(result.ok).toBe(true);
  });

  test('Should keep the database image when Cloudinary fails', async () => {
    mocks.deleteDishImageFile.mockResolvedValue({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });

    const result = await removeDishImageAction(dishId);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
    expect(mocks.updateDishRecord).not.toHaveBeenCalled();
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  test('Should return 500 when the dish update throws', async () => {
    mocks.updateDishRecord.mockRejectedValue(new Error('database down'));

    const result = await removeDishImageAction(dishId);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
  });
});
