const { mockFetchUsersCached } = vi.hoisted(() => ({
  mockFetchUsersCached: vi.fn(),
}));

vi.mock('@/app/admin/users/(services)', () => ({
  fetchUsersCached: mockFetchUsersCached,
}));

import { fetchUsersAction } from '@/app/admin/users/(actions)/fetch-users.action';
import { usersMock } from '../mocks/users.mock';

const response = {
  ok: true,
  message: 'Users fetched successfully',
  users: usersMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
  total: 16,
};

describe('Tests on fetchUsersAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUsersCached.mockResolvedValue(response);
  });

  test('Should forward the options to the cached service', async () => {
    const result = await fetchUsersAction({
      searchTerm: 'mia',
      page: 2,
      take: 4,
    });

    expect(mockFetchUsersCached).toHaveBeenCalledWith({
      searchTerm: 'mia',
      page: 2,
      take: 4,
    });
    expect(result).toEqual(response);
  });

  test('Should work without options', async () => {
    const result = await fetchUsersAction();

    expect(mockFetchUsersCached).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: undefined,
    });
    expect(result).toEqual(response);
  });

  test('Should forward the all take option', async () => {
    await fetchUsersAction({ take: 'all' });

    expect(mockFetchUsersCached).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: 'all',
    });
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchUsersCached.mockResolvedValue({
      ok: false,
      message: 'Users could not be fetched',
      users: null,
      pagination: null,
      total: null,
    });

    const result = await fetchUsersAction();

    expect(result.ok).toBe(false);
    expect(result.users).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
