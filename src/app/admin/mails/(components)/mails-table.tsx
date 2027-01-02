import type { FC } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Mail, MailOpen } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination } from '@/shared/components/pagination';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import {
  resolveMailsPerPage,
  type MailsPerPage as MailsPerPageSize,
} from '@/shared/constants/mail';
import { cn } from '@/lib/utils';
import { fetchMailsAction } from '../(actions)';
import { DeleteMail } from './delete-mail';
import { MailsPerPage } from './mails-per-page';
import { ShowMail } from './show-mail';
import styles from './mails-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  perPage: string;
}>;

const NoMails: FC = () => (
  <Empty className={styles.empty}>
    <EmptyHeader>
      <EmptyMedia variant="icon" className="size-28">
        <Mail
          aria-hidden="true"
          className={styles.emptyIcon}
          strokeWidth={1.5}
        />
      </EmptyMedia>
      <EmptyTitle>No mails found</EmptyTitle>
      <EmptyDescription>
        Mails sent through the contact form will appear here.
      </EmptyDescription>
    </EmptyHeader>
  </Empty>
);

export const MailsTable: FC<Props> = async ({
  query,
  currentPage,
  perPage,
}) => {
  const pageNumber = Number(currentPage);
  const pageSize = resolveMailsPerPage(perPage);
  const options: {
    page?: number;
    take: MailsPerPageSize;
    searchTerm: string;
  } = {
    searchTerm: query,
    take: pageSize,
  };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  const {
    mails = [],
    pagination,
    total: fetchedTotal,
  } = await fetchMailsAction(options);
  const total = fetchedTotal ?? 0;

  if (!mails || mails.length === 0) {
    return <NoMails />;
  }

  const resolvedPage = pagination?.currentPage ?? 1;
  const start = pageSize === 'all' ? 1 : (resolvedPage - 1) * pageSize + 1;
  const end =
    pageSize === 'all' ? total : Math.min(resolvedPage * pageSize, total);
  const summary =
    total === 1
      ? 'Showing 1 of 1 mail'
      : `Showing ${start}–${end} of ${total} mails`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <Table aria-label="Mails">
          <TableHeader>
            <TableRow>
              <TableHead className={cn(styles.statusColumn, 'text-center')}>Status</TableHead>
              <TableHead>Mail</TableHead>
              <TableHead className={styles.desktopOnly}>Received</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mails.map((mail) => (
              <TableRow
                key={mail.id}
                className={mail.isRead ? undefined : styles.unreadRow}
              >
                <TableCell className={cn(styles.mailCell, 'text-center')}>
                  <span
                    className={cn(
                      styles.statusIcon,
                      mail.isRead ? styles.readIcon : styles.unreadIcon,
                    )}
                    aria-label={mail.isRead ? 'Read mail' : 'Unread mail'}
                  >
                    {mail.isRead ? (
                      <MailOpen aria-hidden="true" />
                    ) : (
                      <Mail aria-hidden="true" />
                    )}
                  </span>
                </TableCell>
                <TableCell>
                  <div className={styles.mailCell}>
                    <Link
                      href={ADMIN_ROUTES.MAILS_SHOW(mail.id)}
                      className={cn(
                        styles.mailLink,
                        !mail.isRead && styles.unreadText,
                      )}
                    >
                      Dish Vibes &lt;{mail.email}&gt;
                    </Link>
                    <span className={styles.meta}>{mail.fullName}</span>
                  </div>
                </TableCell>
                <TableCell className={styles.desktopOnly}>
                  {format(new Date(mail.createdAt), 'PP p', {
                    locale: enUS,
                  })}
                </TableCell>
                <TableCell>
                  <div className={styles.actions}>
                    <ShowMail mailId={mail.id} />
                    <DeleteMail
                      mailId={mail.id}
                      senderEmail={mail.email}
                    />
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
          <MailsPerPage />
        </div>
      </div>
    </div>
  );
};
