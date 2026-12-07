'use server';

import { updateTag } from 'next/cache';
import { updateUserApi } from '../(services)';

export type ResponseUpdateStateAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const updateUserStateAction = async (
  id: string,
  state: boolean,
): ResponseUpdateStateAction => {
  const result = await updateUserApi(id, { isActive: state });

  if (result.ok) {
    updateTag('admin-users');
    updateTag('admin-user');
  }

  return {
    ok: result.ok,
    message: result.message,
    statusCode: result.statusCode,
  };
};
