import { findCategoryById } from './categories.repository';
import type { Category } from './fetch-categories.api';

export type FetchCategoryApiResult = Promise<{
  ok: boolean;
  message: string;
  category: Category | null;
}>;

export const fetchCategoryApi = async (
  id: string,
): FetchCategoryApiResult => {
  try {
    const category = await findCategoryById(id);

    if (!category) {
      return {
        ok: false,
        message: `Category with id "${id}" was not found`,
        category: null,
      };
    }

    return {
      ok: true,
      message: 'Category fetched successfully',
      category,
    };
  } catch {
    return {
      ok: false,
      message: 'Category could not be fetched',
      category: null,
    };
  }
};
