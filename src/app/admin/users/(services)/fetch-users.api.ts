import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { User } from '@/shared/interfaces/user.interface';
import { findUsers, USERS_PER_PAGE } from './users.repository';

export type { User };

type Options = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type FetchUsersApiResult = Promise<{
  ok: boolean;
  message: string;
  users: User[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

const isValidTake = (value: number | 'all' | undefined): boolean =>
  value === undefined || value === 'all' || isPositiveInteger(value);

export const fetchUsersApi = async (
  options?: Options,
): FetchUsersApiResult => {
  const { searchTerm, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isValidTake(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      users: null,
      pagination: null,
      total: null,
    };
  }

  try {
    const result = await findUsers({
      searchTerm,
      page,
      take: take ?? USERS_PER_PAGE,
    });

    return {
      ok: true,
      message: 'Users fetched successfully',
      users: result.users,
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
      message: 'Users could not be fetched',
      users: null,
      pagination: null,
      total: null,
    };
  }
};
