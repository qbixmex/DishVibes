'use server';

import {
  USER_IMAGE_ACCEPTED_TYPES,
  USER_IMAGE_EMPTY_ERROR,
  USER_IMAGE_MAX_SIZE,
  USER_IMAGE_SIZE_ERROR,
  USER_IMAGE_TYPE_ERROR,
} from '@/shared/constants/user-image';
import {
  createCloudinaryClient,
  resolveCloudinaryCredentials,
  USER_IMAGE_FOLDER,
} from '../(services)/cloudinary.service';

export type UploadUserImageAction = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  imageUrl: string | null;
}>;

const ALLOWED_IMAGE_TYPES = new Set(USER_IMAGE_ACCEPTED_TYPES);

/**
 * TODO: add the admin session guard once authentication is available.
 */
export const uploadUserImageAction = async (
  formData: FormData,
): UploadUserImageAction => {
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
      message: USER_IMAGE_TYPE_ERROR,
      statusCode: 400,
      imageUrl: null,
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      message: USER_IMAGE_EMPTY_ERROR,
      statusCode: 400,
      imageUrl: null,
    };
  }

  if (file.size > USER_IMAGE_MAX_SIZE) {
    return {
      ok: false,
      message: USER_IMAGE_SIZE_ERROR,
      statusCode: 400,
      imageUrl: null,
    };
  }

  const credentials = resolveCloudinaryCredentials();

  if (!credentials) {
    return {
      ok: false,
      message: 'Image uploads are not configured yet',
      statusCode: 503,
      imageUrl: null,
    };
  }

  try {
    const cloudinary = await createCloudinaryClient(credentials);

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: USER_IMAGE_FOLDER,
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
