import { Suspense } from 'react';
import { OrdersView } from './orders-view';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    status?: string;
    perPage?: string;
  }>;
}>;

function OrdersPage({ searchParams }: Props) {
  return (
    <Suspense>
      <OrdersView searchParams={searchParams} />
    </Suspense>
  );
}

export default OrdersPage;
