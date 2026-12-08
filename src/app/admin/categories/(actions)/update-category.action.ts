'use server';

import { updateTag } from 'next/cache';
import { editCategorySchema } from '@/shared/schemas';
import type { Category } from '@/shared/interfaces/category.interface';
import {
  updateCategoryApi,
  CATEGORIES_CACHE_TAG,
  categoryCacheTag,
} from '../(services)';

export type ResponseUpdateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  category: Category | null;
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
export const updateCategoryAction = async (
  formData: FormData,
  id: string,
): ResponseUpdateAction => {
  const rawData = {
    name: formData.get('name') ?? '',
    slug: formData.get('slug') ?? '',
    aliases: parseAliases(formData.get('aliases')),
    icon: formData.get('icon') ?? '',
    sortOrder: Number(formData.get('sortOrder') ?? Number.NaN),
  };

  const categoryVerified = editCategorySchema.safeParse(rawData);

  if (!categoryVerified.success) {
    return {
      ok: false,
      message:
        categoryVerified.error.issues[0]?.message ?? 'Invalid category data',
      category: null,
    };
  }

  const dataToApi = {
    name: categoryVerified.data.name,
    slug: categoryVerified.data.slug,
    aliases: categoryVerified.data.aliases,
    icon: categoryVerified.data.icon,
    sortOrder: categoryVerified.data.sortOrder,
  };

  const result = await updateCategoryApi(id, dataToApi);

  if (result.ok) {
    updateTag(CATEGORIES_CACHE_TAG);
    updateTag(categoryCacheTag(id));
  }

  return result;
};
