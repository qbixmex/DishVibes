import { Suspense } from 'react';
import { OrderDetailsView } from './order-details-view';

type Props = Readonly<{
  params: Promise<{ id: string }>;
}>;

function OrderDetailsPage({ params }: Props) {
  return (
    <Suspense>
      <OrderDetailsView params={params} />
    </Suspense>
  );
}

export default OrderDetailsPage;
