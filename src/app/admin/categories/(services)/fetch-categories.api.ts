import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { Category } from '@/shared/interfaces/category.interface';
import { findCategories, CATEGORIES_PER_PAGE } from './categories.repository';

export type { Category };

type Options = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number;
}>;

export type FetchCategoriesApiResult = Promise<{
  ok: boolean;
  message: string;
  categories: Category[] | null;
  pagination: Pagination | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

export const fetchCategoriesApi = async (
  options?: Options,
): FetchCategoriesApiResult => {
  const { searchTerm, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isPositiveInteger(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      categories: null,
      pagination: null,
    };
  }

  try {
    const result = await findCategories({
      searchTerm,
      page,
      take: take ?? CATEGORIES_PER_PAGE,
    });

    return {
      ok: true,
      message: 'Categories fetched successfully',
      categories: result.categories,
      pagination: {
        currentPage: result.currentPage,
        totalPages: result.totalPages,
      },
    };
  } catch {
    return {
      ok: false,
      message: 'Categories could not be fetched',
      categories: null,
      pagination: null,
    };
  }
};
