'use server';

import { updateTag } from 'next/cache';
import {
  deleteCategoryApi,
  CATEGORIES_CACHE_TAG,
  categoryCacheTag,
} from '../(services)';

export type ResponseDeleteAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteCategoryAction = async (
  id: string,
): ResponseDeleteAction => {
  const result = await deleteCategoryApi(id);

  if (result.ok) {
    updateTag(CATEGORIES_CACHE_TAG);
    updateTag(categoryCacheTag(id));
  }

  return result;
};
