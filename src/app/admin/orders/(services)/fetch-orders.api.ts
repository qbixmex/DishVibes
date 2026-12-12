import type { Pagination } from '@/shared/interfaces/pagination.interface';
import type { OrderSummary } from '@/shared/interfaces/order.interface';
import { isOrderStatus } from '@/shared/constants/order';
import { findOrders, ORDERS_PER_PAGE } from './orders.repository';

export type { OrderSummary };

type Options = Readonly<{
  searchTerm?: string;
  status?: string;
  page?: number;
  take?: number | 'all';
}>;

export type FetchOrdersApiResult = Promise<{
  ok: boolean;
  message: string;
  orders: OrderSummary[] | null;
  pagination: Pagination | null;
  total: number | null;
}>;

const isPositiveInteger = (value: number | undefined): boolean =>
  value === undefined || (Number.isInteger(value) && value > 0);

const isValidTake = (value: number | 'all' | undefined): boolean =>
  value === undefined || value === 'all' || isPositiveInteger(value);

export const fetchOrdersApi = async (
  options?: Options,
): FetchOrdersApiResult => {
  const { searchTerm, status, page, take } = options ?? {};

  if (!isPositiveInteger(page) || !isValidTake(take)) {
    return {
      ok: false,
      message: 'Page and take must be positive integers',
      orders: null,
      pagination: null,
      total: null,
    };
  }

  if (status && !isOrderStatus(status)) {
    return {
      ok: false,
      message: 'Choose a valid order status',
      orders: null,
      pagination: null,
      total: null,
    };
  }

  try {
    const result = await findOrders({
      searchTerm,
      status: status && isOrderStatus(status) ? status : undefined,
      page,
      take: take ?? ORDERS_PER_PAGE,
    });

    return {
      ok: true,
      message: 'Orders fetched successfully',
      orders: result.orders,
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
      message: 'Orders could not be fetched',
      orders: null,
      pagination: null,
      total: null,
    };
  }
};
