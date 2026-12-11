import type { FC } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination } from '@/shared/components/pagination';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import {
  FULFILLMENT_LABELS,
  isNewlyCreatedOrder,
  isOrderEditable,
  NEW_ORDER_HIGHLIGHT_MS,
} from '@/shared/constants/order';
import type { OrderSummary } from '@/shared/interfaces/order.interface';
import type { Pagination as PaginationData } from '@/shared/interfaces/pagination.interface';
import { formatCurrency } from '@/lib/utils';
import { DeleteOrder } from './delete-order';
import { EditOrder } from './edit-order';
import { OrderStatusControl } from './order-status-control';
import { OrdersPerPage } from './orders-per-page';
import { ShowOrder } from './show-order';
import styles from './orders-table.module.css';

type Props = Readonly<{
  orders: OrderSummary[];
  pagination: PaginationData | null;
  total: number;
  pageSize: number | 'all';
  /** Server timestamp of the read, used to detect recently created rows. */
  renderedAt: number;
}>;

export const OrdersTableContent: FC<Props> = ({
  orders,
  pagination,
  total,
  pageSize,
  renderedAt,
}) => {
  const currentPage = pagination?.currentPage ?? 1;
  const start =
    pageSize === 'all' ? 1 : (currentPage - 1) * pageSize + 1;
  const end =
    pageSize === 'all' ? total : Math.min(currentPage * pageSize, total);
  const summary =
    total === 1
      ? 'Showing 1 of 1 order'
      : `Showing ${start}–${end} of ${total} orders`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <Table aria-label="Orders">
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className={styles.desktopOnly}>Type</TableHead>
              <TableHead className={styles.tabletOnly}>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                className={
                  isNewlyCreatedOrder(order.createdAt, renderedAt)
                    ? styles.newOrder
                    : undefined
                }
                style={
                  isNewlyCreatedOrder(order.createdAt, renderedAt)
                    ? {
                        animationIterationCount: NEW_ORDER_HIGHLIGHT_MS / 1_000,
                      }
                    : undefined
                }
              >
                <TableCell>
                  <div className={styles.nameCell}>
                    <Link
                      href={ADMIN_ROUTES.ORDERS_SHOW(order.id)}
                      className={styles.orderLink}
                    >
                      {order.orderNumber}
                    </Link>
                    <span className={styles.meta}>
                      {format(new Date(order.createdAt), 'PP p', {
                        locale: enUS,
                      })}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className={styles.nameCell}>
                    <span className={styles.name}>{order.customerName}</span>
                    <span className={styles.meta}>{order.customerPhone}</span>
                  </div>
                </TableCell>
                <TableCell className={styles.desktopOnly}>
                  {FULFILLMENT_LABELS[order.fulfillment]}
                </TableCell>
                <TableCell className={styles.tabletOnly}>
                  {order.itemCount}
                </TableCell>
                <TableCell>{formatCurrency(order.total)}</TableCell>
                <TableCell className={styles.statusCell}>
                  <OrderStatusControl
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    status={order.status}
                  />
                </TableCell>
                <TableCell>
                  <div className={styles.actions}>
                    <ShowOrder orderId={order.id} />
                    {isOrderEditable(order.status) && (
                      <EditOrder orderId={order.id} />
                    )}
                    <DeleteOrder
                      orderId={order.id}
                      orderNumber={order.orderNumber}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className={styles.footer}>
        <p className={styles.summary} aria-live="polite">
          {summary}
        </p>
        <div className={styles.footerPagination}>
          {pagination && pagination.totalPages > 1 && (
            <Pagination totalPages={pagination.totalPages} />
          )}
        </div>
        <div className={styles.footerPerPage}>
          <OrdersPerPage />
        </div>
      </div>
    </div>
  );
};
