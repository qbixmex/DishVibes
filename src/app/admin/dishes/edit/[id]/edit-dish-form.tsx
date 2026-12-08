'use client';

import type { FC } from 'react';
import { FormProvider } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { FormFields } from '../../(components)/form-fields';
import type { DishCategoryOption } from '../../(services)';
import { useEditDish } from './use-edit-dish';
import styles from '../../(components)/dish-form.module.css';

type Props = Readonly<{
  dish: Dish;
  categoryOptions: DishCategoryOption[];
}>;

export const EditDishForm: FC<Props> = ({ dish, categoryOptions }) => {
  const { form, onSubmit, router } = useEditDish(dish);

  return (
    <FormProvider {...form}>
      <form
        className={styles.form}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <FormFields
          categoryOptions={categoryOptions}
          persistedDishId={dish.id}
          originalImageUrl={dish.imageUrl ?? ''}
        />

        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => router.back()}
          >
            cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <span className={styles.submitContent}>
                Updating
                <Loader2 className={styles.spinner} aria-hidden="true" />
              </span>
            ) : (
              'update'
            )}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};
