'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import type { z } from 'zod';
import { editDishSchema } from '@/shared/schemas';
import type { EditDishValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { updateDishAction } from '../../(actions)';

type EditDishFormInput = z.input<typeof editDishSchema>;

export const getEditDishDefaultValues = (dish: Dish): EditDishValues => ({
  name: dish.name,
  slug: dish.slug,
  description: dish.description,
  imageUrl: dish.imageUrl ?? '',
  price: dish.price,
  categoryId: dish.categoryId,
  featured: dish.featured,
  isActive: dish.isActive,
  aliases: [...dish.aliases],
  sortOrder: dish.sortOrder,
});

export const useEditDish = (dish: Dish) => {
  const router = useRouter();

  const form = useForm<EditDishFormInput, unknown, EditDishValues>({
    resolver: zodResolver(editDishSchema),
    defaultValues: getEditDishDefaultValues(dish),
  });

  const onSubmit = async (data: EditDishValues) => {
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
      const result = await updateDishAction(formData, dish.id);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.replace(ADMIN_ROUTES.DISHES);
    } catch {
      toast.error('The dish could not be updated');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
