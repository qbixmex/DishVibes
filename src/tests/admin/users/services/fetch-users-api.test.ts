const { mockFindUsers } = vi.hoisted(() => ({
  mockFindUsers: vi.fn(),
}));

vi.mock('@/app/admin/users/(services)/users.repository', () => ({
  findUsers: mockFindUsers,
  USERS_PER_PAGE: 8,
}));

import { fetchUsersApi } from '@/app/admin/users/(services)/fetch-users.api';
import { usersMock } from '../mocks/users.mock';

const pageResult = {
  users: usersMock,
  currentPage: 1,
  totalPages: 2,
  total: 16,
};

describe('Tests on fetchUsersApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindUsers.mockResolvedValue(pageResult);
  });

  test('Should return the users and pagination on success', async () => {
    const result = await fetchUsersApi({ page: 1 });

    expect(mockFindUsers).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 8,
    });
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Users fetched successfully');
    expect(result.users).toEqual(usersMock);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 2 });
    expect(result.total).toBe(16);
  });

  test('Should not paginate when take is all', async () => {
    mockFindUsers.mockResolvedValue({
      ...pageResult,
      currentPage: 1,
      totalPages: 1,
      total: usersMock.length,
    });

    const result = await fetchUsersApi({ take: 'all' });

    expect(mockFindUsers).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: 'all',
    });
    expect(result.ok).toBe(true);
    expect(result.pagination).toBeNull();
    expect(result.total).toBe(usersMock.length);
  });

  test('Should forward the search term and take values', async () => {
    await fetchUsersApi({ searchTerm: 'mia', page: 2, take: 4 });

    expect(mockFindUsers).toHaveBeenCalledWith({
      searchTerm: 'mia',
      page: 2,
      take: 4,
    });
  });

  test('Should reject non positive page values', async () => {
    const result = await fetchUsersApi({ page: 0 });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Page and take must be positive integers');
    expect(result.users).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
    expect(mockFindUsers).not.toHaveBeenCalled();
  });

  test('Should reject decimal and negative values', async () => {
    for (const options of [{ page: 1.5 }, { take: -1 }, { take: 3.7 }]) {
      const result = await fetchUsersApi(options);

      expect(result.ok).toBe(false);
      expect(result.message).toBe('Page and take must be positive integers');
    }

    expect(mockFindUsers).not.toHaveBeenCalled();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindUsers.mockRejectedValue(new Error('connection lost'));

    const result = await fetchUsersApi();

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Users could not be fetched');
    expect(result.users).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
