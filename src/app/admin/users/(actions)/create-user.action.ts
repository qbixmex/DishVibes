'use server';

import { updateTag } from 'next/cache';
import { createUserSchema } from '@/shared/schemas';
import type { User } from '@/shared/interfaces/user.interface';
import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { createUserApi, USERS_CACHE_TAG } from '../(services)';

export type ResponseCreateAction = Promise<{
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

export const createUserAction = async (
  formData: FormData,
): ResponseCreateAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      statusCode: 401,
      user: null,
    };
  }

  if (!isAdminUser(session.user.roles)) {
    return {
      ok: false,
      message: 'You do not have permission to create users',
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

  const userVerified = createUserSchema.safeParse(rawData);

  if (!userVerified.success) {
    return {
      ok: false,
      message: userVerified.error.issues[0]?.message ?? 'Invalid user data',
      user: null,
    };
  }

  const dataToApi = {
    name: userVerified.data.name,
    username: userVerified.data.username,
    email: userVerified.data.email,
    imageUrl: userVerified.data.imageUrl,
    password: userVerified.data.password,
    roles: userVerified.data.roles,
    isActive: userVerified.data.isActive,
  };

  const result = await createUserApi(dataToApi);

  if (result.ok) {
    updateTag(USERS_CACHE_TAG);
  }

  return result;
};
