const { mockFetchMailCached, mockGetActiveServerSession } = vi.hoisted(
  () => ({
    mockFetchMailCached: vi.fn(),
    mockGetActiveServerSession: vi.fn(),
  }),
);

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('@/app/admin/mails/(services)', () => ({
  fetchMailCached: mockFetchMailCached,
}));

import { fetchMailAction } from '@/app/admin/mails/(actions)/fetch-mail.action';
import { mailDetailsMock } from '../mocks/mails.mock';

const cachedResponse = {
  ok: true,
  message: 'Mail fetched successfully',
  mail: mailDetailsMock,
};

describe('Tests on fetchMailAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockFetchMailCached.mockResolvedValue(cachedResponse);
  });

  test('Should fetch a mail by id for an admin', async () => {
    const response = await fetchMailAction('mail_test_0001');

    expect(mockFetchMailCached).toHaveBeenCalledWith({
      id: 'mail_test_0001',
    });
    expect(response).toEqual(cachedResponse);
  });

  test('Should reject an unauthenticated request', async () => {
    mockGetActiveServerSession.mockResolvedValue(null);

    const response = await fetchMailAction('mail_test_0001');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('You must be signed in');
    expect(response.mail).toBeNull();
    expect(mockFetchMailCached).not.toHaveBeenCalled();
  });

  test('Should reject a user without admin role', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'user_0001', roles: ['user'], isActive: true },
    });

    const response = await fetchMailAction('mail_test_0001');

    expect(response.ok).toBe(false);
    expect(response.message).toBe(
      'You do not have permission to view this mail',
    );
    expect(response.mail).toBeNull();
    expect(mockFetchMailCached).not.toHaveBeenCalled();
  });
});
