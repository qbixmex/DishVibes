const { mockUpdateUserApi, mockUpdateTag, mockGetActiveServerSession } =
  vi.hoisted(() => ({
    mockUpdateUserApi: vi.fn(),
    mockUpdateTag: vi.fn(),
    mockGetActiveServerSession: vi.fn(),
  }));

vi.mock('@/lib/auth-server', () => ({
  getActiveServerSession: mockGetActiveServerSession,
  isAdminUser: (roles: string[] | null | undefined) =>
    Array.isArray(roles) && roles.includes('admin'),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/users/(services)', () => ({
  updateUserApi: mockUpdateUserApi,
  USERS_CACHE_TAG: 'admin-users',
  userCacheTag: (id: string) => `admin-user-${id}`,
}));

import { updateUserAction } from '@/app/admin/users/(actions)/update-user.action';
import { USER_ROLES } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';

const userId = 'usr_0002';

const createFormData = (overrides: Record<string, string> = {}) => {
  const values: Record<string, string> = {
    name: 'Mia Updated',
    username: 'mia.thompson',
    email: 'mia.thompson@dishvibes.com',
    imageUrl: '',
    password: '',
    passwordConfirmation: '',
    roles: JSON.stringify(['user']),
    isActive: 'false',
    ...overrides,
  };

  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.append(key, value);
  }

  return formData;
};

const updatedUser: User = {
  id: userId,
  name: 'Mia Updated',
  username: 'mia.thompson',
  email: 'mia.thompson@dishvibes.com',
  emailVerified: true,
  imageUrl: null,
  roles: [USER_ROLES.USER],
  isActive: false,
  createdAt: new Date('2025-01-01T10:00:00.000Z'),
  updatedAt: new Date('2025-02-01T10:00:00.000Z'),
};

describe('Tests on updateUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockUpdateUserApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'User updated successfully',
      user: updatedUser,
    });
  });

  test('Should update a user and invalidate the users cache', async () => {
    const response = await updateUserAction(createFormData(), userId);

    expect(mockUpdateUserApi).toHaveBeenCalledWith(userId, {
      name: 'Mia Updated',
      username: 'mia.thompson',
      email: 'mia.thompson@dishvibes.com',
      imageUrl: '',
      roles: ['user'],
      isActive: false,
    });
    expect(response.ok).toBe(true);
    expect(response.user).toEqual(updatedUser);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith(`admin-user-${userId}`);
  });

  test('Should update the roles of the user', async () => {
    const response = await updateUserAction(
      createFormData({ roles: JSON.stringify(['admin', 'user']) }),
      userId,
    );

    expect(response.ok).toBe(true);
    expect(mockUpdateUserApi).toHaveBeenCalledWith(
      userId,
      expect.objectContaining({ roles: ['admin', 'user'] }),
    );
  });

  test('Should not send an empty password', async () => {
    await updateUserAction(createFormData(), userId);

    expect(mockUpdateUserApi).toHaveBeenCalledWith(
      userId,
      expect.not.objectContaining({ password: expect.anything() }),
    );
  });

  test('Should send a new password when one is provided', async () => {
    await updateUserAction(
      createFormData({
        password: 'password123',
        passwordConfirmation: 'password123',
      }),
      userId,
    );

    expect(mockUpdateUserApi).toHaveBeenCalledWith(
      userId,
      expect.objectContaining({ password: 'password123' }),
    );
  });

  test('Should reject mismatched passwords', async () => {
    const response = await updateUserAction(
      createFormData({
        password: 'password123',
        passwordConfirmation: 'password456',
      }),
      userId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Passwords do not match');
    expect(mockUpdateUserApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockUpdateUserApi.mockResolvedValue({
      ok: false,
      message: 'A user with this email already exists',
      statusCode: 409,
      user: null,
    });

    const response = await updateUserAction(
      createFormData({ email: 'avery.johnson@dishvibes.com' }),
      userId,
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A user with this email already exists');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should strip roles and isActive when a user edits their own profile', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: userId, roles: ['user'], isActive: true },
    });

    const response = await updateUserAction(
      createFormData({
        roles: JSON.stringify(['admin', 'user']),
        isActive: 'true',
      }),
      userId,
    );

    expect(response.ok).toBe(true);
    expect(mockUpdateUserApi).toHaveBeenCalledWith(
      userId,
      expect.not.objectContaining({
        roles: expect.anything(),
        isActive: expect.anything(),
      }),
    );
  });

  test('Should reject a user updating another user', async () => {
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: userId, roles: ['user'], isActive: true },
    });

    const response = await updateUserAction(createFormData(), 'other_user');

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(403);
    expect(mockUpdateUserApi).not.toHaveBeenCalled();
  });

  test('Should reject unauthenticated updates', async () => {
    mockGetActiveServerSession.mockResolvedValue(null);

    const response = await updateUserAction(createFormData(), userId);

    expect(response.ok).toBe(false);
    expect(response.statusCode).toBe(401);
    expect(mockUpdateUserApi).not.toHaveBeenCalled();
  });

  test('Should fail when the user does not exist', async () => {
    mockUpdateUserApi.mockResolvedValue({
      ok: false,
      message: 'User not found',
      statusCode: 404,
      user: null,
    });

    const response = await updateUserAction(createFormData(), 'missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
