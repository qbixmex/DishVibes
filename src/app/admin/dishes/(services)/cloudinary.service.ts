import type { DeleteImageFileResult } from '@/lib/cloudinary';
import {
  createCloudinaryClient,
  deleteImageFile,
  getImagePublicId,
  resolveCloudinaryCredentials,
} from '@/lib/cloudinary';

export const DISH_IMAGE_FOLDER = 'dish-vibes/dishes';

export type { CloudinaryCredentials } from '@/lib/cloudinary';
export { createCloudinaryClient, resolveCloudinaryCredentials };

export type DeleteDishImageFileResult = DeleteImageFileResult;

/**
 * Extracts the Cloudinary public id from one of our dish image URLs. Returns
 * null for URLs that do not belong to this cloud or the dish image folder.
 */
export const getDishImagePublicId = (
  imageUrl: string,
  cloudName: string,
): string | null => getImagePublicId(imageUrl, cloudName, DISH_IMAGE_FOLDER);

export const deleteDishImageFile = (
  imageUrl: string,
): DeleteImageFileResult => deleteImageFile(imageUrl, DISH_IMAGE_FOLDER);
