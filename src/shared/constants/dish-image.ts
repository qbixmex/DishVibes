import { createImageUploadConstraints } from './image-upload';

export const DISH_IMAGE_CONSTRAINTS = createImageUploadConstraints();

export const DISH_IMAGE_MAX_SIZE = DISH_IMAGE_CONSTRAINTS.maxSize;

export const DISH_IMAGE_MAX_SIZE_LABEL = DISH_IMAGE_CONSTRAINTS.maxSizeLabel;

export const DISH_IMAGE_ACCEPTED_TYPES = DISH_IMAGE_CONSTRAINTS.acceptedTypes;

export const DISH_IMAGE_ACCEPT = DISH_IMAGE_CONSTRAINTS.accept;

export const DISH_IMAGE_TYPE_ERROR = DISH_IMAGE_CONSTRAINTS.typeError;

export const DISH_IMAGE_EMPTY_ERROR = DISH_IMAGE_CONSTRAINTS.emptyError;

export const DISH_IMAGE_SIZE_ERROR = DISH_IMAGE_CONSTRAINTS.sizeError;
