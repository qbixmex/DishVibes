import { Suspense } from 'react';
import { DishesView } from './dishes-view';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    category?: string;
    featured?: string;
  }>;
}>;

function DishesPage({ searchParams }: Props) {
  return (
    <Suspense>
      <DishesView searchParams={searchParams} />
    </Suspense>
  );
}

export default DishesPage;
