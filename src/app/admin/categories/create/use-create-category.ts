'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import type { z } from 'zod';
import { createCategorySchema } from '@/shared/schemas';
import type { CreateCategoryValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { DEFAULT_CATEGORY_ICON } from '@/shared/constants/category-icons';
import { createCategoryAction } from '../(actions)';

type CreateCategoryFormInput = z.input<typeof createCategorySchema>;

export const getCreateCategoryDefaultValues = (
  defaultSortOrder: number,
): CreateCategoryValues => ({
  name: '',
  slug: '',
  aliases: [],
  icon: DEFAULT_CATEGORY_ICON,
  sortOrder: defaultSortOrder,
});

export const useCreateCategory = (defaultSortOrder: number) => {
  const router = useRouter();

  const form = useForm<
    CreateCategoryFormInput,
    unknown,
    CreateCategoryValues
  >({
    resolver: zodResolver(createCategorySchema),
    defaultValues: getCreateCategoryDefaultValues(defaultSortOrder),
  });

  const onSubmit = async (data: CreateCategoryValues) => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('slug', data.slug);
    formData.append('aliases', JSON.stringify(data.aliases));
    formData.append('icon', data.icon);
    formData.append('sortOrder', String(data.sortOrder));

    try {
      const result = await createCategoryAction(formData);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      form.reset(getCreateCategoryDefaultValues(defaultSortOrder));
      router.replace(ADMIN_ROUTES.CATEGORIES);
    } catch {
      toast.error('The category could not be created');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
