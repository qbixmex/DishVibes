import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EditUserView } from './edit-user-view';
import styles from '../../users-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function EditUserPage({ params }: Props) {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Edit user</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <EditUserView params={params} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditUserPage;
