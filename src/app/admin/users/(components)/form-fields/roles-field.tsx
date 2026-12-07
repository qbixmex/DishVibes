'use client';

import type { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { USER_ROLES, type USER_ROLES_TYPE } from '@/shared/enums';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import styles from './styles.module.css';

const ROLE_OPTIONS: ReadonlyArray<{
  value: USER_ROLES_TYPE;
  label: string;
}> = [
  { value: USER_ROLES.USER, label: 'User' },
  { value: USER_ROLES.ADMIN, label: 'Admin' },
];

export const RolesField: FC = () => {
  const { control } = useFormContext();

  return (
    <Controller
      name="roles"
      control={control}
      render={({ field, fieldState }) => {
        const currentRoles: USER_ROLES_TYPE[] = Array.isArray(field.value)
          ? field.value
          : [];

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>
              Roles <span className={styles.required}>*</span>
            </FieldLabel>
            <div className={styles.roles}>
              {ROLE_OPTIONS.map((option) => (
                <label key={option.value} className={styles.roleOption}>
                  <Checkbox
                    checked={currentRoles.includes(option.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        field.onChange([...currentRoles, option.value]);
                      } else {
                        field.onChange(
                          currentRoles.filter((role) => role !== option.value),
                        );
                      }
                    }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
};
