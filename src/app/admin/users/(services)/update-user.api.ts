import type { USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';
import { emailExists, findUserById, updateUserRecord } from './users.db';

export type UpdateUserApiInput = Partial<{
  name: string;
  username: string;
  email: string;
  imageUrl: string | null;
  password: string;
  roles: USER_ROLES_TYPE[];
  isActive: boolean;
}>;

export type UpdateUserApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  user: User | null;
}>;

export const updateUserApi = async (
  userId: string,
  data: UpdateUserApiInput,
): UpdateUserApiResult => {
  const current = await findUserById(userId);

  if (!current) {
    return {
      ok: false,
      message: 'User not found',
      statusCode: 404,
      user: null,
    };
  }

  if (data.email && emailExists(data.email, userId)) {
    return {
      ok: false,
      message: 'A user with this email already exists',
      statusCode: 409,
      user: null,
    };
  }

  const changes = { ...data };
  delete changes.password;

  const user = await updateUserRecord(userId, changes);

  return {
    ok: true,
    statusCode: 200,
    message: 'User updated successfully',
    user,
  };
};
