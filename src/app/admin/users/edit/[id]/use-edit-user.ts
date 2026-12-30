'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { editUserSchema } from '@/shared/schemas';
import type { EditUserValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';
import type { User } from '@/shared/interfaces/user.interface';
import { updateUserAction } from '../../(actions)';

export const getEditUserDefaultValues = (user: User): EditUserValues => ({
  name: user.name ?? '',
  username: user.username ?? '',
  email: user.email,
  imageUrl: user.imageUrl ?? '',
  password: '',
  passwordConfirmation: '',
  roles: [...user.roles],
  isActive: user.isActive,
});

export const useEditUser = (user: User, scope: 'admin' | 'self' = 'admin') => {
  const router = useRouter();

  const form = useForm<EditUserValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: getEditUserDefaultValues(user),
  });

  const onSubmit = async (data: EditUserValues) => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('username', data.username);
    formData.append('email', data.email);
    if (data.imageUrl) formData.append('imageUrl', data.imageUrl);
    formData.append('password', data.password ?? '');
    formData.append('passwordConfirmation', data.passwordConfirmation ?? '');
    formData.append('roles', JSON.stringify(data.roles));
    formData.append('isActive', String(data.isActive ?? false));

    try {
      const result = await updateUserAction(formData, user.id);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.replace(
        scope === 'self' ? USER_ROUTES.PROFILE : ADMIN_ROUTES.USERS,
      );
      router.refresh();
    } catch {
      toast.error('The user could not be updated');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
