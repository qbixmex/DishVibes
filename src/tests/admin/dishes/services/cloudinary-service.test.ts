const { mockCloudinaryConfig, mockCloudinaryDestroy } = vi.hoisted(() => ({
  mockCloudinaryConfig: vi.fn(),
  mockCloudinaryDestroy: vi.fn(),
}));

vi.mock('cloudinary', () => ({
  v2: {
    config: mockCloudinaryConfig,
    uploader: {
      destroy: mockCloudinaryDestroy,
    },
  },
}));

import {
  deleteDishImageFile,
  getDishImagePublicId,
} from '@/app/admin/dishes/(services)/cloudinary.service';

const DISH_IMAGE_URL =
  'https://res.cloudinary.com/dish-vibes-cloud/image/upload/v1712345678/dish-vibes/dishes/dish.png';

const stubCloudinaryEnv = (): void => {
  vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'dish-vibes-cloud');
  vi.stubEnv('CLOUDINARY_API_KEY', 'api-key');
  vi.stubEnv('CLOUDINARY_API_SECRET', 'api-secret');
  vi.stubEnv('CLOUDINARY_URL', '');
};

describe('Tests on getDishImagePublicId', () => {
  test('Should extract the public id from a versioned dish image URL', () => {
    expect(getDishImagePublicId(DISH_IMAGE_URL, 'dish-vibes-cloud')).toBe(
      'dish-vibes/dishes/dish',
    );
  });

  test('Should extract the public id without a version segment', () => {
    expect(
      getDishImagePublicId(
        'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dish-vibes/dishes/dish.webp',
        'dish-vibes-cloud',
      ),
    ).toBe('dish-vibes/dishes/dish');
  });

  test('Should reject URLs from other hosts, clouds or folders', () => {
    expect(getDishImagePublicId(DISH_IMAGE_URL, 'other-cloud')).toBeNull();
    expect(
      getDishImagePublicId(
        'https://images.example.com/dish-vibes-cloud/image/upload/dish-vibes/dishes/dish.png',
        'dish-vibes-cloud',
      ),
    ).toBeNull();
    expect(
      getDishImagePublicId(
        'https://res.cloudinary.com/dish-vibes-cloud/image/upload/other-folder/dish.png',
        'dish-vibes-cloud',
      ),
    ).toBeNull();
    expect(getDishImagePublicId('not-a-url', 'dish-vibes-cloud')).toBeNull();
  });
});

describe('Tests on deleteDishImageFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubCloudinaryEnv();
    mockCloudinaryDestroy.mockResolvedValue({ result: 'ok' });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('Should configure Cloudinary and destroy the image', async () => {
    const result = await deleteDishImageFile(DISH_IMAGE_URL);

    expect(mockCloudinaryConfig).toHaveBeenCalledWith({
      cloud_name: 'dish-vibes-cloud',
      api_key: 'api-key',
      api_secret: 'api-secret',
      secure: true,
    });
    expect(mockCloudinaryDestroy).toHaveBeenCalledWith(
      'dish-vibes/dishes/dish',
      { resource_type: 'image', invalidate: true },
    );
    expect(result).toEqual({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should treat an already missing image as deleted', async () => {
    mockCloudinaryDestroy.mockResolvedValue({ result: 'not found' });

    const result = await deleteDishImageFile(DISH_IMAGE_URL);

    expect(result.ok).toBe(true);
  });

  test('Should return 503 when Cloudinary is not configured', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    vi.stubEnv('CLOUDINARY_API_KEY', '');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    vi.stubEnv('CLOUDINARY_URL', '');

    const result = await deleteDishImageFile(DISH_IMAGE_URL);

    expect(result).toEqual({
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
    });
    expect(mockCloudinaryDestroy).not.toHaveBeenCalled();
  });

  test('Should reject a URL that does not belong to the dish folder', async () => {
    const result = await deleteDishImageFile(
      'https://res.cloudinary.com/other-cloud/image/upload/dish-vibes/dishes/dish.png',
    );

    expect(result).toEqual({
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    });
    expect(mockCloudinaryDestroy).not.toHaveBeenCalled();
  });

  test('Should return 500 when Cloudinary rejects the deletion', async () => {
    mockCloudinaryDestroy.mockResolvedValue({ result: 'error' });

    const result = await deleteDishImageFile(DISH_IMAGE_URL);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
  });

  test('Should return 500 when the destroy call throws', async () => {
    mockCloudinaryDestroy.mockRejectedValue(new Error('cloudinary down'));

    const result = await deleteDishImageFile(DISH_IMAGE_URL);

    expect(result).toEqual({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });
  });
});
