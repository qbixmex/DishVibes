import { Controller, useFormContext } from 'react-hook-form';
import type { FC } from 'react';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import styles from './styles.module.css';

export const EmailField: FC = () => {
  const { control } = useFormContext();

  return (
    <Controller
      name="email"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Email <span className={styles.required}>*</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            type="email"
            value={field.value ?? ''}
            autoComplete="email"
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
