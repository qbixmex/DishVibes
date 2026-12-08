'use client';

import { useRef, type FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import type { CreateDishValues } from '@/shared/schemas';
import type { DishCategoryOption } from '../../(services)';
import { fetchNextDishSortOrderAction } from '../../(actions)';
import styles from './styles.module.css';

type Props = Readonly<{
  categoryOptions: DishCategoryOption[];
}>;

export const CategoryField: FC<Props> = ({ categoryOptions }) => {
  const { control, formState, setValue } =
    useFormContext<CreateDishValues>();
  const requestId = useRef(0);

  return (
    <Controller
      name="categoryId"
      control={control}
      render={({ field, fieldState }) => {
        const handleChange = async (value: string) => {
          field.onChange(value);

          if (formState.dirtyFields.sortOrder) return;

          const currentRequest = requestId.current + 1;
          requestId.current = currentRequest;

          try {
            const nextSortOrder = await fetchNextDishSortOrderAction(value);

            if (currentRequest !== requestId.current) return;

            setValue('sortOrder', nextSortOrder, { shouldValidate: true });
          } catch {
            // Keep the current order; the admin can still edit it manually.
          }
        };

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              Category <span className={styles.required}>*</span>
            </FieldLabel>
            <NativeSelect
              {...field}
              id={field.name}
              value={field.value ?? ''}
              onChange={(event) => handleChange(event.target.value)}
              aria-invalid={fieldState.invalid}
            >
              <NativeSelectOption value="" disabled>
                Select a category
              </NativeSelectOption>
              {categoryOptions.map((option) => (
                <NativeSelectOption key={option.id} value={option.id}>
                  {option.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldDescription>
              The category the dish is listed under in the menu. The sort order
              is prefilled with the next free position in that category.
            </FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
};
