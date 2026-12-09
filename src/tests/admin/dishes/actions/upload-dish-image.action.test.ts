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

import { uploadDishImageAction } from '@/app/admin/dishes/(actions)/upload-dish-image.action';
import {
  DISH_IMAGE_EMPTY_ERROR,
  DISH_IMAGE_MAX_SIZE,
  DISH_IMAGE_SIZE_ERROR,
  DISH_IMAGE_TYPE_ERROR,
} from '@/shared/constants/dish-image';

const pngBytes = () => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

const createFile = (
  bytes: Uint8Array<ArrayBuffer> = pngBytes(),
  name = 'dish.png',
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

describe('Tests on uploadDishImageAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubCloudinaryEnv();
    mockCloudinaryUpload.mockResolvedValue({
      secure_url:
        'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dishes/dish.png',
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('Should reject a request without an image file', async () => {
    const result = await uploadDishImageAction(createFormData());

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

    const result = await uploadDishImageAction(formData);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('Select an image file');
    expect(result.imageUrl).toBeNull();
  });

  test('Should reject an unsupported mime type', async () => {
    const result = await uploadDishImageAction(
      createFormData(createFile(pngBytes(), 'dish.gif', 'image/gif')),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(DISH_IMAGE_TYPE_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should reject an empty file', async () => {
    const result = await uploadDishImageAction(
      createFormData(createFile(new Uint8Array(), 'empty.png', 'image/png')),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(DISH_IMAGE_EMPTY_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should reject a file bigger than 2 MB', async () => {
    const result = await uploadDishImageAction(
      createFormData(
        createFile(
          new Uint8Array(DISH_IMAGE_MAX_SIZE + 1),
          'huge.png',
          'image/png',
        ),
      ),
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(DISH_IMAGE_SIZE_ERROR);
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should accept a file of exactly 2 MB', async () => {
    const result = await uploadDishImageAction(
      createFormData(
        createFile(
          new Uint8Array(DISH_IMAGE_MAX_SIZE),
          'limit.png',
          'image/png',
        ),
      ),
    );

    expect(result.ok).toBe(true);
    expect(mockCloudinaryUpload).toHaveBeenCalledTimes(1);
  });

  test('Should return 503 when the Cloudinary environment is missing', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    vi.stubEnv('CLOUDINARY_API_KEY', '');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');

    const result = await uploadDishImageAction(createFormData(createFile()));

    expect(result).toEqual({
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
      imageUrl: null,
    });
    expect(mockCloudinaryConfig).not.toHaveBeenCalled();
    expect(mockCloudinaryUpload).not.toHaveBeenCalled();
  });

  test('Should use CLOUDINARY_URL when the separate variables are missing', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    vi.stubEnv('CLOUDINARY_API_KEY', '');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    vi.stubEnv(
      'CLOUDINARY_URL',
      'cloudinary://url-key:url-secret@url-cloud',
    );

    const result = await uploadDishImageAction(createFormData(createFile()));

    expect(mockCloudinaryConfig).toHaveBeenCalledWith({
      cloud_name: 'url-cloud',
      api_key: 'url-key',
      api_secret: 'url-secret',
      secure: true,
    });
    expect(mockCloudinaryUpload).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(true);
  });

  test('Should prefer the separate variables over CLOUDINARY_URL', async () => {
    vi.stubEnv(
      'CLOUDINARY_URL',
      'cloudinary://url-key:url-secret@url-cloud',
    );

    const result = await uploadDishImageAction(createFormData(createFile()));

    expect(mockCloudinaryConfig).toHaveBeenCalledWith({
      cloud_name: 'dish-vibes-cloud',
      api_key: 'api-key',
      api_secret: 'api-secret',
      secure: true,
    });
    expect(result.ok).toBe(true);
  });

  test('Should return 503 when CLOUDINARY_URL has no cloud name', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    vi.stubEnv('CLOUDINARY_API_KEY', '');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    vi.stubEnv('CLOUDINARY_URL', 'cloudinary://url-key:url-secret');

    const result = await uploadDishImageAction(createFormData(createFile()));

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
    const result = await uploadDishImageAction(createFormData(createFile()));

    expect(mockCloudinaryConfig).toHaveBeenCalledWith({
      cloud_name: 'dish-vibes-cloud',
      api_key: 'api-key',
      api_secret: 'api-secret',
      secure: true,
    });
    expect(mockCloudinaryUpload).toHaveBeenCalledWith(
      expect.stringContaining('data:image/png;base64,'),
      { folder: 'dish-vibes/dishes', resource_type: 'image' },
    );
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(201);
    expect(result.message).toBe('Image uploaded successfully');
    expect(result.imageUrl).toBe(
      'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dishes/dish.png',
    );
  });

  test('Should return 500 when the upload fails', async () => {
    mockCloudinaryUpload.mockRejectedValue(new Error('cloudinary down'));

    const result = await uploadDishImageAction(createFormData(createFile()));

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be uploaded',
      statusCode: 500,
      imageUrl: null,
    });
  });
});
