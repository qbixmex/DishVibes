import { redirect } from 'next/navigation';
import { USER_ROUTES } from '@/shared/constants/user.routes';

export default function LegacyProfilePage() {
  redirect(USER_ROUTES.PROFILE);
}
