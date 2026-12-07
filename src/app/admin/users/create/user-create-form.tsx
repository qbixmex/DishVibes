'use client';

import type { FC } from 'react';
import { FormProvider } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormFields } from '../(components)/form-fields';
import { useCreateUser } from './use-create-user';
import styles from '../(components)/user-form.module.css';

export const UserCreateForm: FC = () => {
  const { form, onSubmit, router } = useCreateUser();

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
