import { Suspense } from 'react';
import { connection } from 'next/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchNextSortOrder } from '../(services)';
import { CategoryCreateForm } from './category-create-form';
import { CategoryFormSkeleton } from './category-form-skeleton';
import styles from '../categories-view.module.css';

/**
 * Reads the next sort order when a request comes in, so the page can be
 * prerendered without hitting the database at build time.
 */
const CategoryCreateFormLoader = async () => {
  await connection();

  const defaultSortOrder = await fetchNextSortOrder();

  return <CategoryCreateForm defaultSortOrder={defaultSortOrder} />;
};

async function CreateCategoryPage() {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Create category</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<CategoryFormSkeleton />}>
            <CategoryCreateFormLoader />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateCategoryPage;
