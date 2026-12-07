'use server';

import { updateTag } from 'next/cache';
import { deleteUserApi, USERS_CACHE_TAG, userCacheTag } from '../(services)';

export type ResponseDeleteAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteUserAction = async (
  userId: string,
): ResponseDeleteAction => {
  const result = await deleteUserApi(userId);

  if (result.ok) {
    updateTag(USERS_CACHE_TAG);
    updateTag(userCacheTag(userId));
  }

  return result;
};
