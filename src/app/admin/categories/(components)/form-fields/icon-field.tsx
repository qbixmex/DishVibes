'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { DEFAULT_CATEGORY_ICON } from '@/shared/constants/category-icons';
import type { CreateCategoryValues } from '@/shared/schemas';
import { IconPicker } from './icon-picker';
import styles from './styles.module.css';

export const IconField: FC = () => {
  const { control } = useFormContext<CreateCategoryValues>();

  return (
    <Controller
      name="icon"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Icon <span className={styles.required}>*</span>
          </FieldLabel>
          <IconPicker
            id={field.name}
            value={field.value ?? DEFAULT_CATEGORY_ICON}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
