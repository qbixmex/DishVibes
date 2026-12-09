import { createImageUploadConstraints } from './image-upload';

export const USER_IMAGE_CONSTRAINTS = createImageUploadConstraints();

export const USER_IMAGE_MAX_SIZE = USER_IMAGE_CONSTRAINTS.maxSize;

export const USER_IMAGE_MAX_SIZE_LABEL = USER_IMAGE_CONSTRAINTS.maxSizeLabel;

export const USER_IMAGE_ACCEPTED_TYPES = USER_IMAGE_CONSTRAINTS.acceptedTypes;

export const USER_IMAGE_ACCEPT = USER_IMAGE_CONSTRAINTS.accept;

export const USER_IMAGE_TYPE_ERROR = USER_IMAGE_CONSTRAINTS.typeError;

export const USER_IMAGE_EMPTY_ERROR = USER_IMAGE_CONSTRAINTS.emptyError;

export const USER_IMAGE_SIZE_ERROR = USER_IMAGE_CONSTRAINTS.sizeError;
