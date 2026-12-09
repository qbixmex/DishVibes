import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { CreateUser } from './(components)/create-user';
import { UsersTable } from './(components)/users-table';
import { UsersTableSkeleton } from './(components)/users-table-skeleton';
import styles from './users-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

export const UsersView: FC<Props> = async ({ searchParams }) => {
  const { query = '', page = '1', perPage = '' } = await searchParams;

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader className={styles.header}>
            <CardTitle className={styles.title}>Users</CardTitle>
            <section className={styles.toolbar}>
              <Search placeholder="Search users..." />
              <CreateUser />
            </section>
          </CardHeader>
          <CardContent className={styles.content}>
            <Suspense
              key={`${query}-${page}-${perPage}`}
              fallback={<UsersTableSkeleton />}
            >
              <UsersTable
                query={query}
                currentPage={page}
                perPage={perPage}
              />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
