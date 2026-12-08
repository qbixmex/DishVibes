'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import type { CreateDishValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const FeaturedField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();

  return (
    <Controller
      name="featured"
      control={control}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className={styles.switchField}
        >
          <div className={styles.switchContent}>
            <FieldLabel htmlFor={field.name}>Featured</FieldLabel>
            <p className={styles.switchHint}>
              Featured dishes are highlighted first in the menu.
            </p>
          </div>
          <Switch
            id={field.name}
            checked={field.value}
            onCheckedChange={(checked) => field.onChange(checked)}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
