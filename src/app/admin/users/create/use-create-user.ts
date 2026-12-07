'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createUserSchema } from '@/shared/schemas';
import type { CreateUserValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { createUserAction } from '../(actions)';

export const CREATE_USER_DEFAULT_VALUES: CreateUserValues = {
  name: '',
  username: '',
  email: '',
  imageUrl: '',
  password: '',
  passwordConfirmation: '',
  roles: [],
  isActive: false,
};

export const useCreateUser = () => {
  const router = useRouter();

  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: CREATE_USER_DEFAULT_VALUES,
  });

  const onSubmit = async (data: CreateUserValues) => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('username', data.username);
    formData.append('email', data.email);
    if (data.imageUrl) formData.append('imageUrl', data.imageUrl);
    formData.append('password', data.password);
    formData.append('passwordConfirmation', data.passwordConfirmation);
    formData.append('roles', JSON.stringify(data.roles));
    formData.append('isActive', String(data.isActive ?? false));

    try {
      const result = await createUserAction(formData);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      form.reset(CREATE_USER_DEFAULT_VALUES);
      router.replace(ADMIN_ROUTES.USERS);
    } catch {
      toast.error('The user could not be created');
    }
  };

  return {
    form,
    onSubmit,
    router,
  };
};
