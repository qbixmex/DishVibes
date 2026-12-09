'use client';

import type { FC } from 'react';
import { DeleteImageButton } from '@/shared/components/delete-image-button';
import {
  deleteUploadedUserImageAction,
  removeUserImageAction,
} from '../../(actions)';

type Props = Readonly<{
  imageUrl: string;
  persistedUserId?: string;
  onDeleted?: () => void;
}>;

export const DeleteUserImage: FC<Props> = ({
  imageUrl,
  persistedUserId,
  onDeleted,
}) => {
  return (
    <DeleteImageButton
      imageUrl={imageUrl}
      persistedId={persistedUserId}
      deleteUploadedAction={deleteUploadedUserImageAction}
      removePersistedAction={removeUserImageAction}
      onDeleted={onDeleted}
    />
  );
};
