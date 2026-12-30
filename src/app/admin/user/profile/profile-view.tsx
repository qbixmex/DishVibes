import { redirect } from 'next/navigation';
import { getActiveServerSession } from '@/lib/auth-server';
import { UserProfileView } from '@/app/admin/users/[id]/user-profile-view';

export const ProfileView = async () => {
  const session = await getActiveServerSession();

  if (!session) {
    redirect('/auth/login');
  }

  return <UserProfileView userId={session.user.id} scope="self" />;
};
