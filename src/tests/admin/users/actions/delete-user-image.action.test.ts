const mocks = vi.hoisted(() => ({
  deleteUserImageFile: vi.fn(),
  findUserById: vi.fn(),
  getUserImagePublicId: vi.fn(),
  resolveCloudinaryCredentials: vi.fn(),
  updateUserRecord: vi.fn(),
  updateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mocks.updateTag,
}));

vi.mock('@/app/admin/users/(services)/cloudinary.service', () => ({
  deleteUserImageFile: mocks.deleteUserImageFile,
  getUserImagePublicId: mocks.getUserImagePublicId,
  resolveCloudinaryCredentials: mocks.resolveCloudinaryCredentials,
}));

vi.mock('@/app/admin/users/(services)', () => ({
  findUserById: mocks.findUserById,
  updateUserRecord: mocks.updateUserRecord,
  USERS_CACHE_TAG: 'admin-users',
  userCacheTag: (id: string) => `admin-user-${id}`,
}));

import {
  deleteUploadedUserImageAction,
  removeUserImageAction,
} from '@/app/admin/users/(actions)/delete-user-image.action';
import { usersMock } from '../mocks/users.mock';

const userId = 'usr_test_0001';
const imageUrl =
  'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dish-vibes/users/user.png';

const user = {
  ...usersMock[0],
  id: userId,
  imageUrl,
};

describe('Tests on deleteUploadedUserImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteUserImageFile.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should delegate the deletion to Cloudinary', async () => {
    const result = await deleteUploadedUserImageAction(imageUrl);

    expect(mocks.deleteUserImageFile).toHaveBeenCalledWith(imageUrl);
    expect(result.ok).toBe(true);
  });

  test('Should reject an empty image URL without calling Cloudinary', async () => {
    const result = await deleteUploadedUserImageAction('   ');

    expect(result).toEqual({
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    });
    expect(mocks.deleteUserImageFile).not.toHaveBeenCalled();
  });
});

describe('Tests on removeUserImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findUserById.mockResolvedValue(user);
    mocks.resolveCloudinaryCredentials.mockReturnValue({
      cloudName: 'dish-vibes-cloud',
      apiKey: 'api-key',
      apiSecret: 'api-secret',
    });
    mocks.getUserImagePublicId.mockReturnValue('dish-vibes/users/user');
    mocks.deleteUserImageFile.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
    mocks.updateUserRecord.mockResolvedValue({ ...user, imageUrl: null });
  });

  test('Should delete the file, clear the database image and invalidate caches', async () => {
    const result = await removeUserImageAction(userId);

    expect(mocks.findUserById).toHaveBeenCalledWith(userId);
    expect(mocks.deleteUserImageFile).toHaveBeenCalledWith(imageUrl);
    expect(mocks.updateUserRecord).toHaveBeenCalledWith(userId, {
      imageUrl: null,
    });
    expect(mocks.updateTag).toHaveBeenCalledWith('admin-users');
    expect(mocks.updateTag).toHaveBeenCalledWith(`admin-user-${userId}`);
    expect(mocks.updateTag).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      ok: true,
      message: 'User image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should return 404 when the user does not exist', async () => {
    mocks.findUserById.mockResolvedValue(null);

    const result = await removeUserImageAction(userId);

    expect(result).toEqual({
      ok: false,
      message: 'User not found',
      statusCode: 404,
    });
    expect(mocks.deleteUserImageFile).not.toHaveBeenCalled();
    expect(mocks.updateUserRecord).not.toHaveBeenCalled();
  });

  test('Should succeed without touching storage when the user has no image', async () => {
    mocks.findUserById.mockResolvedValue({ ...user, imageUrl: null });

    const result = await removeUserImageAction(userId);

    expect(result).toEqual({
      ok: true,
      message: 'The user has no image',
      statusCode: 200,
    });
    expect(mocks.deleteUserImageFile).not.toHaveBeenCalled();
    expect(mocks.updateUserRecord).not.toHaveBeenCalled();
  });

  test('Should clear a non-Cloudinary image without touching storage', async () => {
    mocks.findUserById.mockResolvedValue({
      ...user,
      imageUrl: 'https://images.example.com/avatar.png',
    });
    mocks.getUserImagePublicId.mockReturnValue(null);

    const result = await removeUserImageAction(userId);

    expect(mocks.deleteUserImageFile).not.toHaveBeenCalled();
    expect(mocks.updateUserRecord).toHaveBeenCalledWith(userId, {
      imageUrl: null,
    });
    expect(result.ok).toBe(true);
  });

  test('Should keep the database image when Cloudinary fails', async () => {
    mocks.deleteUserImageFile.mockResolvedValue({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });

    const result = await removeUserImageAction(userId);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
    expect(mocks.updateUserRecord).not.toHaveBeenCalled();
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  test('Should return 500 when the user update throws', async () => {
    mocks.updateUserRecord.mockRejectedValue(new Error('database down'));

    const result = await removeUserImageAction(userId);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
  });
});
