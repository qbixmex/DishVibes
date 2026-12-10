import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from './orders-table.module.css';

type Props = Readonly<{
  colCount?: number;
  rowCount?: number;
}>;

export const OrdersTableSkeleton: FC<Props> = ({
  colCount = 7,
  rowCount = 6,
}) => {
  return (
    <div
      className={styles.wrapper}
      data-testid="orders-table-skeleton"
      aria-label="Loading orders"
    >
      {Array.from({ length: rowCount }).map((_, row) => (
        <div key={`row-${row}`} className={styles.skeletonRow}>
          {Array.from({ length: colCount }).map((_, column) => (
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
