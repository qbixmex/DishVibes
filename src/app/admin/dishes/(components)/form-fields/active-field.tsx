'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import type { CreateDishValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const ActiveField: FC = () => {
  const { control } = useFormContext<CreateDishValues>();

  return (
    <Controller
      name="isActive"
      control={control}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className={styles.switchField}
        >
          <div className={styles.switchContent}>
            <FieldLabel htmlFor={field.name}>Active</FieldLabel>
            <p className={styles.switchHint}>
              Inactive dishes are hidden without being deleted.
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
