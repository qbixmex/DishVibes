vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: vi.fn(),
}));

import { fetchUserAction } from '@/app/admin/users/(actions)/fetch-user.action';
import { resetUsersDb } from '@/app/admin/users/(services)/users.db';

describe('Tests on fetchUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should fetch a user by id', async () => {
    const response = await fetchUserAction('usr_0004');

    expect(response.ok).toBe(true);
    expect(response.user?.email).toBe('sofia.martinez@dishvibes.com');
    expect(response.user?.roles).toEqual(['admin', 'user']);
  });

  test('Should fail when the user does not exist', async () => {
    const response = await fetchUserAction('missing');

    expect(response.ok).toBe(false);
    expect(response.user).toBeNull();
    expect(response.message).toContain('missing');
  });
});
