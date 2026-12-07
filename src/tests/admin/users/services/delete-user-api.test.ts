const { mockRemoveUser } = vi.hoisted(() => ({
  mockRemoveUser: vi.fn(),
}));

vi.mock('@/app/admin/users/(services)/users.repository', () => ({
  removeUser: mockRemoveUser,
}));

import { deleteUserApi } from '@/app/admin/users/(services)/delete-user.api';

describe('Tests on deleteUserApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveUser.mockResolvedValue(true);
  });

  test('Should delete a user', async () => {
    const result = await deleteUserApi('usr_0001');

    expect(mockRemoveUser).toHaveBeenCalledWith('usr_0001');
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('User deleted successfully');
  });

  test('Should return 404 when the user does not exist', async () => {
    mockRemoveUser.mockResolvedValue(false);

    const result = await deleteUserApi('missing');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('User not found');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockRemoveUser.mockRejectedValue(new Error('connection lost'));

    const result = await deleteUserApi('usr_0001');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('User could not be deleted');
  });
});
