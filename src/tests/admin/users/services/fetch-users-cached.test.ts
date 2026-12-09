const { mockFetchUsersApi, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFetchUsersApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/users/(services)/fetch-users.api', () => ({
  fetchUsersApi: mockFetchUsersApi,
}));

import { fetchUsersCached } from '@/app/admin/users/(services)/fetch-users-cached';
import { usersMock } from '../mocks/users.mock';

const apiResult = {
  ok: true,
  message: 'Users fetched successfully',
  users: usersMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
  total: 16,
};

describe('Tests on fetchUsersCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUsersApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchUsersCached({ page: 1, take: 10 });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-users');
    expect(mockFetchUsersApi).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 10,
    });
    expect(result).toEqual(apiResult);
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchUsersApi.mockResolvedValue({
      ok: false,
      message: 'Users could not be fetched',
      users: null,
      pagination: null,
      total: null,
    });

    const result = await fetchUsersCached({});

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Users could not be fetched');
    expect(result.users).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
