import { Suspense } from 'react';
import { UserProfileView } from './user-profile-view';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function UserProfilePage({ params }: Props) {
  return (
    <Suspense>
      <UserProfileView params={params} />
    </Suspense>
  );
}

export default UserProfilePage;
