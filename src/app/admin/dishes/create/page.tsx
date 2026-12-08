import { Suspense } from 'react';
import { connection } from 'next/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchDishCategoryOptions } from '../(services)';
import { DishCreateForm } from './dish-create-form';
import { DishFormSkeleton } from './dish-form-skeleton';
import styles from '../dishes-view.module.css';
import formStyles from '../(components)/dish-form.module.css';

/**
 * Reads the categories when a request comes in, so the page can be
 * prerendered without hitting the database at build time.
 */
const DishCreateFormLoader = async () => {
  await connection();

  const categoryOptions = await fetchDishCategoryOptions();

  if (categoryOptions.length === 0) {
    return (
      <p className={formStyles.emptyOptions}>
        Create a category before adding dishes.
      </p>
    );
  }

  return <DishCreateForm categoryOptions={categoryOptions} />;
};

async function CreateDishPage() {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Create dish</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<DishFormSkeleton />}>
            <DishCreateFormLoader />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateDishPage;
