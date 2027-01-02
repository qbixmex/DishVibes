import { Suspense } from 'react';
import { MailDetailsView } from './mail-details-view';

type Props = Readonly<{
  params: Promise<{ id: string }>;
}>;

function MailDetailsPage({ params }: Props) {
  return (
    <Suspense>
      <MailDetailsView params={params} />
    </Suspense>
  );
}

export default MailDetailsPage;
