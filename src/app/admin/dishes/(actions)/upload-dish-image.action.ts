'use server';

import { v2 as cloudinary } from 'cloudinary';

export type UploadDishImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  imageUrl: string | null;
}>;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const DISH_IMAGE_FOLDER = 'dish-vibes/dishes';

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const uploadDishImageAction = async (
  formData: FormData,
): UploadDishImageAction => {
  const file = formData.get('image');

  if (!(file instanceof File)) {
    return {
      ok: false,
      message: 'Select an image file',
      statusCode: 400,
      imageUrl: null,
    };
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      message: 'The image must be a JPEG, PNG, WebP or AVIF file',
      statusCode: 400,
      imageUrl: null,
    };
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    return {
      ok: false,
      message: 'The image must be smaller than 5 MB',
      statusCode: 400,
      imageUrl: null,
    };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
      imageUrl: null,
    };
  }

  try {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: DISH_IMAGE_FOLDER,
      resource_type: 'image',
    });

    return {
      ok: true,
      message: 'Image uploaded successfully',
      statusCode: 201,
      imageUrl: result.secure_url,
    };
  } catch {
    return {
      ok: false,
      message: 'The image could not be uploaded',
      statusCode: 500,
      imageUrl: null,
    };
  }
};
