import { Suspense } from 'react';
import { MailsView } from './mails-view';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

function MailsPage({ searchParams }: Props) {
  return (
    <Suspense>
      <MailsView searchParams={searchParams} />
    </Suspense>
  );
}

export default MailsPage;
