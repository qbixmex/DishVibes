const {
  mockEmailExists,
  mockFindUserById,
  mockUpdateUserRecord,
  mockHashPassword,
} = vi.hoisted(() => ({
  mockEmailExists: vi.fn(),
  mockFindUserById: vi.fn(),
  mockUpdateUserRecord: vi.fn(),
  mockHashPassword: vi.fn(),
}));

vi.mock('@/app/admin/users/(services)/users.repository', () => ({
  emailExists: mockEmailExists,
  findUserById: mockFindUserById,
  updateUserRecord: mockUpdateUserRecord,
}));

vi.mock('@/lib/password', () => ({
  hashPassword: mockHashPassword,
}));

import { updateUserApi } from '@/app/admin/users/(services)/update-user.api';
import { USER_ROLES } from '@/shared/enums';
import { usersMock } from '../mocks/users.mock';

const userId = 'usr_0002';

const payload = {
  name: 'Jackie Chan',
  username: 'jackie',
  email: 'jackie@gmail.com',
  imageUrl: '',
  password: 'new_password',
  roles: [USER_ROLES.USER, USER_ROLES.ADMIN],
  isActive: true,
};

const updatedUser = {
  ...usersMock[0],
  id: userId,
  name: payload.name,
  username: payload.username,
  email: payload.email,
  roles: payload.roles,
  isActive: payload.isActive,
};

const changes = {
  name: payload.name,
  username: payload.username,
  email: payload.email,
  imageUrl: payload.imageUrl,
  roles: payload.roles,
  isActive: payload.isActive,
};

describe('Tests on updateUserApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindUserById.mockResolvedValue(usersMock[0]);
    mockEmailExists.mockResolvedValue(false);
    mockHashPassword.mockResolvedValue('scrypt:salt:hash');
    mockUpdateUserRecord.mockResolvedValue(updatedUser);
  });

  test('Should update a user without touching the password', async () => {
    const result = await updateUserApi(userId, changes);

    expect(mockEmailExists).toHaveBeenCalledWith(payload.email, userId);
    expect(mockHashPassword).not.toHaveBeenCalled();
    expect(mockUpdateUserRecord).toHaveBeenCalledWith(userId, changes);
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('User updated successfully');
    expect(result.user).toEqual(updatedUser);
  });

  test('Should hash the password when a new one is provided', async () => {
    await updateUserApi(userId, payload);

    expect(mockHashPassword).toHaveBeenCalledWith(payload.password);
    expect(mockUpdateUserRecord).toHaveBeenCalledWith(userId, {
      ...changes,
      passwordHash: 'scrypt:salt:hash',
    });
  });

  test('Should return 404 when the user does not exist', async () => {
    mockFindUserById.mockResolvedValue(null);

    const result = await updateUserApi('missing', payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('User not found');
    expect(mockUpdateUserRecord).not.toHaveBeenCalled();
  });

  test('Should reject a duplicate email before updating', async () => {
    mockEmailExists.mockResolvedValue(true);

    const result = await updateUserApi(userId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A user with this email already exists');
    expect(mockUpdateUserRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the repository does not find the user on update', async () => {
    mockUpdateUserRecord.mockResolvedValue(null);

    const result = await updateUserApi(userId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('User not found');
  });

  test('Should map a P2025 error to a 404', async () => {
    mockUpdateUserRecord.mockRejectedValue({ code: 'P2025' });

    const result = await updateUserApi(userId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('User not found');
  });

  test('Should map a unique constraint error to a 409', async () => {
    mockUpdateUserRecord.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['username'] },
    });

    const result = await updateUserApi(userId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A user with this username already exists');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockUpdateUserRecord.mockRejectedValue(new Error('connection lost'));

    const result = await updateUserApi(userId, payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('User could not be updated');
    expect(result.user).toBeNull();
  });
});
