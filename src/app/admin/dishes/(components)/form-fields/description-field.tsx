'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import type { CreateDishValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const DescriptionField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();

  return (
    <Controller
      name="description"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Description <span className={styles.required}>*</span>
          </FieldLabel>
          <Textarea
            {...field}
            id={field.name}
            value={field.value ?? ''}
            rows={4}
            placeholder="Mozzarella cheese, pepperoni and our signature tomato sauce."
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>
            Between 10 and 1000 characters.
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
