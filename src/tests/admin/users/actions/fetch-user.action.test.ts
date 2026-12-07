const { mockFetchUserCached } = vi.hoisted(() => ({
  mockFetchUserCached: vi.fn(),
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
