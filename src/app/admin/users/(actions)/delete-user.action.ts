'use server';

import { updateTag } from 'next/cache';
import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { deleteUserApi, USERS_CACHE_TAG, userCacheTag } from '../(services)';

export type ResponseDeleteAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteUserAction = async (
  userId: string,
): ResponseDeleteAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      statusCode: 401,
    };
  }

  if (!isAdminUser(session.user.roles)) {
    return {
      ok: false,
      message: 'You do not have permission to delete users',
      statusCode: 403,
    };
  }

  const result = await deleteUserApi(userId);

  if (result.ok) {
    updateTag(USERS_CACHE_TAG);
    updateTag(userCacheTag(userId));
  }

  return result;
};
