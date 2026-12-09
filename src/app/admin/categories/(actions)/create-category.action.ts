'use server';

import { updateTag } from 'next/cache';
import { createCategorySchema } from '@/shared/schemas';
import type { Category } from '@/shared/interfaces/category.interface';
import { createCategoryApi, CATEGORIES_CACHE_TAG } from '../(services)';

export type ResponseCreateAction = Promise<{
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
export const createCategoryAction = async (
  formData: FormData,
): ResponseCreateAction => {
  const rawData = {
    name: formData.get('name') ?? '',
    slug: formData.get('slug') ?? '',
    aliases: parseAliases(formData.get('aliases')),
    icon: formData.get('icon') ?? '',
    sortOrder: Number(formData.get('sortOrder') ?? Number.NaN),
  };

  const categoryVerified = createCategorySchema.safeParse(rawData);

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

  const result = await createCategoryApi(dataToApi);

  if (result.ok) {
    updateTag(CATEGORIES_CACHE_TAG);
  }

  return result;
};
