import type { USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';
import { hashPassword } from '@/lib/password';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getUserUniqueConstraintMessage } from './user-errors';
import { emailExists, findUserById, updateUserRecord } from './users.repository';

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

const userNotFound = (): Awaited<UpdateUserApiResult> => ({
  ok: false,
  message: 'User not found',
  statusCode: 404,
  user: null,
});

export const updateUserApi = async (
  userId: string,
  data: UpdateUserApiInput,
): UpdateUserApiResult => {
  try {
    const current = await findUserById(userId);

    if (!current) return userNotFound();

    if (data.email && (await emailExists(data.email, userId))) {
      return {
        ok: false,
        message: 'A user with this email already exists',
        statusCode: 409,
        user: null,
      };
    }

    const { password, ...changes } = data;
    const passwordHash = password ? await hashPassword(password) : undefined;

    const user = await updateUserRecord(userId, {
      ...changes,
      ...(passwordHash ? { passwordHash } : {}),
    });

    if (!user) return userNotFound();

    return {
      ok: true,
      statusCode: 200,
      message: 'User updated successfully',
      user,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2025')) return userNotFound();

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
      message: 'User could not be updated',
      statusCode: 500,
      user: null,
    };
  }
};
