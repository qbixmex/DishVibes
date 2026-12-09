import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EditCategoryView } from './edit-category-view';
import styles from '../../categories-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function EditCategoryPage({ params }: Props) {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Edit category</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <EditCategoryView params={params} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditCategoryPage;
