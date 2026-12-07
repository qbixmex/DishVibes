const { mockFetchUserApi, mockCacheLife, mockCacheTag, mockUserCacheTag } =
  vi.hoisted(() => ({
    mockFetchUserApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
    mockUserCacheTag: vi.fn((id: string) => `admin-user-${id}`),
  }));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/users/(services)/fetch-user.api', () => ({
  fetchUserApi: mockFetchUserApi,
}));

vi.mock('@/app/admin/users/(services)/cache-tags', () => ({
  userCacheTag: mockUserCacheTag,
}));

import { fetchUserCached } from '@/app/admin/users/(services)/fetch-user-cached';
import { usersMock } from '../mocks/users.mock';

const user = usersMock[0];

const apiResult = {
  ok: true,
  message: 'User fetched successfully',
  user,
};

describe('Tests on fetchUserCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUserApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchUserCached({ id: user.id });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockUserCacheTag).toHaveBeenCalledWith(user.id);
    expect(mockCacheTag).toHaveBeenCalledWith(`admin-user-${user.id}`);
    expect(mockFetchUserApi).toHaveBeenCalledWith(user.id);
    expect(result).toEqual(apiResult);
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchUserApi.mockResolvedValue({
      ok: false,
      message: 'User with id "missing" was not found',
      user: null,
    });

    const result = await fetchUserCached({ id: 'missing' });

    expect(result.ok).toBe(false);
    expect(result.user).toBeNull();
    expect(result.message).toContain('missing');
  });
});
