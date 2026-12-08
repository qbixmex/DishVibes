'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { CreateCategoryValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const SortOrderField: FC = () => {
  const { control } = useFormContext<CreateCategoryValues>();

  return (
    <Controller
      name="sortOrder"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Sort order <span className={styles.required}>*</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            type="number"
            min={1}
            step={1}
            value={Number.isFinite(field.value) ? field.value : ''}
            onChange={(event) => field.onChange(event.target.valueAsNumber)}
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>
            Lower numbers appear first in the category list, starting at 1.
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
