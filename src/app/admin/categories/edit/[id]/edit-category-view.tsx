import type { FC } from 'react';
import { redirect } from 'next/navigation';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { Category } from '@/shared/interfaces/category.interface';
import { fetchCategoryAction } from '../../(actions)';
import { EditCategoryForm } from './edit-category-form';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const EditCategoryView: FC<Props> = async ({ params }) => {
  const categoryId = (await params).id;
  const response = await fetchCategoryAction(categoryId);

  if (!response.ok || !response.category) {
    redirect(
      `${ADMIN_ROUTES.CATEGORIES}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const category = response.category as Category;

  return (
    <EditCategoryForm category={category} />
  );
};
