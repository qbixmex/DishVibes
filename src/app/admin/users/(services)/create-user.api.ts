import type { USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';
import { hashPassword } from '@/lib/password';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getUserUniqueConstraintMessage } from './user-errors';
import { emailExists, insertUser } from './users.repository';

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
  try {
    if (await emailExists(data.email)) {
      return {
        ok: false,
        message: 'A user with this email already exists',
        statusCode: 409,
        user: null,
      };
    }

    const passwordHash = await hashPassword(data.password);

    const user = await insertUser({
      name: data.name,
      username: data.username,
      email: data.email,
      imageUrl: data.imageUrl || null,
      passwordHash,
      roles: data.roles,
      isActive: data.isActive ?? true,
    });

    return {
      ok: true,
      statusCode: 201,
      message: 'User created successfully',
      user,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2002')) {
      return {
        ok: false,
        message: getUserUniqueConstraintMessage(error),
        statusCode: 409,
        user: null,
      };
    }

    return {
      ok: false,
      message: 'User could not be created',
      statusCode: 500,
      user: null,
    };
  }
};
