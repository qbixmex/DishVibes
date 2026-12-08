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

export const PriceField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();

  return (
    <Controller
      name="price"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Price <span className={styles.required}>*</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            type="number"
            min={0.01}
            step={0.01}
            placeholder="12.95"
            value={
              typeof field.value === 'number' &&
              Number.isFinite(field.value) &&
              field.value > 0
                ? field.value
                : ''
            }
            onChange={(event) => field.onChange(event.target.valueAsNumber)}
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>
            Price in dollars with up to 2 decimals.
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
