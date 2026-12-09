import type { DeleteImageFileResult } from '@/lib/cloudinary';
import {
  createCloudinaryClient,
  deleteImageFile,
  getImagePublicId,
  resolveCloudinaryCredentials,
} from '@/lib/cloudinary';

export const USER_IMAGE_FOLDER = 'dish-vibes/users';

export type { CloudinaryCredentials } from '@/lib/cloudinary';
export { createCloudinaryClient, resolveCloudinaryCredentials };

export type DeleteUserImageFileResult = DeleteImageFileResult;

/**
 * Extracts the Cloudinary public id from one of our user image URLs. Returns
 * null for URLs that do not belong to this cloud or the user image folder.
 */
export const getUserImagePublicId = (
  imageUrl: string,
  cloudName: string,
): string | null => getImagePublicId(imageUrl, cloudName, USER_IMAGE_FOLDER);

export const deleteUserImageFile = (
  imageUrl: string,
): DeleteImageFileResult => deleteImageFile(imageUrl, USER_IMAGE_FOLDER);
