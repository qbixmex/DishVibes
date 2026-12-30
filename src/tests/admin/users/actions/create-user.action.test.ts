const { mockCreateUserApi, mockUpdateTag, mockGetActiveServerSession } =
  vi.hoisted(() => ({
    mockCreateUserApi: vi.fn(),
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
  createUserApi: mockCreateUserApi,
  USERS_CACHE_TAG: 'admin-users',
}));

import { createUserAction } from '@/app/admin/users/(actions)/create-user.action';
import { USER_ROLES } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';

const createFormData = (overrides: Record<string, string> = {}) => {
  const values: Record<string, string> = {
    name: 'Jane Smith',
    username: 'jane.smith',
    email: 'jane.smith@example.com',
    imageUrl: '',
    password: 'password123',
    passwordConfirmation: 'password123',
    roles: JSON.stringify(['user']),
    isActive: 'true',
    ...overrides,
  };

  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.append(key, value);
  }

  return formData;
};

const createdUser: User = {
  id: 'usr_created',
  name: 'Jane Smith',
  username: 'jane.smith',
  email: 'jane.smith@example.com',
  emailVerified: false,
  imageUrl: null,
  roles: [USER_ROLES.USER],
  isActive: true,
  createdAt: new Date('2025-01-01T10:00:00.000Z'),
  updatedAt: new Date('2025-01-01T10:00:00.000Z'),
};

describe('Tests on createUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetActiveServerSession.mockResolvedValue({
      user: { id: 'admin_0001', roles: ['admin'], isActive: true },
    });
    mockCreateUserApi.mockResolvedValue({
      ok: true,
      statusCode: 201,
      message: 'User created successfully',
      user: createdUser,
    });
  });

  test('Should create a user and invalidate the users cache', async () => {
    const response = await createUserAction(createFormData());

    expect(mockCreateUserApi).toHaveBeenCalledWith({
      name: 'Jane Smith',
      username: 'jane.smith',
      email: 'jane.smith@example.com',
      imageUrl: '',
      password: 'password123',
      roles: ['user'],
      isActive: true,
    });
    expect(response.ok).toBe(true);
    expect(response.statusCode).toBe(201);
    expect(response.user).toEqual(createdUser);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
  });

  test('Should return the service error without invalidating the cache', async () => {
    mockCreateUserApi.mockResolvedValue({
      ok: false,
      message: 'A user with this email already exists',
      statusCode: 409,
      user: null,
    });

    const response = await createUserAction(
      createFormData({ email: 'avery.johnson@dishvibes.com' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A user with this email already exists');
    expect(response.user).toBeNull();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should reject a short password', async () => {
    const response = await createUserAction(
      createFormData({ password: 'short' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Password must be at least 8 characters');
    expect(mockCreateUserApi).not.toHaveBeenCalled();
  });

  test('Should reject mismatched passwords', async () => {
    const response = await createUserAction(
      createFormData({ passwordConfirmation: 'password456' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Passwords do not match');
    expect(mockCreateUserApi).not.toHaveBeenCalled();
  });

  test('Should reject an invalid image URL', async () => {
    const response = await createUserAction(
      createFormData({ imageUrl: 'not-a-url' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Image URL must be a valid URL');
    expect(mockCreateUserApi).not.toHaveBeenCalled();
  });

  test('Should reject an empty roles list', async () => {
    const response = await createUserAction(
      createFormData({ roles: JSON.stringify([]) }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('You must select at least one role');
    expect(mockCreateUserApi).not.toHaveBeenCalled();
  });
});
