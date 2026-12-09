'use client';

import { useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import {
  Controller,
  useFormContext,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { ImageUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ImageUploadConstraints } from '@/shared/constants/image-upload';
import {
  DeleteImageButton,
  type DeleteImageActionResult,
} from '../delete-image-button';
import styles from './styles.module.css';

export type UploadImageActionResult = {
  ok: boolean;
  message: string;
  statusCode?: number;
  imageUrl?: string | null;
};

type Props<T extends FieldValues> = Readonly<{
  uploadAction: (formData: FormData) => Promise<UploadImageActionResult>;
  deleteUploadedAction: (imageUrl: string) => Promise<DeleteImageActionResult>;
  removePersistedAction: (id: string) => Promise<DeleteImageActionResult>;
  constraints: ImageUploadConstraints;
  inputId: string;
  label?: string;
  alt: string;
  description: string;
  name?: Path<T>;
  persistedId?: string;
  originalImageUrl?: string;
  required?: boolean;
}>;

const getFileValidationError = (
  file: File,
  constraints: ImageUploadConstraints,
): string | null => {
  if (!constraints.acceptedTypes.includes(file.type)) {
    return constraints.typeError;
  }

  if (file.size === 0) return constraints.emptyError;
  if (file.size > constraints.maxSize) return constraints.sizeError;

  return null;
};

export const ImageUploadField = <T extends FieldValues>({
  uploadAction,
  deleteUploadedAction,
  removePersistedAction,
  constraints,
  inputId,
  label = 'Image',
  alt,
  description,
  name = 'imageUrl' as Path<T>,
  persistedId,
  originalImageUrl = '',
  required = false,
}: Props<T>) => {
  const { control } = useFormContext<T>();
  const [isUploading, setIsUploading] = useState(false);
  const [originalRemoved, setOriginalRemoved] = useState(false);
  const fallbackImageUrl = originalRemoved ? '' : originalImageUrl;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const value = typeof field.value === 'string' ? field.value : '';
        const isPersistedImage =
          Boolean(persistedId) &&
          value === originalImageUrl &&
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

          const validationError = getFileValidationError(file, constraints);

          if (validationError) {
            toast.error(validationError);
            event.target.value = '';
            return;
          }

          setIsUploading(true);

          const formData = new FormData();
          formData.append('image', file);

          try {
            const result = await uploadAction(formData);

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
            <FieldLabel htmlFor={inputId}>
              {label}{' '}
              {required && <span className={styles.required}>*</span>}
            </FieldLabel>

            <div className={styles.imageField}>
              <div className={styles.imagePreview}>
                {value ? (
                  <Image
                    src={value}
                    alt={alt}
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

                {value && (
                  <DeleteImageButton
                    imageUrl={value}
                    persistedId={isPersistedImage ? persistedId : undefined}
                    deleteUploadedAction={deleteUploadedAction}
                    removePersistedAction={removePersistedAction}
                    onDeleted={handleDeleted}
                  />
                )}
              </div>

              <div className={styles.imageControls}>
                <Input
                  id={inputId}
                  type="file"
                  accept={constraints.accept}
                  disabled={isUploading}
                  onChange={handleFileChange}
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>{description}</FieldDescription>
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
