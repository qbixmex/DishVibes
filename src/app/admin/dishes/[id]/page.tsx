import { Suspense } from 'react';
import { DishDetailsView } from './dish-details-view';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

function DishDetailsPage({ params }: Props) {
  return (
    <Suspense>
      <DishDetailsView params={params} />
    </Suspense>
  );
}

export default DishDetailsPage;
