'use server';

import { updateTag } from 'next/cache';
import { editUserSchema } from '@/shared/schemas';
import type { User } from '@/shared/interfaces/user.interface';
import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { updateUserApi, USERS_CACHE_TAG, userCacheTag } from '../(services)';

export type ResponseUpdateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  user: User | null;
}>;

const parseRoles = (value: FormDataEntryValue | null): unknown => {
  if (typeof value !== 'string' || value.trim() === '') return [];

  try {
    return JSON.parse(value);
  } catch {
    return value.split(',');
  }
};

export const updateUserAction = async (
  formData: FormData,
  userId: string,
): ResponseUpdateAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      statusCode: 401,
      user: null,
    };
  }

  const isAdmin = isAdminUser(session.user.roles);
  const isSelf = session.user.id === userId;

  if (!isAdmin && !isSelf) {
    return {
      ok: false,
      message: 'You do not have permission to update this user',
      statusCode: 403,
      user: null,
    };
  }

  const rawData = {
    name: formData.get('name') ?? '',
    username: formData.get('username') ?? '',
    email: formData.get('email') ?? '',
    imageUrl: formData.get('imageUrl') ?? '',
    password: formData.get('password') ?? '',
    passwordConfirmation: formData.get('passwordConfirmation') ?? '',
    roles: parseRoles(formData.get('roles')),
    isActive: formData.get('isActive') === 'true',
  };

  const userVerified = editUserSchema.safeParse(rawData);

  if (!userVerified.success) {
    return {
      ok: false,
      message: userVerified.error.issues[0]?.message ?? 'Invalid user data',
      user: null,
    };
  }

  const dataToApi = Object.fromEntries(
    Object.entries(userVerified.data).filter(
      ([key, value]) =>
        key !== 'passwordConfirmation' && !(key === 'password' && !value),
    ),
  );

  if (!isAdmin) {
    delete dataToApi.roles;
    delete dataToApi.isActive;
  }

  const result = await updateUserApi(userId, dataToApi);

  if (result.ok) {
    updateTag(USERS_CACHE_TAG);
    updateTag(userCacheTag(userId));
  }

  return result;
};
