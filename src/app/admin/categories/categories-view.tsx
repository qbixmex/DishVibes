import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { resolveCategoriesPerPage } from '@/shared/constants/category';
import { CreateCategory } from './(components)/create-category';
import { CategoriesTable } from './(components)/categories-table';
import { CategoriesTableSkeleton } from './(components)/categories-table-skeleton';
import styles from './categories-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

export const CategoriesView: FC<Props> = async ({ searchParams }) => {
  const { query = '', page = '1', perPage = '' } = await searchParams;
  const pageSize = resolveCategoriesPerPage(perPage);
  const hint = query.trim()
    ? 'Clear the search to reorder the categories.'
    : pageSize === 'all'
      ? 'Drag the handle to reorder the categories.'
      : 'Drag within this page, or select All to move categories across pages.';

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
            <p className={styles.hint}>{hint}</p>
            <Suspense
              key={`${query}-${page}-${perPage}`}
              fallback={<CategoriesTableSkeleton />}
            >
              <CategoriesTable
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
