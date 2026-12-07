import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { User } from '@/shared/interfaces/user.interface';
import { findUsers, USERS_PER_PAGE } from './users.repository';

export type { User };

type Options = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number;
}>;

export type FetchUsersApiResult = Promise<{
  ok: boolean;
  message: string;
  users: User[] | null;
  pagination: Pagination | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

export const fetchUsersApi = async (
  options?: Options,
): FetchUsersApiResult => {
  const { searchTerm, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isPositiveInteger(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      users: null,
      pagination: null,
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
      pagination: {
        currentPage: result.currentPage,
        totalPages: result.totalPages,
      },
    };
  } catch {
    return {
      ok: false,
      message: 'Users could not be fetched',
      users: null,
      pagination: null,
    };
  }
};
