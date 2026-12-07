import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCreateForm } from './user-create-form';
import styles from '../users-view.module.css';

function CreateUserPage() {
  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Create user</CardTitle>
        </CardHeader>
        <CardContent>
          <UserCreateForm />
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateUserPage;
