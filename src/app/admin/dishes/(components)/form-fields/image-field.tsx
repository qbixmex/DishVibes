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
import type { CreateDishValues } from '@/shared/schemas';
import { uploadDishImageAction } from '../../(actions)';
import styles from './styles.module.css';

export const ImageField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();
  const [isUploading, setIsUploading] = useState(false);

  return (
    <Controller
      name="imageUrl"
      control={control}
      render={({ field, fieldState }) => {
        const handleFileChange = async (
          event: ChangeEvent<HTMLInputElement>,
        ) => {
          const file = event.target.files?.[0];

          if (!file) return;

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
              Image <span className={styles.required}>*</span>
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
              </div>

              <div className={styles.imageControls}>
                <Input
                  id="dish-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={isUploading}
                  onChange={handleFileChange}
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>
                  JPEG, PNG, WebP or AVIF, up to 5 MB. Uploaded to Cloudinary.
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
