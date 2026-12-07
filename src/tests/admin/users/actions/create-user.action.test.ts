const { mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

import { createUserAction } from '@/app/admin/users/(actions)/create-user.action';
import { findUserById, resetUsersDb } from '@/app/admin/users/(services)/users.db';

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

describe('Tests on createUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should create a user and invalidate the users cache', async () => {
    const response = await createUserAction(createFormData());

    expect(response.ok).toBe(true);
    expect(response.statusCode).toBe(201);
    expect(response.user?.email).toBe('jane.smith@example.com');
    expect(response.user?.emailVerified).toBe(false);

    const stored = await findUserById(response.user!.id);

    expect(stored?.name).toBe('Jane Smith');
    expect(stored?.isActive).toBe(true);

    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user');
  });

  test('Should reject a duplicate email', async () => {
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
  });

  test('Should reject mismatched passwords', async () => {
    const response = await createUserAction(
      createFormData({ passwordConfirmation: 'password456' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Passwords do not match');
  });

  test('Should reject an invalid image URL', async () => {
    const response = await createUserAction(
      createFormData({ imageUrl: 'not-a-url' }),
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Image URL must be a valid URL');
  });
});
