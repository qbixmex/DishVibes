export const DISH_IMAGE_MAX_SIZE = 2 * 1024 * 1024;

export const DISH_IMAGE_MAX_SIZE_LABEL = '2 MB';

export const DISH_IMAGE_ACCEPTED_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export const DISH_IMAGE_ACCEPT = DISH_IMAGE_ACCEPTED_TYPES.join(',');

export const DISH_IMAGE_TYPE_ERROR =
  'The image must be a JPEG, PNG, WebP or AVIF file';

export const DISH_IMAGE_EMPTY_ERROR = 'The image file is empty';

export const DISH_IMAGE_SIZE_ERROR = `The image exceeds the ${DISH_IMAGE_MAX_SIZE_LABEL} limit`;
