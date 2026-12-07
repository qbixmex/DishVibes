const { mockUpdateUserApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateUserApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/users/(services)', () => ({
  updateUserApi: mockUpdateUserApi,
  USERS_CACHE_TAG: 'admin-users',
  userCacheTag: (id: string) => `admin-user-${id}`,
}));

import { updateUserStateAction } from '@/app/admin/users/(actions)/update-user-state.action';

describe('Tests on updateUserStateAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateUserApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'User updated successfully',
      user: null,
    });
  });

  test('Should toggle the active state of a user', async () => {
    const response = await updateUserStateAction('usr_0002', false);

    expect(mockUpdateUserApi).toHaveBeenCalledWith('usr_0002', {
      isActive: false,
    });
    expect(response.ok).toBe(true);
    expect(response.message).toBe('User updated successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user-usr_0002');
  });

  test('Should not invalidate the cache when the user does not exist', async () => {
    mockUpdateUserApi.mockResolvedValue({
      ok: false,
      message: 'User not found',
      statusCode: 404,
      user: null,
    });

    const response = await updateUserStateAction('missing', true);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
