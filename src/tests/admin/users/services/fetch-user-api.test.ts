const { mockFindUserById } = vi.hoisted(() => ({
  mockFindUserById: vi.fn(),
}));

vi.mock('@/app/admin/users/(services)/users.repository', () => ({
  findUserById: mockFindUserById,
}));

import { fetchUserApi } from '@/app/admin/users/(services)/fetch-user.api';
import { usersMock } from '../mocks/users.mock';

const user = usersMock[0];

describe('Tests on fetchUserApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindUserById.mockResolvedValue(user);
  });

  test('Should return the user when it exists', async () => {
    const result = await fetchUserApi(user.id);

    expect(mockFindUserById).toHaveBeenCalledWith(user.id);
    expect(result.ok).toBe(true);
    expect(result.message).toBe('User fetched successfully');
    expect(result.user).toEqual(user);
  });

  test('Should return an error when the user does not exist', async () => {
    mockFindUserById.mockResolvedValue(null);

    const result = await fetchUserApi('missing');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('User with id "missing" was not found');
    expect(result.user).toBeNull();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindUserById.mockRejectedValue(new Error('connection lost'));

    const result = await fetchUserApi(user.id);

    expect(result.ok).toBe(false);
    expect(result.message).toBe('User could not be fetched');
    expect(result.user).toBeNull();
  });
});
