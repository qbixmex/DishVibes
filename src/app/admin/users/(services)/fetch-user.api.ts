import { findUserById } from './users.repository';
import type { User } from './fetch-users.api';

export type FetchUserApiResult = Promise<{
  ok: boolean;
  message: string;
  user: User | null;
}>;

export const fetchUserApi = async (id: string): FetchUserApiResult => {
  try {
    const user = await findUserById(id);

    if (!user) {
      return {
        ok: false,
        message: `User with id "${id}" was not found`,
        user: null,
      };
    }

    return {
      ok: true,
      message: 'User fetched successfully',
      user,
    };
  } catch {
    return {
      ok: false,
      message: 'User could not be fetched',
      user: null,
    };
  }
};
