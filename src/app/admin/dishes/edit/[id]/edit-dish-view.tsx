import type { FC } from 'react';
import { redirect } from 'next/navigation';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { fetchDishAction } from '../../(actions)';
import { fetchDishCategoryOptions } from '../../(services)';
import { EditDishForm } from './edit-dish-form';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const EditDishView: FC<Props> = async ({ params }) => {
  const dishId = (await params).id;
  const [response, categoryOptions] = await Promise.all([
    fetchDishAction(dishId),
    fetchDishCategoryOptions(),
  ]);

  if (!response.ok || !response.dish) {
    redirect(
      `${ADMIN_ROUTES.DISHES}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const dish = response.dish as Dish;

  return <EditDishForm dish={dish} categoryOptions={categoryOptions} />;
};
