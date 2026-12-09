'use client';

import type { FC } from 'react';
import { ImageUploadField } from '@/shared/components/image-upload-field';
import {
  DISH_IMAGE_CONSTRAINTS,
  DISH_IMAGE_MAX_SIZE_LABEL,
} from '@/shared/constants/dish-image';
import type { CreateDishValues } from '@/shared/schemas';
import {
  deleteUploadedDishImageAction,
  removeDishImageAction,
  uploadDishImageAction,
} from '../../(actions)';

type Props = Readonly<{
  persistedDishId?: string;
  originalImageUrl?: string;
}>;

export const ImageField: FC<Props> = ({
  persistedDishId,
  originalImageUrl = '',
}) => {
  return (
    <ImageUploadField<CreateDishValues>
      uploadAction={uploadDishImageAction}
      deleteUploadedAction={deleteUploadedDishImageAction}
      removePersistedAction={removeDishImageAction}
      constraints={DISH_IMAGE_CONSTRAINTS}
      inputId="dish-image"
      label="Image"
      alt="Dish preview"
      description={`JPEG, PNG, WebP or AVIF, up to ${DISH_IMAGE_MAX_SIZE_LABEL}. Uploaded to Cloudinary.`}
      persistedId={persistedDishId}
      originalImageUrl={originalImageUrl}
      required={!persistedDishId}
    />
  );
};
