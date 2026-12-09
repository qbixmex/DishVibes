'use client';

import type { FC } from 'react';
import { ImageUploadField } from '@/shared/components/image-upload-field';
import {
  USER_IMAGE_CONSTRAINTS,
  USER_IMAGE_MAX_SIZE_LABEL,
} from '@/shared/constants/user-image';
import type { CreateUserValues } from '@/shared/schemas';
import {
  deleteUploadedUserImageAction,
  removeUserImageAction,
  uploadUserImageAction,
} from '../../(actions)';

type Props = Readonly<{
  persistedUserId?: string;
  originalImageUrl?: string;
}>;

export const ImageField: FC<Props> = ({
  persistedUserId,
  originalImageUrl = '',
}) => {
  return (
    <ImageUploadField<CreateUserValues>
      uploadAction={uploadUserImageAction}
      deleteUploadedAction={deleteUploadedUserImageAction}
      removePersistedAction={removeUserImageAction}
      constraints={USER_IMAGE_CONSTRAINTS}
      inputId="user-image"
      label="Image"
      alt="User preview"
      description={
        `JPEG, PNG, WebP or AVIF, up to ${USER_IMAGE_MAX_SIZE_LABEL}. Uploaded to Cloudinary.`
      }
      persistedId={persistedUserId}
      originalImageUrl={originalImageUrl}
    />
  );
};
