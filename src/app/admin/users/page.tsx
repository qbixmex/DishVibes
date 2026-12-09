import { Suspense } from 'react';
import { UsersView } from './users-view';

type Props = Readonly<{
  searchParams: Promise<{
    query?: string;
    page?: string;
    perPage?: string;
  }>;
}>;

function UsersPage({ searchParams }: Props) {
  return (
    <Suspense>
      <UsersView searchParams={searchParams} />
    </Suspense>
  );
}

export default UsersPage;
