'use client';

import type { FC } from 'react';
import { FormProvider } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormFields } from '../(components)/form-fields';
import { useCreateCategory } from './use-create-category';
import styles from '../(components)/category-form.module.css';

type Props = Readonly<{ defaultSortOrder: number }>;

export const CategoryCreateForm: FC<Props> = ({ defaultSortOrder }) => {
  const { form, onSubmit, router } = useCreateCategory(defaultSortOrder);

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
            onClick={() => {
              form.reset();
              router.back();
            }}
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
                    Creating
                    <Loader2
                      className={styles.spinner}
                      aria-hidden="true"
                    />
                  </span>
                )
                : 'create'
            }
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};
