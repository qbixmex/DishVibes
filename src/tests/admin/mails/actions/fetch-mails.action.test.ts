const { mockFetchMailsCached, mockGetActiveServerSession } = vi.hoisted(
  () => ({
    mockFetchMailsCached: vi.fn(),
    mockGetActiveServerSession: vi.fn(),
  }),
);

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('@/app/admin/mails/(services)', () => ({
  fetchMailsCached: mockFetchMailsCached,
}));

import { fetchMailsAction } from '@/app/admin/mails/(actions)/fetch-mails.action';
import { mailsMock } from '../mocks/mails.mock';

const cachedResponse = {
  ok: true,
  message: 'Mails fetched successfully',
  mails: mailsMock,
  pagination: { currentPage: 1, totalPages: 1 },
  total: mailsMock.length,
};

describe('Tests on fetchMailsAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockFetchMailsCached.mockResolvedValue(cachedResponse);
  });

  test('Should fetch mails with the given options for an admin', async () => {
    const response = await fetchMailsAction({
      searchTerm: 'jane',
      page: 2,
      take: 25,
    });

    expect(mockFetchMailsCached).toHaveBeenCalledWith({
      searchTerm: 'jane',
      page: 2,
      take: 25,
    });
    expect(response).toEqual(cachedResponse);
  });

  test('Should reject an unauthenticated request', async () => {
    mockGetActiveServerSession.mockResolvedValue(null);

    const response = await fetchMailsAction();

    expect(response.ok).toBe(false);
    expect(response.message).toBe('You must be signed in');
    expect(response.mails).toBeNull();
    expect(mockFetchMailsCached).not.toHaveBeenCalled();
  });

  test('Should reject a user without admin role', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'user_0001', roles: ['user'], isActive: true },
    });

    const response = await fetchMailsAction();

    expect(response.ok).toBe(false);
    expect(response.message).toBe('You do not have permission to view mails');
    expect(response.mails).toBeNull();
    expect(mockFetchMailsCached).not.toHaveBeenCalled();
  });
});
