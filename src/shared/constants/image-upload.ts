export const DEFAULT_IMAGE_ACCEPTED_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export type ImageUploadConstraints = Readonly<{
  maxSize: number;
  maxSizeLabel: string;
  acceptedTypes: readonly string[];
  accept: string;
  typeError: string;
  emptyError: string;
  sizeError: string;
}>;

export type ImageUploadOptions = Readonly<{
  maxSizeInMb?: number;
  acceptedTypes?: readonly string[];
  typeLabel?: string;
}>;

const DEFAULT_MAX_SIZE_IN_MB = 2;
const DEFAULT_TYPE_LABEL = 'JPEG, PNG, WebP or AVIF';

export const createImageUploadConstraints = (
  options: ImageUploadOptions = {},
): ImageUploadConstraints => {
  const {
    maxSizeInMb = DEFAULT_MAX_SIZE_IN_MB,
    acceptedTypes = DEFAULT_IMAGE_ACCEPTED_TYPES,
    typeLabel = DEFAULT_TYPE_LABEL,
  } = options;

  const maxSize = maxSizeInMb * 1024 * 1024;
  const maxSizeLabel = `${maxSizeInMb} MB`;

  return {
    maxSize,
    maxSizeLabel,
    acceptedTypes,
    accept: acceptedTypes.join(','),
    typeError: `The image must be a ${typeLabel} file`,
    emptyError: 'The image file is empty',
    sizeError: `The image exceeds the ${maxSizeLabel} limit`,
  };
};
