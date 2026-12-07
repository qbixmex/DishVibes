import { removeUser } from './users.db';

export type DeleteUserApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteUserApi = async (
  userId: string,
): DeleteUserApiResult => {
  const deleted = await removeUser(userId);

  if (!deleted) {
    return {
      ok: false,
      message: 'User not found',
      statusCode: 404,
    };
  }

  return {
    ok: true,
    statusCode: 200,
    message: 'User deleted successfully',
  };
};
