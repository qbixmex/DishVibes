import type { FC } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Check, Pencil, UserRound, X } from 'lucide-react';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';
import type { User } from '@/shared/interfaces/user.interface';
import { fetchUserAction } from '../(actions)/fetch-user.action';
import styles from './user-profile-view.module.css';

type Props = Readonly<{
  params?: Promise<{
    id: string;
  }>;
  userId?: string;
  scope?: 'admin' | 'self';
}>;

export const UserProfileView: FC<Props> = async ({
  params,
  userId: userIdProp,
  scope = 'admin',
}) => {
  const userId = userIdProp ?? (await params)?.id;
  const isSelf = scope === 'self';

  if (!userId) {
    redirect(USER_ROUTES.PROFILE);
  }

  const response = await fetchUserAction(userId);

  if (!response.ok || !response.user) {
    redirect(
      isSelf
        ? USER_ROUTES.PROFILE
        : `${ADMIN_ROUTES.USERS}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const user = response.user as User;

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>User profile</CardTitle>
          <CardAction>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={isSelf
                      ? USER_ROUTES.PROFILE_EDIT
                      : ADMIN_ROUTES.USERS_EDIT(user.id)}
                    aria-label={isSelf ? 'Editar' : 'Edit user'}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'icon',
                    })}
                  >
                    <Pencil aria-hidden="true" />
                  </Link>
                }
              />
              <TooltipContent side="left">
                {isSelf ? 'Editar' : 'edit'}
              </TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent>
          <section className={styles.layout}>
            <figure className={styles.profileImageWrapper}>
              {user.imageUrl ? (
                <Image
                  width={512}
                  height={512}
                  src={user.imageUrl}
                  alt={`${user.name ?? 'User'} profile picture`}
                  className={styles.avatarImage}
                />
              ) : (
                <UserRound
                  className={styles.profileIcon}
                  aria-hidden="true"
                />
              )}
            </figure>

            <Table>
              <TableBody>
                <TableRow>
                  <TableHead className={styles.label}>Full name:</TableHead>
                  <TableCell>{user.name || 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Username:</TableHead>
                  <TableCell>{user.username || 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Email:</TableHead>
                  <TableCell>{user.email || 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Roles:</TableHead>
                  <TableCell>
                    <div className={styles.roles}>
                      {user.roles.map((role) => (
                        <Badge
                          key={role}
                          variant="secondary"
                          className={styles.role}
                        >
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Status:</TableHead>
                  <TableCell>
                    <Badge
                      variant={user.isActive ? 'default' : 'secondary'}
                    >
                      {user.isActive
                        ? <Check aria-hidden="true" />
                        : <X aria-hidden="true" />}
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Email verified:</TableHead>
                  <TableCell>
                    <Badge
                      variant={user.emailVerified ? 'default' : 'secondary'}
                    >
                      {user.emailVerified
                        ? <Check aria-hidden="true" />
                        : <X aria-hidden="true" />}
                      {user.emailVerified ? 'Verified' : 'Not verified'}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Created at:</TableHead>
                  <TableCell>
                    {format(new Date(user.createdAt), 'PPP', { locale: enUS })}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableHead className={styles.label}>Updated at:</TableHead>
                  <TableCell>
                    {format(new Date(user.updatedAt), 'PPP', { locale: enUS })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </section>
        </CardContent>
      </Card>
    </div>
  );
};
