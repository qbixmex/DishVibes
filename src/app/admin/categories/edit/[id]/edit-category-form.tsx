'use client';

import type { FC } from 'react';
import { FormProvider } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Category } from '@/shared/interfaces/category.interface';
import { FormFields } from '../../(components)/form-fields';
import { useEditCategory } from './use-edit-category';
import styles from '../../(components)/category-form.module.css';

type Props = Readonly<{ category: Category }>;

export const EditCategoryForm: FC<Props> = ({ category }) => {
  const { form, onSubmit, router } = useEditCategory(category);

  return (
    <FormProvider {...form}>
      <form
        className={styles.form}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <FormFields />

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
            {
              form.formState.isSubmitting
                ? (
                  <span className={styles.submitContent}>
                    Updating
                    <Loader2 className={styles.spinner} aria-hidden="true" />
                  </span>
                )
                : 'update'
            }
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};
