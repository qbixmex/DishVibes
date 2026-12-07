'use server';

import { updateTag } from 'next/cache';
import { updateUserApi, USERS_CACHE_TAG, userCacheTag } from '../(services)';

export type ResponseUpdateStateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateUserStateAction = async (
  id: string,
  state: boolean,
): ResponseUpdateStateAction => {
  const result = await updateUserApi(id, { isActive: state });

  if (result.ok) {
    updateTag(USERS_CACHE_TAG);
    updateTag(userCacheTag(id));
  }

  return {
    ok: result.ok,
    message: result.message,
    statusCode: result.statusCode,
  };
};
