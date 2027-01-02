const {
  mockUpdateMailReadStateApi,
  mockUpdateTag,
  mockGetActiveServerSession,
} = vi.hoisted(() => ({
  mockUpdateMailReadStateApi: vi.fn(),
  mockUpdateTag: vi.fn(),
  mockGetActiveServerSession: vi.fn(),
}));

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/mails/(services)', () => ({
  updateMailReadStateApi: mockUpdateMailReadStateApi,
  MAILS_CACHE_TAG: 'admin-mails',
  mailCacheTag: (id: string) => `admin-mail-${id}`,
}));

import { updateMailReadStateAction } from '@/app/admin/mails/(actions)/update-mail-read-state.action';

describe('Tests on updateMailReadStateAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockUpdateMailReadStateApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Mail marked as read successfully',
    });
  });

  test('Should mark a mail as read and invalidate the mail caches', async () => {
    const response = await updateMailReadStateAction('mail_test_0001', true);

    expect(mockUpdateMailReadStateApi).toHaveBeenCalledWith(
      'mail_test_0001',
      true,
    );
    expect(response.ok).toBe(true);
    expect(response.message).toBe('Mail marked as read successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mails');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mail-mail_test_0001');
  });

  test('Should mark a mail as unread', async () => {
    mockUpdateMailReadStateApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Mail marked as unread successfully',
    });

    const response = await updateMailReadStateAction('mail_test_0001', false);

    expect(mockUpdateMailReadStateApi).toHaveBeenCalledWith(
      'mail_test_0001',
      false,
    );
    expect(response.message).toBe('Mail marked as unread successfully');
  });

  test('Should not invalidate the cache when the mail does not exist', async () => {
    mockUpdateMailReadStateApi.mockResolvedValue({
      ok: false,
      message: 'Mail not found',
      statusCode: 404,
    });

    const response = await updateMailReadStateAction('missing', true);

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Mail not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an unauthenticated request', async () => {
    mockGetActiveServerSession.mockResolvedValue(null);

    const response = await updateMailReadStateAction('mail_test_0001', true);

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(401);
    expect(response.message).toBe('You must be signed in');
    expect(mockUpdateMailReadStateApi).not.toHaveBeenCalled();
  });

  test('Should reject a user without admin role', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'user_0001', roles: ['user'], isActive: true },
    });

    const response = await updateMailReadStateAction('mail_test_0001', true);

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(403);
    expect(response.message).toBe('You do not have permission to update mails');
    expect(mockUpdateMailReadStateApi).not.toHaveBeenCalled();
  });
});
