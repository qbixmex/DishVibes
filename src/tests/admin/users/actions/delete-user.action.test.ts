const { mockDeleteUserApi, mockUpdateTag, mockGetActiveServerSession } =
  vi.hoisted(() => ({
    mockDeleteUserApi: vi.fn(),
    mockUpdateTag: vi.fn(),
    mockGetActiveServerSession: vi.fn(),
  }));

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/users/(services)', () => ({
  deleteUserApi: mockDeleteUserApi,
  USERS_CACHE_TAG: 'admin-users',
  userCacheTag: (id: string) => `admin-user-${id}`,
}));

import { deleteUserAction } from '@/app/admin/users/(actions)/delete-user.action';

describe('Tests on deleteUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockDeleteUserApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'User deleted successfully',
    });
  });

  test('Should delete a user and invalidate the users cache', async () => {
    const response = await deleteUserAction('usr_0001');

    expect(mockDeleteUserApi).toHaveBeenCalledWith('usr_0001');
    expect(response.ok).toBe(true);
    expect(response.message).toBe('User deleted successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user-usr_0001');
  });

  test('Should not invalidate the cache when the user does not exist', async () => {
    mockDeleteUserApi.mockResolvedValue({
      ok: false,
      message: 'User not found',
      statusCode: 404,
    });

    const response = await deleteUserAction('missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
