'use server';

import { updateTag } from 'next/cache';
import { updateDishApi, DISHES_CACHE_TAG, dishCacheTag } from '../(services)';

export type ResponseDishStateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

const updateDishState = async (
  id: string,
  data: {
    featured?: boolean;
    isActive?: boolean;
  },
): ResponseDishStateAction => {
  const result = await updateDishApi(id, data);

  if (result.ok) {
    updateTag(DISHES_CACHE_TAG);
    updateTag(dishCacheTag(id));
  }

  return {
    ok: result.ok,
    message: result.message,
    statusCode: result.statusCode,
  };
};

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateDishFeaturedStateAction = async (
  id: string,
  state: boolean,
): ResponseDishStateAction => updateDishState(id, { featured: state });

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateDishActiveStateAction = async (
  id: string,
  state: boolean,
): ResponseDishStateAction => updateDishState(id, { isActive: state });
