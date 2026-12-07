import type { FC } from 'react';
import { redirect } from 'next/navigation';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { User } from '@/shared/interfaces/user.interface';
import { fetchUserAction } from '../../(actions)/fetch-user.action';
import { EditUserForm } from './edit-user-form';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const EditUserView: FC<Props> = async ({ params }) => {
  const userId = (await params).id;
  const response = await fetchUserAction(userId);

  if (!response.ok || !response.user) {
    redirect(
      ADMIN_ROUTES.USERS +
      '?error=' +
      encodeURIComponent(response.message),
    );
  }

  const user = response.user as User;

  return (
    <EditUserForm user={user} />
  );
};
