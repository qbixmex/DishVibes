import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from '../(components)/dish-form.module.css';

export const DishFormSkeleton: FC = () => (
  <div
    className={styles.form}
    data-testid="dish-form-skeleton"
    aria-label="Loading dish form"
  >
    <div className="grid gap-5 lg:grid-cols-2">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>

    <div className="grid gap-5 lg:grid-cols-2">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>

    <Skeleton className="h-28 w-full" />

    <div className="grid gap-5 lg:grid-cols-2">
      <Skeleton className="h-40 w-40" />
      <Skeleton className="h-40 w-full" />
    </div>

    <div className="flex justify-end gap-3">
      <Skeleton className="h-10 w-24" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);
