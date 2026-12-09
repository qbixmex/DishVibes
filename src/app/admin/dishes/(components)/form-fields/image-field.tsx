'use client';

import { useState, type ChangeEvent, type FC } from 'react';
import Image from 'next/image';
import { Controller, useFormContext } from 'react-hook-form';
import { ImageUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  DISH_IMAGE_ACCEPT,
  DISH_IMAGE_ACCEPTED_TYPES,
  DISH_IMAGE_EMPTY_ERROR,
  DISH_IMAGE_MAX_SIZE,
  DISH_IMAGE_MAX_SIZE_LABEL,
  DISH_IMAGE_SIZE_ERROR,
  DISH_IMAGE_TYPE_ERROR,
} from '@/shared/constants/dish-image';
import type { CreateDishValues } from '@/shared/schemas';
import { uploadDishImageAction } from '../../(actions)';
import { DeleteDishImage } from '../delete-dish-image';
import styles from './styles.module.css';

const getFileValidationError = (file: File): string | null => {
  if (!DISH_IMAGE_ACCEPTED_TYPES.includes(file.type)) {
    return DISH_IMAGE_TYPE_ERROR;
  }

  if (file.size === 0) return DISH_IMAGE_EMPTY_ERROR;
  if (file.size > DISH_IMAGE_MAX_SIZE) return DISH_IMAGE_SIZE_ERROR;

  return null;
};

type Props = Readonly<{
  persistedDishId?: string;
  originalImageUrl?: string;
}>;

export const ImageField: FC<Props> = ({
  persistedDishId,
  originalImageUrl = '',
}) => {
  const { control } = useFormContext<CreateDishValues>();
  const [isUploading, setIsUploading] = useState(false);
  const [originalRemoved, setOriginalRemoved] = useState(false);
  const fallbackImageUrl = originalRemoved ? '' : originalImageUrl;

  return (
    <Controller
      name="imageUrl"
      control={control}
      render={({ field, fieldState }) => {
        const isPersistedImage =
          Boolean(persistedDishId) &&
          field.value === originalImageUrl &&
          !originalRemoved;

        const handleDeleted = () => {
          if (isPersistedImage) {
            setOriginalRemoved(true);
            field.onChange('');
            return;
          }

          field.onChange(fallbackImageUrl);
        };

        const handleFileChange = async (
          event: ChangeEvent<HTMLInputElement>,
        ) => {
          const file = event.target.files?.[0];

          if (!file) return;

          const validationError = getFileValidationError(file);

          if (validationError) {
            toast.error(validationError);
            event.target.value = '';
            return;
          }

          setIsUploading(true);

          const formData = new FormData();
          formData.append('image', file);

          try {
            const result = await uploadDishImageAction(formData);

            if (!result.ok || !result.imageUrl) {
              toast.error(result.message);
              return;
            }

            field.onChange(result.imageUrl);
            toast.success(result.message);
          } catch {
            toast.error('The image could not be uploaded');
          } finally {
            setIsUploading(false);
            event.target.value = '';
          }
        };

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="dish-image">
              Image{' '}
              {!persistedDishId && (
                <span className={styles.required}>*</span>
              )}
            </FieldLabel>

            <div className={styles.imageField}>
              <div className={styles.imagePreview}>
                {field.value ? (
                  <Image
                    src={field.value}
                    alt="Dish preview"
                    fill
                    sizes="160px"
                    className={styles.imagePreviewImage}
                  />
                ) : (
                  <ImageUp
                    aria-hidden="true"
                    className={styles.imagePlaceholder}
                  />
                )}

                {field.value && (
                  <DeleteDishImage
                    imageUrl={field.value}
                    persistedDishId={
                      isPersistedImage ? persistedDishId : undefined
                    }
                    onDeleted={handleDeleted}
                  />
                )}
              </div>

              <div className={styles.imageControls}>
                <Input
                  id="dish-image"
                  type="file"
                  accept={DISH_IMAGE_ACCEPT}
                  disabled={isUploading}
                  onChange={handleFileChange}
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>
                  JPEG, PNG, WebP or AVIF, up to {DISH_IMAGE_MAX_SIZE_LABEL}.
                  Uploaded to Cloudinary.
                </FieldDescription>
                {isUploading && (
                  <p className={styles.uploading}>
                    <Loader2 aria-hidden="true" className={styles.spinner} />
                    Uploading image...
                  </p>
                )}
              </div>
            </div>

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
};
