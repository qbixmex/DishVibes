import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from './dishes-table.module.css';

type Props = Readonly<{
  colCount?: number;
  rowCount?: number;
}>;

export const DishesTableSkeleton: FC<Props> = ({
  colCount = 7,
  rowCount = 6,
}) => {
  return (
    <div
      className={styles.wrapper}
      data-testid="dishes-table-skeleton"
      aria-label="Loading dishes"
    >
      {Array.from({ length: rowCount }).map((_, row) => (
        <div key={`row-${row}`} className={styles.skeletonRow}>
          <Skeleton className={styles.skeletonImage} />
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
