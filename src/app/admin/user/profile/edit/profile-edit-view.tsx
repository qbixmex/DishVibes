import { redirect } from 'next/navigation';
import { getActiveServerSession } from '@/lib/auth-server';
import { USER_ROUTES } from '@/shared/constants/user.routes';
import { fetchUserAction } from '@/app/admin/users/(actions)/fetch-user.action';
import { EditUserForm } from '@/app/admin/users/edit/[id]/edit-user-form';

export const ProfileEditView = async () => {
  const session = await getActiveServerSession();

  if (!session) {
    redirect('/auth/login');
  }

  const response = await fetchUserAction(session.user.id);

  if (!response.ok || !response.user) {
    redirect(USER_ROUTES.PROFILE);
  }

  return <EditUserForm user={response.user} scope="self" />;
};
