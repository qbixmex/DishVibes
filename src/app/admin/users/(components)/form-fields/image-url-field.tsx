import { Controller, useFormContext } from 'react-hook-form';
import type { FC } from 'react';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import styles from './styles.module.css';

export const ImageUrlField: FC = () => {
  const { control } = useFormContext();

  return (
    <Controller
      name="imageUrl"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Image URL <span className={styles.optional}>(optional)</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            type="url"
            value={field.value ?? ''}
            placeholder="https://example.com/avatar.jpg"
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
