const { mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: mockUpdateTag,
}));

import { updateUserAction } from '@/app/admin/users/(actions)/update-user.action';
import { findUserById, resetUsersDb } from '@/app/admin/users/(services)/users.db';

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

describe('Tests on updateUserAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetUsersDb();
  });

  test('Should update a user and invalidate the users cache', async () => {
    const response = await updateUserAction(createFormData(), 'usr_0002');

    expect(response.ok).toBe(true);
    expect(response.user?.name).toBe('Mia Updated');
    expect(response.user?.isActive).toBe(false);

    const stored = await findUserById('usr_0002');

    expect(stored?.name).toBe('Mia Updated');
    expect(stored?.roles).toEqual(['user']);

    expect(mockUpdateTag).toHaveBeenCalledWith('admin-users');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-user-usr_0002');
  });

  test('Should update the roles of the user', async () => {
    const response = await updateUserAction(
      createFormData({ roles: JSON.stringify(['admin', 'user']) }),
      'usr_0002',
    );

    expect(response.ok).toBe(true);
    expect(response.user?.roles).toEqual(['admin', 'user']);
  });

  test('Should allow empty passwords', async () => {
    const response = await updateUserAction(createFormData(), 'usr_0002');

    expect(response.ok).toBe(true);
  });

  test('Should reject mismatched passwords', async () => {
    const response = await updateUserAction(
      createFormData({
        password: 'password123',
        passwordConfirmation: 'password456',
      }),
      'usr_0002',
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('Passwords do not match');
  });

  test('Should reject a duplicate email', async () => {
    const response = await updateUserAction(
      createFormData({ email: 'avery.johnson@dishvibes.com' }),
      'usr_0002',
    );

    expect(response.ok).toBe(false);
    expect(response.message).toBe('A user with this email already exists');
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should fail when the user does not exist', async () => {
    const response = await updateUserAction(createFormData(), 'missing');

    expect(response.ok).toBe(false);
    expect(response.message).toBe('User not found');
  });
});
