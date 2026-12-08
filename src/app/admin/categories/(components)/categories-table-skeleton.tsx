import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from './categories-table.module.css';

type Props = Readonly<{
  colCount?: number;
  rowCount?: number;
}>;

export const CategoriesTableSkeleton: FC<Props> = ({
  colCount = 6,
  rowCount = 6,
}) => {
  return (
    <div
      className={styles.wrapper}
      data-testid="categories-table-skeleton"
      aria-label="Loading categories"
    >
      {Array.from({ length: rowCount }).map((_, row) => (
        <div key={`row-${row}`} className={styles.skeletonRow}>
          <Skeleton className={styles.skeletonIcon} />
          {Array.from({ length: colCount - 1 }).map((_, column) => (
            <Skeleton
              key={`row-${row}-column-${column}`}
              className={styles.skeletonCell}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
