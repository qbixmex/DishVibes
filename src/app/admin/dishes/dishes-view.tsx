import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { fetchDishCategoryOptions } from './(services)';
import { CreateDish } from './(components)/create-dish';
import { DishFilters } from './(components)/dish-filters';
import { DishesTable } from './(components)/dishes-table';
import { DishesTableSkeleton } from './(components)/dishes-table-skeleton';
import styles from './dishes-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    category?: string;
    featured?: string;
    perPage?: string;
  }>;
}>;

export const DishesView: FC<Props> = async ({ searchParams }) => {
  const {
    query = '',
    page = '1',
    category = '',
    featured = '',
    perPage = '',
  } = await searchParams;
  const categoryOptions = await fetchDishCategoryOptions();

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader className={styles.header}>
            <CardTitle className={styles.title}>Dishes</CardTitle>
            <section className={styles.toolbar}>
              <Search placeholder="Search dishes..." />
              <DishFilters categoryOptions={categoryOptions} />
              <CreateDish />
            </section>
          </CardHeader>
          <CardContent className={styles.content}>
            <p className={styles.hint}>
              {category
                ? query || featured
                  ? 'Clear the search and filters to reorder this category.'
                  : 'Drag the handle to reorder the dishes in this category.'
                : 'Select a category to reorder its dishes.'}
            </p>
            <Suspense
              key={`${query}-${page}-${category}-${featured}-${perPage}`}
              fallback={<DishesTableSkeleton />}
            >
              <DishesTable
                query={query}
                currentPage={page}
                category={category}
                featured={featured}
                perPage={perPage}
              />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
