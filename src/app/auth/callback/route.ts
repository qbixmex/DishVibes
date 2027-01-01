import { auth } from '@/lib/auth';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';

const isSafeNextPath = (value: string | null): value is string =>
  typeof value === 'string' &&
  value.startsWith('/') &&
  !value.startsWith('//');

export async function GET(request: Request) {
  const url = new URL(request.url);
  const error = url.searchParams.get('error');

  if (error) {
    return Response.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error)}`, url.origin),
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });

  if (!session || !session.user.isActive) {
    return Response.redirect(
      new URL('/auth/login?error=google', url.origin),
    );
  }

  const isAdmin =
    Array.isArray(session.user.roles) && session.user.roles.includes('admin');
  const defaultTarget = isAdmin ? ADMIN_ROUTES.DASHBOARD : USER_ROUTES.PROFILE;
  const next = url.searchParams.get('next');
  const canUseNext =
    isSafeNextPath(next) &&
    ((isAdmin && next.startsWith(ADMIN_ROUTES.ROOT)) ||
      (!isAdmin && next.startsWith(USER_ROUTES.PROFILE)));
  const target = canUseNext ? next : defaultTarget;

  return Response.redirect(new URL(target, url.origin));
}
