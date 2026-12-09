const { mockCloudinaryConfig, mockCloudinaryUpload } = vi.hoisted(() => ({
  mockCloudinaryConfig: vi.fn(),
  mockCloudinaryUpload: vi.fn(),
}));

vi.mock('cloudinary', () => ({
  v2: {
    config: mockCloudinaryConfig,
    uploader: {
      upload: mockCloudinaryUpload,
    },
  },
}));

import { uploadUserImageAction } from '@/app/admin/users/(actions)/upload-user-image.action';
import {
  USER_IMAGE_EMPTY_ERROR,
  USER_IMAGE_MAX_SIZE,
  USER_IMAGE_SIZE_ERROR,
  USER_IMAGE_TYPE_ERROR,
} from '@/shared/constants/user-image';

const pngBytes = () => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

const createFile = (
  bytes: Uint8Array<ArrayBuffer> = pngBytes(),
  name = 'user.png',
  type = 'image/png',
): File => new File([bytes], name, { type });

const createFormData = (file?: File): FormData => {
  const formData = new FormData();

  if (file) formData.append('image', file);

  return formData;
};

const stubCloudinaryEnv = (): void => {
  vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'dish-vibes-cloud');
  vi.stubEnv('CLOUDINARY_API_KEY', 'api-key');
  vi.stubEnv('CLOUDINARY_API_SECRET', 'api-secret');
  vi.stubEnv('CLOUDINARY_URL', '');
};

describe('Tests on uploadUserImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubCloudinaryEnv();
    mockCloudinaryUpload.mockResolvedValue({
      secure_url:
        'https://res.cloudinary.com/dish-vibes-cloud/image/upload/users/user.png',
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('Should reject a request without an image file', async () => {
    const result = await uploadUserImageAction(createFormData());

    expect(result).toEqual({
      ok: false,
      message: 'Select an image file',
      statusCode: 400,
      imageUrl: null,
    });
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should reject a non File value', async () => {
    const formData = new FormData();
    formData.append('image', 'not-a-file');

    const result = await uploadUserImageAction(formData);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('Select an image file');
    expect(result.imageUrl).toBeNull();
  });

  test('Should reject an unsupported mime type', async () => {
    const result = await uploadUserImageAction(
      createFormData(createFile(pngBytes(), 'user.gif', 'image/gif')),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(USER_IMAGE_TYPE_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should reject an empty file', async () => {
    const result = await uploadUserImageAction(
      createFormData(createFile(new Uint8Array(), 'empty.png', 'image/png')),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(USER_IMAGE_EMPTY_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should reject a file bigger than the limit', async () => {
    const result = await uploadUserImageAction(
      createFormData(
        createFile(
          new Uint8Array(USER_IMAGE_MAX_SIZE + 1),
          'huge.png',
          'image/png',
        ),
      ),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(USER_IMAGE_SIZE_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should accept a file of exactly the limit', async () => {
    const result = await uploadUserImageAction(
      createFormData(
        createFile(new Uint8Array(USER_IMAGE_MAX_SIZE), 'limit.png', 'image/png'),
      ),
    );

    expect(result.ok).toBe(true);
    expect(mockCloudinaryUpload).toHaveBeenCalledTimes(1);
  });

  test('Should return 503 when the Cloudinary environment is missing', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    vi.stubEnv('CLOUDINARY_API_KEY', '');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    vi.stubEnv('CLOUDINARY_URL', '');

    const result = await uploadUserImageAction(createFormData(createFile()));

    expect(result).toEqual({
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
      imageUrl: null,
    });
    expect(mockCloudinaryConfig).not.toHaveBeenCalled();
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should configure Cloudinary and upload the image on success', async () => {
    const result = await uploadUserImageAction(createFormData(createFile()));

    expect(mockCloudinaryConfig).toHaveBeenCalledWith({
      cloud_name: 'dish-vibes-cloud',
      api_key: 'api-key',
      api_secret: 'api-secret',
      secure: true,
    });
    expect(mockCloudinaryUpload).toHaveBeenCalledWith(
      expect.stringContaining('data:image/png;base64,'),
      { folder: 'dish-vibes/users', resource_type: 'image' },
    );
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(201);
    expect(result.message).toBe('Image uploaded successfully');
    expect(result.imageUrl).toBe(
      'https://res.cloudinary.com/dish-vibes-cloud/image/upload/users/user.png',
    );
  });

  test('Should return 500 when the upload fails', async () => {
    mockCloudinaryUpload.mockRejectedValue(new Error('cloudinary down'));

    const result = await uploadUserImageAction(createFormData(createFile()));

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be uploaded',
      statusCode: 500,
      imageUrl: null,
    });
  });
});
