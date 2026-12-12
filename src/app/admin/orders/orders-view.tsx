import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { OrderFilters } from './(components)/order-filters';
import { OrdersTable } from './(components)/orders-table';
import { OrdersTableSkeleton } from './(components)/orders-table-skeleton';
import styles from './orders-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    status?: string;
    perPage?: string;
  }>;
}>;

export const OrdersView: FC<Props> = async ({ searchParams }) => {
  const {
    query = '',
    page = '1',
    status = '',
    perPage = '',
  } = await searchParams;

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader className={styles.header}>
            <CardTitle className={styles.title}>Orders</CardTitle>
            <section className={styles.toolbar}>
              <Search placeholder="Search orders..." />
              <OrderFilters />
            </section>
          </CardHeader>
          <CardContent className={styles.content}>
            <p className={styles.hint}>
              Orders are created by customers at checkout and appear here
              automatically. Review them, update their status or delete orders
              created by mistake.
            </p>
            <Suspense
              key={`${query}-${page}-${status}-${perPage}`}
              fallback={<OrdersTableSkeleton />}
            >
              <OrdersTable
                query={query}
                currentPage={page}
                status={status}
                perPage={perPage}
              />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
