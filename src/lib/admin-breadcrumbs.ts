import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';

export type AdminBreadcrumbItem = {
  label: string;
  href: string | null;
  isCurrent: boolean;
};

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  categories: 'Categories',
  dishes: 'Dishes',
  orders: 'Orders',
  mails: 'Mails',
  feedback: 'Feedback',
  questions: 'Questions',
  users: 'Users',
  create: 'Create',
  edit: 'Edit',
};

const LINKABLE_SEGMENTS = new Set([
  'dashboard',
  'categories',
  'dishes',
  'orders',
  'mails',
  'feedback',
  'questions',
  'users',
]);

const decodeSegment = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

/**
 * Builds the breadcrumb items for a path inside the admin area.
 *
 * Known admin segments (`dishes`, `orders`, `mails`, …) get a readable label
 * and a link to their section; unknown segments are URL-decoded and rendered as
 * plain text, which is the case for ids. Only the last item is marked as
 * `isCurrent`. The profile routes are handled separately, and any other path is
 * split after the `/admin` prefix. Pure and synchronous; `href` is `null` for
 * items that cannot be navigated to.
 *
 * @param pathname - Current pathname, for example `/admin/dishes/123`.
 * @returns Breadcrumb items in display order.
 *
 * @example
 * buildAdminBreadcrumbs('/admin/dishes/123');
 * // [
 * //   { label: 'Dishes', href: '/admin/dishes', isCurrent: false },
 * //   { label: '123', href: null, isCurrent: true },
 * // ]
 */
export const buildAdminBreadcrumbs = (
  pathname: string,
): AdminBreadcrumbItem[] => {
  if (pathname === USER_ROUTES.PROFILE || pathname === `${USER_ROUTES.PROFILE}/`) {
    return [
      {
        label: 'Profile',
        href: USER_ROUTES.PROFILE,
        isCurrent: true,
      },
    ];
  }

  if (
    pathname === USER_ROUTES.PROFILE_EDIT ||
    pathname === `${USER_ROUTES.PROFILE_EDIT}/`
  ) {
    return [
      {
        label: 'Profile',
        href: USER_ROUTES.PROFILE,
        isCurrent: false,
      },
      {
        label: 'Edit',
        href: null,
        isCurrent: true,
      },
    ];
  }

  const segments = pathname
    .replace(/^\/admin\/?/, '')
    .split('/')
    .filter(Boolean);

  return segments.map((segment, index) => ({
    label: SEGMENT_LABELS[segment] ?? decodeSegment(segment),
    href: LINKABLE_SEGMENTS.has(segment)
      ? `${ADMIN_ROUTES.ROOT}/${segments.slice(0, index + 1).join('/')}`
      : null,
    isCurrent: index === segments.length - 1,
  }));
};
