import type { USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';
import { emailExists, insertUser } from './users.db';

export type CreateUserApiInput = Readonly<{
  name: string;
  username: string;
  email: string;
  imageUrl?: string | null;
  password: string;
  roles: USER_ROLES_TYPE[];
  isActive?: boolean;
}>;

export type CreateUserApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  user: User | null;
}>;

export const createUserApi = async (
  data: CreateUserApiInput,
): CreateUserApiResult => {
  if (emailExists(data.email)) {
    return {
      ok: false,
      message: 'A user with this email already exists',
      statusCode: 409,
      user: null,
    };
  }

  const user = await insertUser({
    name: data.name,
    username: data.username,
    email: data.email,
    imageUrl: data.imageUrl || null,
    roles: data.roles,
    isActive: data.isActive ?? false,
  });

  return {
    ok: true,
    statusCode: 201,
    message: 'User created successfully',
    user,
  };
};
