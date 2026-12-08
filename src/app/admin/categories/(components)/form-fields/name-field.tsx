'use client';

import { useEffect, useRef, type FC } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { slugify } from '@/lib/slugify';
import type { CreateCategoryValues } from '@/shared/schemas';
import styles from './styles.module.css';

export const NameField: FC = () => {
  const { control, formState, setValue } = useFormContext<CreateCategoryValues>();
  const name = useWatch({ control, name: 'name' }) ?? '';
  const previousName = useRef(name);
  const slugIsDirty = Boolean(formState.dirtyFields.slug);

  useEffect(() => {
    if (previousName.current === name) return;

    previousName.current = name;

    if (slugIsDirty) return;

    setValue('slug', slugify(name), { shouldValidate: false });
  }, [name, setValue, slugIsDirty]);

  return (
    <Controller
      name="name"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            Name <span className={styles.required}>*</span>
          </FieldLabel>
          <Input
            {...field}
            id={field.name}
            value={field.value ?? ''}
            autoComplete="off"
            placeholder="Burgers"
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
};
