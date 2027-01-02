import type { FC } from 'react';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorHandler } from '@/shared/components/error-handler';
import { Search } from '@/shared/components/search';
import { MailsTable } from './(components)/mails-table';
import { MailsTableSkeleton } from './(components)/mails-table-skeleton';
import styles from './mails-view.module.css';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

export const MailsView: FC<Props> = async ({ searchParams }) => {
  const { query = '', page = '1', perPage = '' } = await searchParams;

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader className={styles.header}>
            <CardTitle className={styles.title}>Mails</CardTitle>
            <section className={styles.toolbar}>
              <Search placeholder="Search mails..." />
            </section>
          </CardHeader>
          <CardContent className={styles.content}>
            <p className={styles.hint}>
              Mails are sent by visitors through the contact form and appear
              here automatically. Open them to read the full message or delete
              them when they are no longer needed.
            </p>
            <Suspense
              key={`${query}-${page}-${perPage}`}
              fallback={<MailsTableSkeleton />}
            >
              <MailsTable
                query={query}
                currentPage={page}
                perPage={perPage}
              />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
