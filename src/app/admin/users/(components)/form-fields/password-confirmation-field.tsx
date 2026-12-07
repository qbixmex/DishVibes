'use client';

import { useState, type FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import styles from './styles.module.css';

type Props = Readonly<{ edit?: boolean }>;

export const PasswordConfirmationField: FC<Props> = ({ edit }) => {
  const { control } = useFormContext();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Controller
      name="passwordConfirmation"
      control={control}
      render={({ field, fieldState }) => {
        const value = typeof field.value === 'string' ? field.value : '';

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              <span>Confirm password</span>
              {edit
                ? <span className={styles.optional}>(optional)</span>
                : <span className={styles.required}>*</span>}
            </FieldLabel>
            <div className={styles.passwordWrapper}>
              <Input
                {...field}
                id={field.name}
                type={showPassword ? 'text' : 'password'}
                value={value}
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              {value.length > 0 && (
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <Eye aria-hidden="true" />
                    : <EyeOff aria-hidden="true" />}
                </button>
              )}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
};
