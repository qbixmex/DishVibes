import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EditOrderView } from './edit-order-view';
import styles from '../../orders-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function EditOrderPage({ params }: Props) {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Edit order</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <EditOrderView params={params} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditOrderPage;
