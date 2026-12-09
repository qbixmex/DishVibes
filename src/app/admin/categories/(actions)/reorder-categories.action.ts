'use server';

import { updateTag } from 'next/cache';
import { reorderCategoriesSchema } from '@/shared/schemas';
import {
  reorderCategoriesApi,
  CATEGORIES_CACHE_TAG,
  categoryCacheTag,
} from '../(services)';

export type ResponseReorderAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const reorderCategoriesAction = async (
  orderedIds: string[],
  offset = 0,
): ResponseReorderAction => {
  const verified = reorderCategoriesSchema.safeParse({ orderedIds, offset });

  if (!verified.success) {
    return {
      ok: false,
      message: verified.error.issues[0]?.message ?? 'Invalid category order',
      statusCode: 400,
    };
  }

  const result = await reorderCategoriesApi(verified.data);

  if (result.ok) {
    updateTag(CATEGORIES_CACHE_TAG);

    for (const id of result.changedIds) {
      updateTag(categoryCacheTag(id));
    }
  }

  return {
    ok: result.ok,
    message: result.message,
    statusCode: result.statusCode,
  };
};
