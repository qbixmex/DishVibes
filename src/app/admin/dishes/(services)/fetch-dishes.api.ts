import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { DishWithCategory } from '@/shared/interfaces/dish.interface';
import { DISHES_PER_PAGE, findDishes } from './dishes.repository';

export type { DishWithCategory };

type Options = Readonly<{
  searchTerm?: string;
  categoryId?: string;
  featured?: boolean;
  page?: number;
  take?: number | 'all';
}>;

export type FetchDishesApiResult = Promise<{
  ok: boolean;
  message: string;
  dishes: DishWithCategory[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

const isValidTake = (value: number | 'all' | undefined): boolean =>
  value === undefined || value === 'all' || isPositiveInteger(value);

export const fetchDishesApi = async (
  options?: Options,
): FetchDishesApiResult => {
  const { searchTerm, categoryId, featured, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isValidTake(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      dishes: null,
      pagination: null,
      total: null,
    };
  }

  try {
    const result = await findDishes({
      searchTerm,
      categoryId,
      featured,
      page,
      take: take ?? DISHES_PER_PAGE,
    });

    return {
      ok: true,
      message: 'Dishes fetched successfully',
      dishes: result.dishes,
      pagination:
        take === 'all'
          ? null
          : {
              currentPage: result.currentPage,
              totalPages: result.totalPages,
            },
      total: result.total,
    };
  } catch {
    return {
      ok: false,
      message: 'Dishes could not be fetched',
      dishes: null,
      pagination: null,
      total: null,
    };
  }
};
