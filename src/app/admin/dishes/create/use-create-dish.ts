'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import type { z } from 'zod';
import { createDishSchema } from '@/shared/schemas';
import type { CreateDishValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { createDishAction } from '../(actions)';

type CreateDishFormInput = z.input<typeof createDishSchema>;

export const getCreateDishDefaultValues = (): CreateDishValues => ({
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  price: 0,
  categoryId: '',
  featured: false,
  isActive: true,
  aliases: [],
  sortOrder: 1,
});

export const useCreateDish = () => {
  const router = useRouter();

  const form = useForm<CreateDishFormInput, unknown, CreateDishValues>({
    resolver: zodResolver(createDishSchema),
    defaultValues: getCreateDishDefaultValues(),
  });

  const onSubmit = async (data: CreateDishValues) => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('slug', data.slug);
    formData.append('description', data.description);
    formData.append('imageUrl', data.imageUrl);
    formData.append('price', String(data.price));
    formData.append('categoryId', data.categoryId);
    formData.append('featured', String(data.featured));
    formData.append('isActive', String(data.isActive));
    formData.append('aliases', JSON.stringify(data.aliases));
    formData.append('sortOrder', String(data.sortOrder));

    try {
      const result = await createDishAction(formData);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      form.reset(getCreateDishDefaultValues());
      router.replace(ADMIN_ROUTES.DISHES);
    } catch {
      toast.error('The dish could not be created');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
