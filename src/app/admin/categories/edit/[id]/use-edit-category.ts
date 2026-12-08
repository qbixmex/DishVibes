'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import type { z } from 'zod';
import { editCategorySchema } from '@/shared/schemas';
import type { EditCategoryValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import {
  DEFAULT_CATEGORY_ICON,
  isCategoryIconName,
} from '@/shared/constants/category-icons';
import type { Category } from '@/shared/interfaces/category.interface';
import { updateCategoryAction } from '../../(actions)';

type EditCategoryFormInput = z.input<typeof editCategorySchema>;

export const getEditCategoryDefaultValues = (
  category: Category,
): EditCategoryValues => ({
  name: category.name,
  slug: category.slug,
  aliases: [...category.aliases],
  icon: isCategoryIconName(category.icon)
    ? category.icon
    : DEFAULT_CATEGORY_ICON,
  sortOrder: category.sortOrder,
});

export const useEditCategory = (category: Category) => {
  const router = useRouter();

  const form = useForm<EditCategoryFormInput, unknown, EditCategoryValues>({
    resolver: zodResolver(editCategorySchema),
    defaultValues: getEditCategoryDefaultValues(category),
  });

  const onSubmit = async (data: EditCategoryValues) => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('slug', data.slug);
    formData.append('aliases', JSON.stringify(data.aliases));
    formData.append('icon', data.icon);
    formData.append('sortOrder', String(data.sortOrder));

    try {
      const result = await updateCategoryAction(formData, category.id);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.replace(ADMIN_ROUTES.CATEGORIES);
    } catch {
      toast.error('The category could not be updated');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
