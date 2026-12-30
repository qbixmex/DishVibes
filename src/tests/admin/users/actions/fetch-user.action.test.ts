const { mockFetchUserCached, mockGetActiveServerSession } = vi.hoisted(() => ({
  mockFetchUserCached: vi.fn(),
  mockGetActiveServerSession: vi.fn(),
}));

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('@/app/admin/users/(services)', () => ({
  fetchUserCached: mockFetchUserCached,
}));

import { fetchUserAction } from '@/app/admin/users/(actions)/fetch-user.action';
import { usersMock } from '../mocks/users.mock';

const user = usersMock[0];

describe('Tests on fetchUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockFetchUserCached.mockResolvedValue({
      ok: true,
      message: 'User fetched successfully',
      user,
    });
  });

  test('Should fetch a user by id', async () => {
    const response = await fetchUserAction(user.id);

    expect(mockFetchUserCached).toHaveBeenCalledWith({ id: user.id });
    expect(response.ok).toBe(true);
    expect(response.user).toEqual(user);
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchUserCached.mockResolvedValue({
      ok: false,
      message: 'User with id "missing" was not found',
      user: null,
    });

    const response = await fetchUserAction('missing');

    expect(response.ok).toBe(false);
    expect(response.user).toBeNull();
    expect(response.message).toContain('missing');
  });
});
