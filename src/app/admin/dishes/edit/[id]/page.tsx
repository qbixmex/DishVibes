import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EditDishView } from './edit-dish-view';
import styles from '../../dishes-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function EditDishPage({ params }: Props) {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Edit dish</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <EditDishView params={params} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditDishPage;
