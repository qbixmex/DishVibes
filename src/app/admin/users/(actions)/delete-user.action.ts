'use server';

import { updateTag } from 'next/cache';
import { deleteUserApi } from '../(services)';

export type ResponseDeleteAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const deleteUserAction = async (
  userId: string,
): ResponseDeleteAction => {
  const result = await deleteUserApi(userId);

  if (result.ok) {
    updateTag('admin-users');
    updateTag('admin-user');
  }

  return result;
};
