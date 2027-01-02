import type { FC } from 'react';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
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
import { ErrorHandler } from '@/shared/components/error-handler';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { fetchMailAction } from '../(actions)';
import { DeleteMail } from '../(components)/delete-mail';
import { MailReadControl } from '../(components)/mail-read-control';
import styles from './mail-details-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

const FALLBACK = 'N/A';

export const MailDetailsView: FC<Props> = async ({ params }) => {
  const mailId = (await params).id;
  const response = await fetchMailAction(mailId);

  if (!response.ok || !response.mail) {
    redirect(
      `${ADMIN_ROUTES.MAILS}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const mail = response.mail;

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader>
            <CardTitle className={styles.title}>
              Dish Vibes &lt;{mail.email}&gt;
            </CardTitle>
            <CardAction>
              <div className={styles.headerActions}>
                <MailReadControl
                  key={mail.id}
                  mailId={mail.id}
                  initialIsRead={mail.isRead}
                  autoMarkAsRead
                />
                <DeleteMail
                  mailId={mail.id}
                  senderEmail={mail.email}
                  redirectTo={ADMIN_ROUTES.MAILS}
                />
              </div>
            </CardAction>
          </CardHeader>

          <CardContent className={styles.content}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Sender</h2>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableHead className={styles.label}>Full name:</TableHead>
                    <TableCell>{mail.fullName || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Email:</TableHead>
                    <TableCell>
                      <a
                        href={`mailto:${mail.email}`}
                        className={styles.link}
                      >
                        {mail.email}
                      </a>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Phone:</TableHead>
                    <TableCell>
                      {mail.phone ? (
                        <a
                          href={`tel:${mail.phone.replace(/[^\d+]/g, '')}`}
                          className={styles.link}
                        >
                          {mail.phone}
                        </a>
                      ) : (
                        FALLBACK
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Received at:</TableHead>
                    <TableCell>
                      {format(new Date(mail.createdAt), 'PPP p', {
                        locale: enUS,
                      })}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Read at:</TableHead>
                    <TableCell>
                      {mail.readAt
                        ? format(new Date(mail.readAt), 'PPP p', {
                            locale: enUS,
                          })
                        : FALLBACK}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Message</h2>
              <p className={styles.message}>{mail.message}</p>
            </section>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
