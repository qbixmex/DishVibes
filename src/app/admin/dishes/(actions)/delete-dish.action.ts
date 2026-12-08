'use server';

import { updateTag } from 'next/cache';
import { deleteDishApi, DISHES_CACHE_TAG, dishCacheTag } from '../(services)';

export type ResponseDeleteAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteDishAction = async (
  id: string,
): ResponseDeleteAction => {
  const result = await deleteDishApi(id);

  if (result.ok) {
    updateTag(DISHES_CACHE_TAG);
    updateTag(dishCacheTag(id));
  }

  return result;
};
