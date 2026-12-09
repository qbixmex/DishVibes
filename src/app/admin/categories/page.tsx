import { Suspense } from 'react';
import { CategoriesView } from './categories-view';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

function CategoriesPage({ searchParams }: Props) {
  return (
    <Suspense>
      <CategoriesView searchParams={searchParams} />
    </Suspense>
  );
}

export default CategoriesPage;
