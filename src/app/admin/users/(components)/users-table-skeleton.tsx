import type { FC } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import styles from './users-table.module.css';

type Props = Readonly<{
  colCount?: number;
  rowCount?: number;
}>;

export const UsersTableSkeleton: FC<Props> = ({
  colCount = 8,
  rowCount = 6,
}) => {
  return (
    <div
      className={styles.wrapper}
      data-testid="users-table-skeleton"
      aria-label="Loading users"
    >
      {Array.from({ length: rowCount }).map((_, row) => (
        <div key={`row-${row}`} className="flex items-center gap-4 py-3">
          <Skeleton className="size-14 rounded-xl" />
          {Array.from({ length: colCount - 1 }).map((_, column) => (
            <Skeleton
              key={`row-${row}-column-${column}`}
              className="h-5 flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  );
};
