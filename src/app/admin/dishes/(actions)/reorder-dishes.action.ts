'use server';

import { updateTag } from 'next/cache';
import { reorderDishesSchema } from '@/shared/schemas';
import { reorderDishesApi, DISHES_CACHE_TAG, dishCacheTag } from '../(services)';

export type ResponseReorderAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const reorderDishesAction = async (
  categoryId: string,
  orderedIds: string[],
): ResponseReorderAction => {
  const verified = reorderDishesSchema.safeParse({ categoryId, orderedIds });

  if (!verified.success) {
    return {
      ok: false,
      message: verified.error.issues[0]?.message ?? 'Invalid dish order',
      statusCode: 400,
    };
  }

  const result = await reorderDishesApi(verified.data);

  if (result.ok) {
    updateTag(DISHES_CACHE_TAG);

    for (const id of verified.data.orderedIds) {
      updateTag(dishCacheTag(id));
    }
  }

  return result;
};
