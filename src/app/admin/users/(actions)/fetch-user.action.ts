'use server';

import { getActiveServerSession, isAdminUser } from '@/lib/auth-server';
import { fetchUserCached } from '../(services)';
import type { ResponseFetchAction } from '../(services)/fetch-user-cached';

export const fetchUserAction = async (id: string): ResponseFetchAction => {
  const session = await getActiveServerSession();

  if (!session) {
    return {
      ok: false,
      message: 'You must be signed in',
      user: null,
    };
  }

  if (!isAdminUser(session.user.roles) && session.user.id !== id) {
    return {
      ok: false,
      message: 'You do not have permission to view this user',
      user: null,
    };
  }

  return fetchUserCached({ id });
};
