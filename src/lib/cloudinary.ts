import type { v2 as Cloudinary } from 'cloudinary';

export type CloudinaryCredentials = Readonly<{
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}>;

export type DeleteImageFileResult = Promise<{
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

/**
 * Resolves the Cloudinary credentials from the environment.
 *
 * Explicit variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
 * `CLOUDINARY_API_SECRET`) take precedence over a `CLOUDINARY_URL`. The URL is
 * parsed defensively: a malformed or non-`cloudinary:` value yields `null`
 * instead of throwing at import time. Returns `null` when nothing is
 * configured, so callers can respond with a 503-like result.
 *
 * @returns The resolved credentials, or `null` when Cloudinary is not configured.
 *
 * @example
 * const credentials = resolveCloudinaryCredentials();
 *
 * if (!credentials) {
 *   return { ok: false, message: 'Image uploads are not configured yet', statusCode: 503 };
 * }
 */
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

/**
 * Creates a configured Cloudinary SDK client from explicit credentials.
 *
 * The SDK is imported lazily after normalizing `CLOUDINARY_URL` in the
 * environment, so a malformed value cannot crash module evaluation; the
 * previous environment value is restored afterwards. The client is configured
 * with `secure: true`, so generated URLs use HTTPS.
 *
 * @param credentials - Cloud name, API key and API secret to configure.
 * @returns The configured `cloudinary.v2` namespace.
 *
 * @example
 * const credentials = resolveCloudinaryCredentials();
 *
 * if (credentials) {
 *   const cloudinary = await createCloudinaryClient(credentials);
 *   await cloudinary.uploader.destroy('dishes/my-dish', { resource_type: 'image' });
 * }
 */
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
 * Extracts the Cloudinary public id for an image URL that belongs to the given
 * cloud and folder.
 *
 * Only HTTPS URLs served from `res.cloudinary.com` with the
 * `/<cloudName>/image/upload/` path are accepted. The version segment (`v123…`)
 * and the file extension are stripped, and the remaining id must start with the
 * given folder. Any other URL, or an unparseable value, returns `null` so
 * remote images are never touched.
 *
 * @param imageUrl - Image URL to inspect.
 * @param cloudName - Expected Cloudinary cloud name.
 * @param folder - Expected folder prefix, for example `dishes`.
 * @returns The public id, or `null` when the URL does not belong to that cloud and folder.
 *
 * @example
 * getImagePublicId(
 *   'https://res.cloudinary.com/demo/image/upload/v123/dishes/burger.jpg',
 *   'demo',
 *   'dishes',
 * ); // "dishes/burger"
 */
export const getImagePublicId = (
  imageUrl: string,
  cloudName: string,
  folder: string,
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

    return publicId.startsWith(`${folder}/`) ? publicId : null;
  } catch {
    return null;
  }
};

/**
 * Deletes a Cloudinary image referenced by one of its URLs.
 *
 * Server-side helper shared by the dish and user image actions. It resolves the
 * credentials, extracts the public id and destroys the asset with cache
 * invalidation. Never throws: it returns `{ ok: false }` with `503` when
 * Cloudinary is not configured, `400` when the URL is not a valid image URL for
 * the given folder, and `500` when the SDK call fails. A remote `not found`
 * response is treated as success, because the image is already gone.
 *
 * @param imageUrl - Full Cloudinary URL stored on the entity.
 * @param folder - Folder the image must belong to, for example `dishes` or `users`.
 * @returns Result with `ok`, a human readable `message` and an optional `statusCode`.
 *
 * @example
 * const result = await deleteImageFile(dish.imageUrl, 'dishes');
 *
 * if (!result.ok) {
 *   console.error(result.statusCode, result.message);
 * }
 */
export const deleteImageFile = async (
  imageUrl: string,
  folder: string,
): DeleteImageFileResult => {
  const credentials = resolveCloudinaryCredentials();

  if (!credentials) {
    return {
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
    };
  }

  const publicId = getImagePublicId(imageUrl, credentials.cloudName, folder);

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
