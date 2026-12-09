'use server';

import { updateTag } from 'next/cache';
import {
  deleteDishImageFile,
  getDishImagePublicId,
  resolveCloudinaryCredentials,
} from '../(services)/cloudinary.service';
import {
  DISHES_CACHE_TAG,
  dishCacheTag,
  findDishById,
  updateDishRecord,
} from '../(services)';

export type DeleteUploadedDishImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export type RemoveDishImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteUploadedDishImageAction = async (
  imageUrl: string,
): DeleteUploadedDishImageAction => {
  if (!imageUrl.trim()) {
    return {
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    };
  }

  return deleteDishImageFile(imageUrl);
};

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const removeDishImageAction = async (
  dishId: string,
): RemoveDishImageAction => {
  try {
    const dish = await findDishById(dishId);

    if (!dish) {
      return {
        ok: false,
        message: 'Dish not found',
        statusCode: 404,
      };
    }

    if (!dish.imageUrl) {
      return {
        ok: true,
        message: 'The dish has no image',
        statusCode: 200,
      };
    }

    const credentials = resolveCloudinaryCredentials();
    const isManagedImage =
      credentials !== null &&
      getDishImagePublicId(dish.imageUrl, credentials.cloudName) !== null;

    if (isManagedImage) {
      const deleted = await deleteDishImageFile(dish.imageUrl);

      if (!deleted.ok) return deleted;
    }

    const updated = await updateDishRecord(dishId, { imageUrl: null });

    if (!updated) {
      return {
        ok: false,
        message: 'Dish not found',
        statusCode: 404,
      };
    }

    updateTag(DISHES_CACHE_TAG);
    updateTag(dishCacheTag(dishId));

    return {
      ok: true,
      message: 'Dish image deleted successfully',
      statusCode: 200,
    };
  } catch {
    return {
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    };
  }
};
