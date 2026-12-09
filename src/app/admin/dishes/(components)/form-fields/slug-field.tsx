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
import type { CreateDishValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const SlugField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();

  return (
    <Controller
      name="slug"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Slug <span className={styles.required}>*</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            value={field.value ?? ''}
            autoComplete="off"
            spellCheck={false}
            placeholder="pepperoni-pizza"
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>
            Generated from the name until you edit it manually.
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
