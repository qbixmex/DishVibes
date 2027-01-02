import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { MailSummary } from '@/shared/interfaces/mail.interface';
import { findMails, MAILS_PER_PAGE } from './mails.repository';

export type { MailSummary };

type Options = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type FetchMailsApiResult = Promise<{
  ok: boolean;
  message: string;
  mails: MailSummary[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

const isValidTake = (value: number | 'all' | undefined): boolean =>
  value === undefined || value === 'all' || isPositiveInteger(value);

/**
 * Validates the pagination options and queries the mails repository.
 *
 * `page` and `take` must be positive integers (`take` also accepts `'all'`);
 * otherwise the function returns `{ ok: false }` without touching the database.
 * When `take` is `'all'` the `pagination` field is `null` because every match is
 * returned in one page. Database errors are swallowed and reported as
 * `{ ok: false, message: 'Mails could not be fetched' }`, so this function never
 * throws.
 *
 * @param [options] - Query options: `searchTerm`, `page` and `take` (`'all'` disables pagination).
 * @returns Result with `mails`, `pagination` and `total`, or `null` values with an error `message`.
 *
 * @example
 * const result = await fetchMailsApi({ searchTerm: 'jane', page: 1, take: 25 });
 *
 * if (!result.ok) {
 *   console.error(result.message);
 * } else {
 *   console.log(result.mails, result.pagination, result.total);
 * }
 */
export const fetchMailsApi = async (
  options?: Options,
): FetchMailsApiResult => {
  const { searchTerm, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isValidTake(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      mails: null,
      pagination: null,
      total: null,
    };
  }

  try {
    const result = await findMails({
      searchTerm,
      page,
      take: take ?? MAILS_PER_PAGE,
    });

    return {
      ok: true,
      message: 'Mails fetched successfully',
      mails: result.mails,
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
      message: 'Mails could not be fetched',
      mails: null,
      pagination: null,
      total: null,
    };
  }
};
