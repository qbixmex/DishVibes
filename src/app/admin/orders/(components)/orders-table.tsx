import type { FC } from 'react';
import { ConciergeBell } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  resolveOrdersPerPage,
  type OrdersPerPage,
} from '@/shared/constants/order';
import { fetchOrdersAction } from '../(actions)';
import { OrdersTableContent } from './orders-table-content';
import styles from './orders-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  status: string;
  perPage: string;
}>;

const ordersKey = (orders: { id: string; status: string }[]): string =>
  orders.map((order) => `${order.id}:${order.status}`).join('|');

const NoOrders: FC = () => (
  <Empty className={styles.empty}>
    <EmptyHeader>
      <EmptyMedia variant="icon" className="size-28">
        <ConciergeBell
          aria-hidden="true"
          className="size-22"
          strokeWidth={1.5}
        />
      </EmptyMedia>
      <EmptyTitle>No orders found</EmptyTitle>
      <EmptyDescription>
        Orders will appear here as soon as customers place them at checkout.
      </EmptyDescription>
    </EmptyHeader>
  </Empty>
);

const buildOptions = (
  query: string,
  currentPage: string,
  status: string,
  pageSize: OrdersPerPage,
) => {
  const pageNumber = Number(currentPage);
  const options: {
    page?: number;
    take: OrdersPerPage;
    searchTerm: string;
    status?: string;
  } = {
    searchTerm: query,
    take: pageSize,
  };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  if (status) {
    options.status = status;
  }

  return options;
};

export const OrdersTable: FC<Props> = async ({
  query,
  currentPage,
  status,
  perPage,
}) => {
  const pageSize = resolveOrdersPerPage(perPage);
  const {
    orders = [],
    pagination,
    total = 0,
    renderedAt = 0,
  } = await fetchOrdersAction(
    buildOptions(query, currentPage, status, pageSize),
  );

  if (!orders || orders.length === 0) {
    return <NoOrders />;
  }

  return (
    <OrdersTableContent
      key={`orders-${query}-${currentPage}-${status}-${pageSize}-${ordersKey(
        orders,
      )}`}
      orders={orders}
      pagination={pagination}
      total={total ?? 0}
      pageSize={pageSize}
      renderedAt={renderedAt}
    />
  );
};
