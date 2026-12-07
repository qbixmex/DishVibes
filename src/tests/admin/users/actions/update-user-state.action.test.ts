const { mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

import { updateUserStateAction } from '@/app/admin/users/(actions)/update-user-state.action';
import { findUserById, resetUsersDb } from '@/app/admin/users/(services)/users.db';

describe('Tests on updateUserStateAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should toggle the active state of a user', async () => {
    const response = await updateUserStateAction('usr_0002', false);

    expect(response.ok).toBe(true);
    expect(response.message).toBe('User updated successfully');

    const stored = await findUserById('usr_0002');

    expect(stored?.isActive).toBe(false);

    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user-usr_0002');
  });

  test('Should fail when the user does not exist', async () => {
    const response = await updateUserStateAction('missing', true);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
