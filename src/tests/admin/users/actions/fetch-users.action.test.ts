vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: vi.fn(),
}));

import { fetchUsersAction } from '@/app/admin/users/(actions)/fetch-users.action';
import {
  resetUsersDb,
  USERS_PER_PAGE,
} from '@/app/admin/users/(services)/users.db';

describe('Tests on fetchUsersAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should fetch the first page of users', async () => {
    const response = await fetchUsersAction();

    expect(response.ok).toBe(true);
    expect(response.users).toHaveLength(USERS_PER_PAGE);
    expect(response.pagination).toEqual({
      currentPage: 1,
      totalPages: 2,
    });
  });

  test('Should fetch a specific page', async () => {
    const response = await fetchUsersAction({ page: 2 });

    expect(response.ok).toBe(true);
    expect(response.pagination?.currentPage).toBe(2);
  });

  test('Should filter users by search term', async () => {
    const response = await fetchUsersAction({ searchTerm: 'mia.thompson' });

    expect(response.ok).toBe(true);
    expect(response.users).toHaveLength(1);
    expect(response.users?.[0].email).toBe('mia.thompson@dishvibes.com');
  });

  test('Should return an empty list when nothing matches', async () => {
    const response = await fetchUsersAction({ searchTerm: 'does-not-exist' });

    expect(response.ok).toBe(true);
    expect(response.users).toEqual([]);
  });

  test('Should reject non positive page values', async () => {
    const response = await fetchUsersAction({ page: 0 });

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Page and take must be positive integers');
    expect(response.users).toBeNull();
    expect(response.pagination).toBeNull();
  });

  test('Should reject non positive take values', async () => {
    const response = await fetchUsersAction({ take: -1 });

    expect(response.ok).toBe(false);
    expect(response.users).toBeNull();
  });
});
