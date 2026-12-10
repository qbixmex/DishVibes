import type { FC } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { resolveUsersPerPage } from '@/shared/constants/user';
import { fetchUsersAction, updateUserStateAction } from '../(actions)';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { UserRound } from 'lucide-react';
import { Pagination } from '@/shared/components/pagination';
import { ToggleSwitch } from '@/shared/components/toggle-switch';
import { DeleteUser } from './delete-user';
import { EditUser } from './edit-user';
import { ShowProfile } from './show-profile';
import { UsersPerPage } from './users-per-page';
import styles from './users-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  perPage: string;
}>;

export const UsersTable: FC<Props> = async ({
  query,
  currentPage,
  perPage,
}) => {
  const pageNumber = Number(currentPage);
  const pageSize = resolveUsersPerPage(perPage);
  const options: {
    page?: number;
    take: number | 'all';
    searchTerm: string;
  } = {
    searchTerm: query,
    take: pageSize,
  };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  const {
    users = [],
    pagination,
    total: fetchedTotal,
  } = await fetchUsersAction(options);
  const total = fetchedTotal ?? 0;

  if (!users || users.length === 0) {
    return (
      <Empty className={styles.empty}>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-28">
            <UserRound aria-hidden="true" className="size-22" strokeWidth={1.5} />
          </EmptyMedia>
          <EmptyTitle>No users found</EmptyTitle>
          <EmptyDescription>
            Try a different search term or create a new user.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const resolvedPage = pagination?.currentPage ?? 1;
  const start = pageSize === 'all' ? 1 : (resolvedPage - 1) * pageSize + 1;
  const end =
    pageSize === 'all' ? total : Math.min(resolvedPage * pageSize, total);
  const summary =
    total === 1
      ? 'Showing 1 of 1 user'
      : `Showing ${start}–${end} of ${total} users`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <Table aria-label="Users">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[150px]">Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-[150px] text-center">Verified</TableHead>
              <TableHead className="w-[120px]">Roles</TableHead>
              <TableHead className="w-[100px] text-center">Active</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Link href={ADMIN_ROUTES.USERS_SHOW(user.id)}>
                    <Avatar className={styles.avatar}>
                      {user.imageUrl && (
                        <AvatarImage
                          src={user.imageUrl}
                          alt={`${user.name ?? 'User'} profile picture`}
                        />
                      )}
                      <AvatarFallback className={styles.avatarFallback}>
                        <UserRound aria-hidden="true" />
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                </TableCell>
                <TableCell className={styles.userName}>{user.name}</TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={user.emailVerified ? 'default' : 'secondary'}
                    className={styles.verified}
                    aria-label={
                      user.emailVerified ? 'Email verified' : 'Email not verified'
                    }
                  >
                    {user.emailVerified
                      ? <Check aria-hidden="true" />
                      : <X aria-hidden="true" />}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className={styles.roles}>
                    {user.roles.map((role) => (
                      <Badge key={role} variant="secondary" className={styles.role}>
                        {role}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <ToggleSwitch
                    resource={{ id: user.id, state: user.isActive }}
                    updateResourceStateAction={updateUserStateAction}
                    label={`Toggle active for ${user.username}`}
                    errorMessage={`The active state of ${user.username} could not be updated`}
                  />
                </TableCell>
                <TableCell>
                  <div className={styles.actions}>
                    <ShowProfile userId={user.id} />
                    <EditUser userId={user.id} />
                    <DeleteUser userId={user.id} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className={styles.footer}>
        <p className={styles.summary} aria-live="polite">
          {summary}
        </p>
        <div className={styles.footerPagination}>
          {pagination && pagination.totalPages > 1 && (
            <Pagination totalPages={pagination.totalPages} />
          )}
        </div>
        <div className={styles.footerPerPage}>
          <UsersPerPage />
        </div>
      </div>
    </div>
  );
};
