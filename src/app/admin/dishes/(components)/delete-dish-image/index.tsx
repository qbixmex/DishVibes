'use client';

import type { FC } from 'react';
import { DeleteImageButton } from '@/shared/components/delete-image-button';
import {
  deleteUploadedDishImageAction,
  removeDishImageAction,
} from '../../(actions)';

type Props = Readonly<{
  imageUrl: string;
  persistedDishId?: string;
  onDeleted?: () => void;
}>;

export const DeleteDishImage: FC<Props> = ({
  imageUrl,
  persistedDishId,
  onDeleted,
}) => {
  return (
    <DeleteImageButton
      imageUrl={imageUrl}
      persistedId={persistedDishId}
      deleteUploadedAction={deleteUploadedDishImageAction}
      removePersistedAction={removeDishImageAction}
      onDeleted={onDeleted}
    />
  );
};
