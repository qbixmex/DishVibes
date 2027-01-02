const {
  mockDeleteMailApi,
  mockUpdateTag,
  mockGetActiveServerSession,
} = vi.hoisted(() => ({
  mockDeleteMailApi: vi.fn(),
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
  deleteMailApi: mockDeleteMailApi,
  MAILS_CACHE_TAG: 'admin-mails',
  mailCacheTag: (id: string) => `admin-mail-${id}`,
}));

import { deleteMailAction } from '@/app/admin/mails/(actions)/delete-mail.action';

describe('Tests on deleteMailAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockDeleteMailApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Mail deleted successfully',
    });
  });

  test('Should delete a mail and invalidate the mail caches', async () => {
    const response = await deleteMailAction('mail_test_0001');

    expect(mockDeleteMailApi).toHaveBeenCalledWith('mail_test_0001');
    expect(response.ok).toBe(true);
    expect(response.message).toBe('Mail deleted successfully');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mails');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mail-mail_test_0001');
  });

  test('Should not invalidate the cache when the mail does not exist', async () => {
    mockDeleteMailApi.mockResolvedValue({
      ok: false,
      message: 'Mail not found',
      statusCode: 404,
    });

    const response = await deleteMailAction('missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Mail not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject an unauthenticated request', async () => {
    mockGetActiveServerSession.mockResolvedValue(null);

    const response = await deleteMailAction('mail_test_0001');

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(401);
    expect(response.message).toBe('You must be signed in');
    expect(mockDeleteMailApi).not.toHaveBeenCalled();
  });

  test('Should reject a user without admin role', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'user_0001', roles: ['user'], isActive: true },
    });

    const response = await deleteMailAction('mail_test_0001');

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(403);
    expect(response.message).toBe('You do not have permission to delete mails');
    expect(mockDeleteMailApi).not.toHaveBeenCalled();
  });
});
