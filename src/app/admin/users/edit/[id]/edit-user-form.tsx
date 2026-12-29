'use client';

import type { FC } from 'react';
import { FormProvider } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { User } from '@/shared/interfaces/user.interface';
import { FormFields } from '../../(components)/form-fields';
import { useEditUser } from './use-edit-user';
import styles from '../../(components)/user-form.module.css';

type Props = Readonly<{
  user: User;
  scope?: 'admin' | 'self';
}>;

export const EditUserForm: FC<Props> = ({ user, scope = 'admin' }) => {
  const { form, onSubmit, router } = useEditUser(user, scope);

  return (
    <FormProvider {...form}>
      <form
        className={styles.form}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <FormFields
          edit
          scope={scope}
          persistedUserId={user.id}
          originalImageUrl={user.imageUrl ?? ''}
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
