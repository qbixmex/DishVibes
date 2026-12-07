'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import styles from './styles.module.css';

export const ActiveSwitchField: FC = () => {
  const { control } = useFormContext();

  return (
    <Controller
      name="isActive"
      control={control}
      render={({ field }) => (
        <div className={styles.fieldLayout}>
          <Field
            orientation="horizontal"
            className={styles.switchRow}
          >
            <FieldLabel
              htmlFor="user-active"
              className={styles.switchLabel}
            >
              active
            </FieldLabel>
            <Switch
              id="user-active"
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
            />
          </Field>
        </div>
      )}
    />
  );
};
