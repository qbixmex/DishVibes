import { Suspense } from 'react';
import { ProfileView } from './profile-view';

export const instant = false;

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileView />
    </Suspense>
  );
}
