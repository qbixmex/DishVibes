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

/**
 * Builds the size, type and message constraints used by image upload fields.
 *
 * The limits are shared by the client validator, the hidden file input and the
 * error messages, so they stay consistent. Defaults match the dish and user
 * image constants: 2 MB, JPEG/PNG/WebP/AVIF. `maxSize` is returned in bytes
 * while `maxSizeLabel` is the human readable `"N MB"` string. Pure and safe to
 * call at module scope in both server and client code.
 *
 * @param [options] - Overrides: `maxSizeInMb` (defaults to 2), `acceptedTypes` and the `typeLabel` used in the error message.
 * @returns The computed `maxSize`, `maxSizeLabel`, `acceptedTypes`, `accept` attribute value and the three error messages.
 *
 * @example
 * const constraints = createImageUploadConstraints({ maxSizeInMb: 5 });
 *
 * console.log(constraints.maxSize); // 5242880
 * console.log(constraints.sizeError); // "The image exceeds the 5 MB limit"
 */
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
