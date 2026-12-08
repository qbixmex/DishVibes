import type { v2 as Cloudinary } from 'cloudinary';

export const DISH_IMAGE_FOLDER = 'dish-vibes/dishes';

export type CloudinaryCredentials = Readonly<{
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}>;

export type DeleteDishImageFileResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

const getExplicitCredentials = (): CloudinaryCredentials | null => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) return null;

  return { cloudName, apiKey, apiSecret };
};

const getCredentialsFromUrl = (): CloudinaryCredentials | null => {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;

  if (!cloudinaryUrl) return null;

  try {
    const url = new URL(cloudinaryUrl);

    if (
      url.protocol !== 'cloudinary:' ||
      !url.hostname ||
      !url.username ||
      !url.password
    ) {
      return null;
    }

    return {
      cloudName: url.hostname,
      apiKey: decodeURIComponent(url.username),
      apiSecret: decodeURIComponent(url.password),
    };
  } catch {
    return null;
  }
};

export const resolveCloudinaryCredentials = (): CloudinaryCredentials | null =>
  getExplicitCredentials() ?? getCredentialsFromUrl();

const buildCloudinaryUrl = (credentials: CloudinaryCredentials): string =>
  `cloudinary://${encodeURIComponent(credentials.apiKey)}:${encodeURIComponent(
    credentials.apiSecret,
  )}@${credentials.cloudName}`;

/**
 * The Cloudinary SDK parses `CLOUDINARY_URL` as soon as it is imported, so a
 * malformed value throws during module evaluation. Import it lazily and expose
 * a normalized URL while the module loads to keep a bad value from crashing
 * the server actions.
 */
const importCloudinary = async (
  credentials: CloudinaryCredentials,
): Promise<typeof Cloudinary> => {
  const previousCloudinaryUrl = process.env.CLOUDINARY_URL;
  process.env.CLOUDINARY_URL = buildCloudinaryUrl(credentials);

  try {
    const { v2 } = await import('cloudinary');
    return v2;
  } finally {
    if (previousCloudinaryUrl === undefined) {
      delete process.env.CLOUDINARY_URL;
    } else {
      process.env.CLOUDINARY_URL = previousCloudinaryUrl;
    }
  }
};

export const createCloudinaryClient = async (
  credentials: CloudinaryCredentials,
): Promise<typeof Cloudinary> => {
  const cloudinary = await importCloudinary(credentials);

  cloudinary.config({
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
  });

  return cloudinary;
};

/**
 * Extracts the Cloudinary public id from one of our dish image URLs. Returns
 * null for URLs that do not belong to this cloud or the dish image folder.
 */
export const getDishImagePublicId = (
  imageUrl: string,
  cloudName: string,
): string | null => {
  try {
    const url = new URL(imageUrl);

    if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
      return null;
    }

    const prefix = `/${cloudName}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) return null;

    const publicId = url.pathname
      .slice(prefix.length)
      .replace(/^v\d+\//, '')
      .replace(/\.[a-z0-9]+$/i, '');

    return publicId.startsWith(`${DISH_IMAGE_FOLDER}/`) ? publicId : null;
  } catch {
    return null;
  }
};

export const deleteDishImageFile = async (
  imageUrl: string,
): DeleteDishImageFileResult => {
  const credentials = resolveCloudinaryCredentials();

  if (!credentials) {
    return {
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
    };
  }

  const publicId = getDishImagePublicId(imageUrl, credentials.cloudName);

  if (!publicId) {
    return {
      ok: false,
      message: 'The image URL is not valid',
      statusCode: 400,
    };
  }

  try {
    const cloudinary = await createCloudinaryClient(credentials);
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    });

    if (result.result !== 'ok' && result.result !== 'not found') {
      return {
        ok: false,
        message: 'The image could not be deleted',
        statusCode: 500,
      };
    }

    return {
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    };
  } catch {
    return {
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    };
  }
};
