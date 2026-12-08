'use server';

import { updateTag } from 'next/cache';
import { createDishSchema } from '@/shared/schemas';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { createDishApi, DISHES_CACHE_TAG } from '../(services)';

export type ResponseCreateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  dish: Dish | null;
}>;

const parseAliases = (value: FormDataEntryValue | null): unknown => {
  if (typeof value !== 'string' || value.trim() === '') return [];

  try {
    return JSON.parse(value);
  } catch {
    return value.split(',');
  }
};

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const createDishAction = async (
  formData: FormData,
): ResponseCreateAction => {
  const rawData = {
    name: formData.get('name') ?? '',
    slug: formData.get('slug') ?? '',
    description: formData.get('description') ?? '',
    imageUrl: formData.get('imageUrl') ?? '',
    price: formData.get('price') ?? '',
    categoryId: formData.get('categoryId') ?? '',
    featured: formData.get('featured') ?? 'false',
    isActive: formData.get('isActive') ?? 'true',
    aliases: parseAliases(formData.get('aliases')),
    sortOrder: Number(formData.get('sortOrder') ?? Number.NaN),
  };

  const dishVerified = createDishSchema.safeParse(rawData);

  if (!dishVerified.success) {
    return {
      ok: false,
      message: dishVerified.error.issues[0]?.message ?? 'Invalid dish data',
      dish: null,
    };
  }

  const result = await createDishApi({
    name: dishVerified.data.name,
    slug: dishVerified.data.slug,
    description: dishVerified.data.description,
    imageUrl: dishVerified.data.imageUrl,
    price: dishVerified.data.price,
    categoryId: dishVerified.data.categoryId,
    featured: dishVerified.data.featured,
    isActive: dishVerified.data.isActive,
    aliases: dishVerified.data.aliases,
    sortOrder: dishVerified.data.sortOrder,
  });

  if (result.ok) {
    updateTag(DISHES_CACHE_TAG);
  }

  return result;
};
