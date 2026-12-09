'use server';

import { updateTag } from 'next/cache';
import {
  deleteUserImageFile,
  getUserImagePublicId,
  resolveCloudinaryCredentials,
} from '../(services)/cloudinary.service';
import {
  findUserById,
  updateUserRecord,
  USERS_CACHE_TAG,
  userCacheTag,
} from '../(services)';

export type DeleteUploadedUserImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export type RemoveUserImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteUploadedUserImageAction = async (
  imageUrl: string,
): DeleteUploadedUserImageAction => {
  if (!imageUrl.trim()) {
    return {
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    };
  }

  return deleteUserImageFile(imageUrl);
};

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const removeUserImageAction = async (
  userId: string,
): RemoveUserImageAction => {
  try {
    const user = await findUserById(userId);

    if (!user) {
      return {
        ok: false,
        message: 'User not found',
        statusCode: 404,
      };
    }

    if (!user.imageUrl) {
      return {
        ok: true,
        message: 'The user has no image',
        statusCode: 200,
      };
    }

    const credentials = resolveCloudinaryCredentials();
    const isManagedImage =
      credentials !== null &&
      getUserImagePublicId(user.imageUrl, credentials.cloudName) !== null;

    if (isManagedImage) {
      const deleted = await deleteUserImageFile(user.imageUrl);

      if (!deleted.ok) return deleted;
    }

    const updated = await updateUserRecord(userId, { imageUrl: null });

    if (!updated) {
      return {
        ok: false,
        message: 'User not found',
        statusCode: 404,
      };
    }

    updateTag(USERS_CACHE_TAG);
    updateTag(userCacheTag(userId));

    return {
      ok: true,
      message: 'User image deleted successfully',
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
