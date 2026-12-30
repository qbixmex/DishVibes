'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { buildAdminBreadcrumbs } from '@/lib/admin-breadcrumbs';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';

type Props = Readonly<{
  isAdmin?: boolean;
}>;

export const AdminBreadcrumb = ({ isAdmin = true }: Props) => {
  const pathname = usePathname();
  const breadcrumbs = buildAdminBreadcrumbs(pathname);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {isAdmin && (
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink render={<Link href={ADMIN_ROUTES.ROOT} />}>
              Admin
            </BreadcrumbLink>
          </BreadcrumbItem>
        )}
        {breadcrumbs.map((breadcrumb, index) => (
          <Fragment key={`${breadcrumb.href ?? breadcrumb.label}-${index}`}>
            {(isAdmin || index > 0) && (
              <BreadcrumbSeparator
                className={
                  isAdmin && index === 0 ? 'hidden md:block' : undefined
                }
              />
            )}
            <BreadcrumbItem>
              {breadcrumb.isCurrent ? (
                <BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
              ) : breadcrumb.href ? (
                <BreadcrumbLink render={<Link href={breadcrumb.href} />}>
                  {breadcrumb.label}
                </BreadcrumbLink>
              ) : (
                <span>{breadcrumb.label}</span>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
