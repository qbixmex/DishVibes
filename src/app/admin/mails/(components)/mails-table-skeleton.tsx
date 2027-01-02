import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from './mails-table.module.css';

type Props = Readonly<{
  colCount?: number;
  rowCount?: number;
}>;

export const MailsTableSkeleton: FC<Props> = ({
  colCount = 4,
  rowCount = 6,
}) => (
  <div
    className={styles.wrapper}
    data-testid="mails-table-skeleton"
    aria-label="Loading mails"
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
