const { mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

import { deleteUserAction } from '@/app/admin/users/(actions)/delete-user.action';
import { findUserById, resetUsersDb } from '@/app/admin/users/(services)/users.db';

describe('Tests on deleteUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should delete a user and invalidate the users cache', async () => {
    const response = await deleteUserAction('usr_0001');

    expect(response.ok).toBe(true);
    expect(response.message).toBe('User deleted successfully');
    expect(await findUserById('usr_0001')).toBeNull();

    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user-usr_0001');
  });

  test('Should fail when the user does not exist', async () => {
    const response = await deleteUserAction('missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
