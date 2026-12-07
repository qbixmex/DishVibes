const { mockEmailExists, mockInsertUser, mockHashPassword } = vi.hoisted(
  () => ({
    mockEmailExists: vi.fn(),
    mockInsertUser: vi.fn(),
    mockHashPassword: vi.fn(),
  }),
);

vi.mock('@/app/admin/users/(services)/users.repository', () => ({
  emailExists: mockEmailExists,
  insertUser: mockInsertUser,
}));

vi.mock('@/lib/password', () => ({
  hashPassword: mockHashPassword,
}));

import { createUserApi } from '@/app/admin/users/(services)/create-user.api';
import { USER_ROLES } from '@/shared/enums';
import { usersMock } from '../mocks/users.mock';

const user = usersMock[1];

const payload = {
  name: 'Robert Smith',
  username: 'the_cure',
  email: 'robert@thecure.com',
  imageUrl: '',
  password: 'secret_password',
  roles: [USER_ROLES.USER],
  isActive: false,
};

describe('Tests on createUserApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEmailExists.mockResolvedValue(false);
    mockHashPassword.mockResolvedValue('scrypt:salt:hash');
    mockInsertUser.mockResolvedValue(user);
  });

  test('Should hash the password and persist the user', async () => {
    const result = await createUserApi(payload);

    expect(mockEmailExists).toHaveBeenCalledWith(payload.email);
    expect(mockHashPassword).toHaveBeenCalledWith(payload.password);
    expect(mockInsertUser).toHaveBeenCalledWith({
      name: payload.name,
      username: payload.username,
      email: payload.email,
      imageUrl: null,
      passwordHash: 'scrypt:salt:hash',
      roles: payload.roles,
      isActive: false,
    });
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(201);
    expect(result.message).toBe('User created successfully');
    expect(result.user).toEqual(user);
  });

  test('Should default isActive to true', async () => {
    await createUserApi({ ...payload, isActive: undefined });

    expect(mockInsertUser).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: true }),
    );
  });

  test('Should reject a duplicate email before inserting', async () => {
    mockEmailExists.mockResolvedValue(true);

    const result = await createUserApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A user with this email already exists');
    expect(result.user).toBeNull();
    expect(mockInsertUser).not.toHaveBeenCalled();
  });

  test('Should map an email unique constraint error to a 409', async () => {
    mockInsertUser.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['email'] },
    });

    const result = await createUserApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A user with this email already exists');
  });

  test('Should map a username unique constraint error to a 409', async () => {
    mockInsertUser.mockRejectedValue({
      code: 'P2002',
      meta: { target: ['username'] },
    });

    const result = await createUserApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(409);
    expect(result.message).toBe('A user with this username already exists');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockInsertUser.mockRejectedValue(new Error('connection lost'));

    const result = await createUserApi(payload);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('User could not be created');
    expect(result.user).toBeNull();
  });
});
