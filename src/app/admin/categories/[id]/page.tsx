import { Suspense } from 'react';
import { CategoryDetailsView } from './category-details-view';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function CategoryDetailsPage({ params }: Props) {
  return (
    <Suspense>
      <CategoryDetailsView params={params} />
    </Suspense>
  );
}

export default CategoryDetailsPage;
