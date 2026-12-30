import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProfileEditView } from './profile-edit-view';
import styles from '../../../users/users-view.module.css';

export const instant = false;

export default function ProfileEditPage() {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Edit profile</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense>
            <ProfileEditView />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
