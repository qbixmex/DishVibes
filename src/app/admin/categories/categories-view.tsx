import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { CreateCategory } from './(components)/create-category';
import { CategoriesTable } from './(components)/categories-table';
import { CategoriesTableSkeleton } from './(components)/categories-table-skeleton';
import styles from './categories-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
  }>;
}>;

export const CategoriesView: FC<Props> = async ({ searchParams }) => {
  const { query = '', page = '1' } = await searchParams;

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader className={styles.header}>
            <CardTitle className={styles.title}>Categories</CardTitle>
            <section className={styles.toolbar}>
              <Search placeholder="Search categories..." />
              <CreateCategory />
            </section>
          </CardHeader>
          <CardContent className={styles.content}>
            <Suspense
              key={`${query}-${page}`}
              fallback={<CategoriesTableSkeleton />}
            >
              <CategoriesTable query={query} currentPage={page} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
